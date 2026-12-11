import { spawn, type ChildProcess } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Express } from "express";
import { resolveZeroCostModelForTask, parseOpenCodeUsageEvent, getOllamaBaseUrl } from "./models.js";
import { detectLocalEnvironment } from "./envDetect.js";
import { probeMediaFile, readRemotionManifest, refreshRemotionRegistry, spawnRemotionSingleRender } from "./remotionRoutes.js";
import { generateRemotionSceneFromStoryboard } from "./tsxGenerator.js";
import { classifyFailure, MAX_STAGE_RETRIES, reconcileTimedOutStage } from "./supervisor.js";
import { loadWorkflowState, saveWorkflowState, WORKFLOW_STAGES, type WorkflowStage } from "./workflow.js";
import { ensureAutoStoryboard } from "./autoStoryboard.js";
import { readAutoMode } from "./automation.js";
import type { JobRecord, Track } from "./types.js";

export interface PipelineContext {
  repoRoot: string;
  store: {
    projectDir: (track: string, slug: string) => Promise<{ track: Track; slug: string; dir: string }>;
    loadProject: (track: string, slug: string) => Promise<any>;
    writeScript: (track: string, slug: string, content: string) => Promise<void>;
    writeProjectJson: (track: string, slug: string, name: string, data: unknown) => Promise<void>;
    readJobs: () => Promise<any[]>;
  };
  persistJob: (job: JobRecord) => Promise<void>;
  appendLog: (job: JobRecord, text: string) => Promise<void>;
}

interface ActiveRun {
  jobId: string;
  child?: ChildProcess;
  controller?: AbortController;
  cancelled: boolean;
}

const activeRuns = new Map<string, ActiveRun>();
const APPROVAL_STAGES = new Set<WorkflowStage>(["SCRIPT_APPROVAL", "STORYBOARD_APPROVAL", "FINAL_APPROVAL"]);

const STAGE_TO_TASK: Partial<Record<WorkflowStage, string>> = {
  RESEARCH: "idea_research",
  SCRIPT_GENERATION: "script_generation",
  SCRIPT_REVIEW: "script_rewrite",
  SEO_GENERATION: "seo_title_desc",
};

function signalProcessGroup(child: ChildProcess, signal: NodeJS.Signals) {
  if (process.platform !== "win32" && child.pid) {
    try {
      process.kill(-child.pid, signal);
      return;
    } catch {
      // Fallback to direct kill
    }
  }
  try {
    child.kill(signal);
  } catch {
    // Already exited
  }
}

/** Dừng mọi thứ một run đang dùng: child process + Ollama fetch. */
function killActiveRun(run: ActiveRun) {
  run.cancelled = true;
  if (run.child) {
    signalProcessGroup(run.child, "SIGTERM");
    const child = run.child;
    setTimeout(() => signalProcessGroup(child, "SIGKILL"), 5_000).unref?.();
  }
  run.controller?.abort();
}

function assertNotCancelled(run: ActiveRun) {
  if (run.cancelled) throw new Error("CANCELLED_BY_USER");
}

async function runOllamaPrompt(modelId: string, prompt: string, run?: ActiveRun): Promise<{ output: string; evalCount?: number; promptEvalCount?: number; durationMs: number }> {
  // qwen3.5 là thinking model: nếu không tắt `think`, toàn bộ token có thể nằm ở
  // field `thinking` và `response` trống -> stage báo "nội dung rỗng" hoặc abort.
  // Model chạy cục bộ trên CPU/Mac nên cần ngân sách thời gian lớn hơn 90s.
  const controller = new AbortController();
  if (run) run.controller = controller;
  const started = Date.now();
  const timer = setTimeout(() => controller.abort(), 240_000);
  try {
    const endpoint = getOllamaBaseUrl();
    const res = await fetch(`${endpoint}/api/generate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: modelId,
        prompt,
        stream: false,
        think: false,
        options: { num_predict: 700, temperature: 0.3 },
      }),
      signal: controller.signal,
    });
    const json = (await res.json()) as Record<string, any>;
    if (!res.ok) throw new Error(json?.error || `Ollama HTTP ${res.status}`);
    assertNotCancelled(run as ActiveRun);
    // Bản Ollama cũ có thể bỏ qua `think:false`: fallback sang `thinking` nếu rỗng.
    const answer = String(json?.response ?? "").trim() || String(json?.thinking ?? "").trim();
    return {
      output: answer,
      evalCount: typeof json?.eval_count === "number" ? json.eval_count : undefined,
      promptEvalCount: typeof json?.prompt_eval_count === "number" ? json.prompt_eval_count : undefined,
      durationMs: Date.now() - started,
    };
  } catch (err) {
    if (run?.cancelled) throw new Error("CANCELLED_BY_USER");
    if ((err as Error).name === "AbortError") {
      throw new Error(`Ollama aborted after ${Date.now() - started}ms (model=${modelId})`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (run) run.controller = undefined;
  }
}

async function runOpenCodePrompt(params: {
  repoRoot: string;
  modelId: string;
  prompt: string;
  run: ActiveRun;
  job: JobRecord;
  appendLog: (job: JobRecord, text: string) => Promise<void>;
  idleTimeoutMs?: number;
  hardTimeoutMs?: number;
}): Promise<{ ok: boolean; timedOut: boolean; output: string; error?: string }> {
  const idleMs = params.idleTimeoutMs ?? 120_000;
  const hardMs = params.hardTimeoutMs ?? 600_000;
  return new Promise((resolve) => {
    const child = spawn("opencode", ["run", "--format", "json", "--model", params.modelId, params.prompt], {
      cwd: params.repoRoot,
      env: { ...process.env },
      stdio: ["ignore", "pipe", "pipe"],
      detached: process.platform !== "win32",
    });
    params.run.child = child;
    let outBuf = "";
    let fullText = "";
    let stderrText = "";
    let timedOut = false;

    let idleTimer = setTimeout(onTimeout, idleMs);
    const hardTimer = setTimeout(onTimeout, hardMs);

    function resetIdle() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(onTimeout, idleMs);
    }

    function onTimeout() {
      timedOut = true;
      void params.appendLog(params.job, `[supervisor] Timeout reached, sending SIGTERM to process group...`);
      signalProcessGroup(child, "SIGTERM");
      setTimeout(() => signalProcessGroup(child, "SIGKILL"), 5_000).unref?.();
    }

    const handleLine = async (line: string, isErr: boolean) => {
      resetIdle();
      const usage = parseOpenCodeUsageEvent(line);
      if (usage) {
        await params.appendLog(params.job, `[usage] input=${usage.input} output=${usage.output} cost=$${usage.costUsd}`);
      }
      if (isErr) {
        stderrText += `${line}\n`;
      } else {
        try {
          const ev = JSON.parse(line) as Record<string, any>;
          if (ev.type === "text" && ev.part?.text) fullText += String(ev.part.text);
        } catch {
          fullText += `${line}\n`;
        }
      }
      await params.appendLog(params.job, line.slice(0, 500));
    };

    child.stdout?.on("data", (chunk: Buffer) => {
      outBuf += chunk.toString("utf8");
      const lines = outBuf.split(/\r?\n/);
      outBuf = lines.pop() ?? "";
      for (const l of lines) if (l.trim()) void handleLine(l, false).catch(() => undefined);
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      const text = chunk.toString("utf8");
      for (const l of text.split(/\r?\n/)) if (l.trim()) void handleLine(l, true).catch(() => undefined);
    });
    child.on("error", (err) => {
      clearTimeout(idleTimer);
      clearTimeout(hardTimer);
      params.run.child = undefined;
      resolve({ ok: false, timedOut: false, output: fullText, error: err.message });
    });
    child.on("close", (code) => {
      clearTimeout(idleTimer);
      clearTimeout(hardTimer);
      params.run.child = undefined;
      if (outBuf.trim()) fullText += outBuf;
      resolve({
        ok: code === 0 && !params.run.cancelled,
        timedOut,
        output: fullText,
        error: params.run.cancelled ? "CANCELLED_BY_USER" : code === 0 ? undefined : stderrText.trim() || `opencode exited with code ${code ?? "null"}`,
      });
    });
  });
}

/** Chạy child process và tôn trọng cờ cancelled (tránh ghi artifact sau khi hủy). */
function runChildProcess(params: {
  child: ChildProcess;
  run: ActiveRun;
  job: JobRecord;
  appendLog: (job: JobRecord, text: string) => Promise<void>;
  label: string;
}): Promise<{ ok: boolean; error?: string }> {
  params.run.child = params.child;
  return new Promise((resolve) => {
    params.child.stdout?.on("data", (d: Buffer) => void params.appendLog(params.job, d.toString("utf8").trim()).catch(() => undefined));
    params.child.stderr?.on("data", (d: Buffer) => void params.appendLog(params.job, d.toString("utf8").trim()).catch(() => undefined));
    params.child.on("error", (e) => {
      params.run.child = undefined;
      resolve({ ok: false, error: e.message });
    });
    params.child.on("close", (code) => {
      params.run.child = undefined;
      if (params.run.cancelled) {
        resolve({ ok: false, error: "CANCELLED_BY_USER" });
      } else {
        resolve({ ok: code === 0, error: code === 0 ? undefined : `${params.label} exited with code ${code}` });
      }
    });
  });
}

async function executeStage(
  ctx: PipelineContext,
  track: string,
  slug: string,
  stage: WorkflowStage,
  job: JobRecord,
  run: ActiveRun,
  options: { compIdOverride?: string } = {},
): Promise<{ ok: boolean; waitingApproval?: boolean; error?: string }> {
  const { dir } = await ctx.store.projectDir(track, slug);
  const detail = await ctx.store.loadProject(track, slug);
  await ctx.appendLog(job, `[stage:${stage}] Bắt đầu xử lý cho ${track}/${slug}`);

  if (APPROVAL_STAGES.has(stage)) {
    await ctx.appendLog(job, `[stage:${stage}] Đang chờ người dùng duyệt (Approval Gate).`);
    return { ok: true, waitingApproval: true };
  }

  // ---- Các stage có logic riêng, phải đứng TRƯỚC nhánh LLM chung (M10) ----
  if (stage === "VISUAL_DIRECTION" || stage === "SCENE_GENERATION") {
    const auto = await readAutoMode(ctx.repoRoot);
    const scenes = Array.isArray(detail.storyboard?.scenes) ? detail.storyboard.scenes : [];
    if (scenes.length === 0 && auto.enabled) {
      const count = await ensureAutoStoryboard(dir, Number(detail.project?.targetRuntimeSec ?? detail.targetRuntimeSec ?? 45));
      assertNotCancelled(run);
      if (count > 0) {
        await ctx.appendLog(job, `[auto] Đã sinh ${count} scenes + vo[] từ beat sheet trong script.md (không thêm nội dung mới).`);
        return { ok: true };
      }
    }
    if (scenes.length === 0) {
      return { ok: false, error: "Storyboard chưa có scenes. Hãy soạn storyboard trước khi sinh scene." };
    }
    await ctx.appendLog(job, `[stage:${stage}] Đã có ${scenes.length} scenes trong storyboard.json; chuẩn bị sinh TSX ở REMOTION_IMPLEMENTATION.`);
    return { ok: true };
  }

  if (stage === "REMOTION_IMPLEMENTATION") {
    const scenes = Array.isArray(detail.storyboard?.scenes) ? detail.storyboard.scenes : [];
    if (scenes.length === 0) {
      return { ok: false, error: "Không thể sinh Remotion scene: storyboard.json chưa có scenes." };
    }
    const gen = await generateRemotionSceneFromStoryboard({
      repoRoot: ctx.repoRoot,
      track,
      slug,
      projectDir: dir,
      title: detail.title,
      storyboard: detail.storyboard,
      beats: detail.beats,
    });
    assertNotCancelled(run);
    await ctx.store.writeProjectJson(track, slug, "project.json", {
      ...(detail.project ?? {}),
      compositionId: gen.compositionId,
      updatedAt: new Date().toISOString(),
    });
    await ctx.store.writeProjectJson(track, slug, "beats.json", {
      ...(detail.beats ?? {}),
      composition: gen.compositionId,
    });
    await ctx.appendLog(job, `[remotion] Đã sinh scene TSX: ${gen.tsxPath} (compositionId=${gen.compositionId})`);
    return { ok: true };
  }

  if (stage === "ASSET_PREPARATION") {
    const manifestPath = path.join(dir, "assets_manifest.json");
    const existing = await fs.readFile(manifestPath, "utf8").then((t) => JSON.parse(t)).catch(() => ({ schemaVersion: 1, assets: [] }));
    const assets = Array.isArray(existing.assets) ? existing.assets : [];
    let missing = 0;
    for (const asset of assets) {
      const rel = String(asset?.path ?? asset?.file ?? "").trim();
      if (!rel) continue;
      const ok = await fs.stat(path.join(ctx.repoRoot, rel)).then((s) => s.isFile()).catch(() => false);
      if (!ok) missing++;
    }
    await fs.writeFile(manifestPath, JSON.stringify({ ...existing, verifiedAt: new Date().toISOString(), missingAssets: missing }, null, 2), "utf8");
    await ctx.appendLog(job, `[assets] Kiểm tra ${assets.length} assets (thiếu: ${missing}).`);
    return missing === 0 ? { ok: true } : { ok: false, error: `Thiếu ${missing} asset trong assets_manifest.json.` };
  }

  if (stage === "VOICE_GENERATION") {
    const voiceWav = path.join(dir, "voice", "voice.wav");
    if (await fs.stat(voiceWav).then((s) => s.size > 0).catch(() => false)) {
      await ctx.appendLog(job, `[voice] Đã có sẵn voice/voice.wav, bỏ qua tái tạo để giữ checkpoint.`);
      return { ok: true };
    }
    const env = await detectLocalEnvironment(ctx.repoRoot);
    if (!env.ttsPython.available || !env.ttsScript.available || !env.vieneuWrapper.available) {
      return { ok: false, error: "Chưa đủ công cụ VieNeu-TTS cục bộ (Python tts-env, a.py hoặc gen_voice_vieneu.py)." };
    }
    const beatsPath = path.join(dir, "beats.json");
    // Dọn metadata trong vo.text trước khi TTS — nếu không giọng đọc sẽ đọc "[0–5s | HOOK]".
    const beatsRaw = await fs.readFile(beatsPath, "utf8").then((t) => JSON.parse(t)).catch(() => ({}));
    if (Array.isArray(beatsRaw.vo)) {
      let dirty = false;
      beatsRaw.vo = beatsRaw.vo.map((line: any) => {
        const before = String(line?.text ?? "");
        const after = before.replace(/\[[^\]]*\]/g, "").replace(/minh họa 2d cho:/gi, "").replace(/\s+/g, " ").trim();
        if (after !== before) dirty = true;
        return { ...line, text: after };
      });
      if (dirty) {
        await fs.writeFile(beatsPath, JSON.stringify(beatsRaw, null, 2), "utf8");
        await ctx.appendLog(job, "[voice] Đã làm sạch metadata trong beats.vo trước khi TTS.");
      }
    }
    const child = spawn(env.ttsPython.path!, [env.vieneuWrapper.path!, "--beats", beatsPath, "--speed", String(env.ttsScript.speed), "--language", "vi", "--tts-python", env.ttsPython.path!, "--tts-script", env.ttsScript.path!], {
      cwd: ctx.repoRoot,
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      stdio: ["ignore", "pipe", "pipe"],
      detached: process.platform !== "win32",
    });
    const res = await runChildProcess({ child, run, job, appendLog: ctx.appendLog, label: "TTS" });
    return res;
  }

  if (stage === "AUDIO_ALIGNMENT") {
    const vo = Array.isArray(detail.beats?.vo) ? (detail.beats.vo as Array<Record<string, any>>) : [];
    if (vo.length === 0) {
      return { ok: false, error: "beats.json chưa có vo[] — không thể căn chỉnh phụ đề." };
    }
    const srt = vo.map((line, i) => {
      const fmt = (sec: number) => {
        const s = Math.max(0, sec);
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = (s % 60).toFixed(3).replace(".", ",").padStart(6, "0");
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${r}`;
      };
      return `${i + 1}\n${fmt(Number(line.start ?? 0))} --> ${fmt(Number(line.end ?? Number(line.start ?? 0) + 2))}\n${String(line.text ?? "").trim()}\n`;
    }).join("\n");
    assertNotCancelled(run);
    await fs.writeFile(path.join(dir, "subtitles.srt"), srt, "utf8");
    await ctx.appendLog(job, `[alignment] Đã xuất subtitles.srt (${vo.length} câu thoại).`);
    return { ok: true };
  }

  if (stage === "PREVIEW_RENDER" || stage === "FINAL_RENDER") {
    const compId = (options.compIdOverride ?? String(detail.project?.compositionId ?? detail.beats?.composition ?? "")).trim();
    if (!compId) {
      return { ok: false, error: "Thiếu compositionId trong project.json hoặc beats.json." };
    }
    const refreshed = refreshRemotionRegistry(ctx.repoRoot);
    if (refreshed && typeof refreshed === "object" && "ok" in refreshed && !refreshed.ok) {
      return { ok: false, error: "Không thể cập nhật registry Remotion." };
    }
    const manifest = await readRemotionManifest(ctx.repoRoot);
    if (!manifest.some((c) => c.id === compId)) {
      return { ok: false, error: `Composition "${compId}" không tồn tại trong remotion/src/shots.manifest.json.` };
    }
    const mode = stage === "PREVIEW_RENDER" ? "preview" : "final";
    const scale = stage === "PREVIEW_RENDER" ? 0.5 : 1;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const outPath = path.join(dir, "output", `${slug}-${compId}-${mode}-${stamp}.mp4`);
    const voicePath = path.join(dir, "voice", "voice.wav");
    const hasVoice = await fs.stat(voicePath).then((s) => s.size > 0).catch(() => false);
    await fs.mkdir(path.dirname(outPath), { recursive: true });

    const child = spawnRemotionSingleRender({ repoRoot: ctx.repoRoot, compositionId: compId, outputPath: outPath, scale, ...(hasVoice ? { audioPath: voicePath } : {}) });
    const renderRes = await runChildProcess({ child, run, job, appendLog: ctx.appendLog, label: "Remotion render" });
    if (!renderRes.ok) return renderRes;
    const probe = probeMediaFile(outPath);
    if (!probe.ok) return { ok: false, error: `FFprobe thất bại: ${probe.error}` };
    await ctx.appendLog(job, `[render] Verified MP4 ${probe.width}x${probe.height} @ ${probe.fps} (${probe.durationSec?.toFixed(2)}s)`);
    return { ok: true };
  }

  if (stage === "TECHNICAL_QA" || stage === "VISUAL_QA") {
    const renders = Array.isArray(detail.renders) ? detail.renders : [];
    if (renders.length === 0) {
      return { ok: false, error: "Chưa có file render MP4 nào để kiểm tra QA." };
    }
    const rel = String(renders[0]?.path ?? "").trim();
    const latest = path.resolve(ctx.repoRoot, rel);
    if (!latest.startsWith(path.resolve(ctx.repoRoot) + path.sep)) {
      return { ok: false, error: "Đường dẫn render không nằm trong workspace." };
    }
    const probe = probeMediaFile(latest);
    if (!probe.ok) return { ok: false, error: `QA FFprobe lỗi: ${probe.error}` };
    const status = probe.width === 1080 && probe.height === 1920 ? "PASS" : "NEEDS_REVIEW";
    const checks = [
      { label: "Độ phân giải 1080×1920", checked: probe.width === 1080 && probe.height === 1920 },
      { label: "Có video stream", checked: !!probe.videoCodec },
      { label: "Có audio stream", checked: !!probe.audioCodec },
      { label: "Frame rate 30 fps", checked: Number(probe.fps) === 30 },
      { label: "Thời lượng 30–60s", checked: (probe.durationSec ?? 0) >= 30 && (probe.durationSec ?? 0) <= 60 },
      { label: "File MP4 hợp lệ", checked: probe.ok },
    ];
    assertNotCancelled(run);
    // Giữ schema checklist dạng mảng để UI không crash (frontend audit C3).
    await ctx.store.writeProjectJson(track, slug, "qa.json", {
      status,
      checkedAt: new Date().toISOString(),
      renderPath: rel,
      evidence: probe,
      checklist: checks,
    });
    await ctx.appendLog(job, `[qa] Kết quả: ${status} (${probe.width}x${probe.height}, video=${probe.videoCodec}, audio=${probe.audioCodec ?? "none"})`);
    return { ok: true };
  }

  if (stage === "PACKAGE") {
    const renders = Array.isArray(detail.renders) ? detail.renders : [];
    if (renders.length === 0) {
      return { ok: false, error: "Chưa có render MP4 nào — không đóng gói." };
    }
    const pkgDir = path.join(dir, "package");
    await fs.mkdir(pkgDir, { recursive: true });
    await fs.writeFile(
      path.join(pkgDir, "manifest.json"),
      JSON.stringify({ track, slug, title: detail.title, packagedAt: new Date().toISOString(), renders }, null, 2),
      "utf8",
    );
    await ctx.appendLog(job, `[package] Đã đóng gói metadata tại ${track}/${slug}/package/manifest.json`);
    return { ok: true };
  }

  // ---- Nhánh LLM chung: RESEARCH / SCRIPT_GENERATION / SCRIPT_REVIEW / SEO_GENERATION ----
  if (stage === "RESEARCH") {
    const existing = (detail.research ?? {}) as Record<string, any>;
    const summary = String(existing.summary ?? "").trim();
    const sources = Array.isArray(existing.sources) ? existing.sources : [];
    if (summary.length >= 120 && sources.length > 0) {
      await fs.writeFile(path.join(dir, "research.md"), `${summary}\n`, "utf8");
      await ctx.appendLog(job, `[stage:RESEARCH] Giữ nguyên ${sources.length} nguồn đã kiểm chứng (model local không có web search, không tự bịa nguồn).`);
      return { ok: true };
    }
  }

  const task = STAGE_TO_TASK[stage] ?? "idea_research";
  const model = await resolveZeroCostModelForTask(ctx.repoRoot, task);
  if (!model) {
    return { ok: false, error: "Không tìm thấy model ZERO_COST_MODE (Ollama local hoặc OpenCode -free). Hãy nhấn 'Quét Local' trong AI Models Center." };
  }
  await ctx.appendLog(job, `[stage:${stage}] Sử dụng model: ${model.provider}:${model.id} (${model.verification})`);

  const localContext = stage === "RESEARCH" ? String((detail.research as Record<string, any> | undefined)?.summary ?? "").trim().slice(0, 1200) : "";
  const prompt =
    stage === "RESEARCH"
      ? `Bạn là nhà nghiên cứu cho kênh ĐỦ THỨ HAY. Bạn KHÔNG có internet: chỉ dùng kiến thức đã học và dữ liệu dưới đây, TUYỆT ĐỐI không bịa URL, tên nghiên cứu, mốc thời gian hay con số không có trong dữ liệu.\nChủ đề: "${detail.title}"\nDữ liệu đã kiểm chứng: ${localContext || "(chưa có — hãy ghi rõ cần kiểm chứng thêm)"}\nViết báo cáo ngắn bằng tiếng Việt gồm: Tóm tắt, Câu hỏi trung tâm, 3-5 sự thật chính (đánh dấu rõ mục cần kiểm chứng), Gợi ý hình ảnh 2D.`
      : stage === "SCRIPT_GENERATION"
        ? `Bạn là biên kịch YouTube Shorts ĐỦ THỨ HAY. Dựa trên chủ đề "${detail.title}", viết kịch bản narration TIẾNG VIỆT 35-45 giây (khoảng 90-120 từ), tự nhiên, mở đầu bằng Hook gây tò mò, giải thích trực quan, kết thúc gọn. TUYỆT ĐỐI chỉ dùng tiếng Việt, không dùng từ tiếng nước ngoài hay tiếng Trung. KHÔNG thêm CTA like/share/subscribe. Chỉ trả về phần lời thoại sạch để đọc TTS.`
        : stage === "SEO_GENERATION"
          ? `Tạo SEO tiếng Việt cho YouTube Short "${detail.title}": 3 phương án tiêu đề hấp dẫn (mỗi dòng 1 tiêu đề), 1 mô tả ngắn (2 câu), 5 hashtags (#duthuhay #kienthucthuvi ...).`
          : ` Viết bản review ngắn gọn bằng tiếng Việt cho kịch bản video "${detail.title}" (9:16, Remotion 2D). Chỉ nhận xét nội dung đang có; KHÔNG thêm CTA like/share/subscribe, KHÔNG bịa ý chưa có trong kịch bản.`;

  for (let attempt = 1; attempt <= MAX_STAGE_RETRIES; attempt++) {
    if (run.cancelled) return { ok: false, error: "CANCELLED_BY_USER" };
    try {
      let output = "";
      if (model.provider === "ollama") {
        const res = await runOllamaPrompt(model.id, prompt, run);
        output = res.output;
        await ctx.appendLog(job, `[usage:ollama] input=${res.promptEvalCount ?? 0} output=${res.evalCount ?? 0} duration=${(res.durationMs / 1000).toFixed(1)}s cost=$0`);
      } else {
        const res = await runOpenCodePrompt({ repoRoot: ctx.repoRoot, modelId: model.id, prompt, run, job, appendLog: ctx.appendLog });
        if (res.timedOut) {
          const rec = await reconcileTimedOutStage(dir, stage);
          if (rec.status === "completed") {
            await ctx.appendLog(job, `[reconcile] ${rec.reason}`);
            return { ok: true };
          }
        }
        if (!res.ok) throw new Error(res.error || "OpenCode failed");
        output = res.output;
      }
      assertNotCancelled(run);
      if (!output.trim()) throw new Error("Model trả về nội dung rỗng (kiểm tra think/thinking của Ollama)");

      if (stage === "RESEARCH") {
        const existing = (detail.research ?? {}) as Record<string, any>;
        await fs.writeFile(path.join(dir, "research.md"), `${output.trim()}\n`, "utf8");
        await ctx.store.writeProjectJson(track, slug, "research.json", {
          ...existing,
          summary: output.trim(),
          // Không đổi confidence/sources: model local không có quyền nâng mức kiểm chứng.
          updatedAt: new Date().toISOString(),
        });
      } else if (stage === "SCRIPT_GENERATION") {
        await ctx.store.writeScript(track, slug, output.trim());
      } else if (stage === "SEO_GENERATION") {
        const lines = output.trim().split(/\r?\n/).filter(Boolean);
        const hashtags = output.trim().match(/#[a-zA-Z0-9_]+/g) ?? [];
        await ctx.store.writeProjectJson(track, slug, "seo.json", {
          ...((detail.seo ?? {}) as Record<string, any>),
          title: lines[0]?.slice(0, 100) || detail.title,
          titles: lines.slice(0, 3).map((l) => l.slice(0, 100)),
          description: output.trim().slice(0, 600),
          tags: hashtags.slice(0, 5).map((h) => h.slice(1)),
          updatedAt: new Date().toISOString(),
        });
      } else {
        await fs.writeFile(path.join(dir, `${stage.toLowerCase()}.md`), `${output.trim()}\n`, "utf8");
      }
      await ctx.appendLog(job, `[stage:${stage}] Hoàn thành và đã lưu artifact.`);
      return { ok: true };
    } catch (err) {
      const msg = (err as Error).message;
      if (msg === "CANCELLED_BY_USER") return { ok: false, error: msg };
      const decision = classifyFailure(msg, attempt);
      await ctx.appendLog(job, `[retry ${attempt}/${MAX_STAGE_RETRIES}] ${decision.kind}: ${msg}`);
      if (!decision.retryable) return { ok: false, error: msg };
      await new Promise((r) => setTimeout(r, decision.nextDelayMs));
    }
  }
  return { ok: false, error: "Vượt quá số lần retry cho phép." };
}

/** Kết thúc job an toàn dù async body có ném lỗi. */
async function finishJob(ctx: PipelineContext, job: JobRecord, run: ActiveRun, ok: boolean, error?: string) {
  job.status = run.cancelled ? "cancelled" : ok ? "completed" : "failed";
  job.error = error;
  job.endedAt = new Date().toISOString();
  await ctx.persistJob(job).catch(() => undefined);
}

async function runPipeline(ctx: PipelineContext, track: string, slug: string, key: string, job: JobRecord, run: ActiveRun, startAt?: string) {
  try {
    const state = await loadWorkflowState(ctx.repoRoot, track, slug);
    let currentIdx = Math.max(0, startAt ? WORKFLOW_STAGES.indexOf(startAt as WorkflowStage) : WORKFLOW_STAGES.indexOf(state.currentStage));
    if (currentIdx < 0) currentIdx = 0;

    const auto = await readAutoMode(ctx.repoRoot);
    while (currentIdx < WORKFLOW_STAGES.length && !run.cancelled) {
      const stage = WORKFLOW_STAGES[currentIdx];
      if (stage === "COMPLETED") {
        state.currentStage = "COMPLETED";
        state.status = "completed";
        state.history.push({ stage, status: "completed", startedAt: new Date().toISOString(), finishedAt: new Date().toISOString() });
        await saveWorkflowState(ctx.repoRoot, state);
        break;
      }
      if (APPROVAL_STAGES.has(stage)) {
        // Auto mode: tự duyệt các gate trung gian, nhưng LUÔN dừng trước FINAL_APPROVAL
        // để người dùng xem 60s preview (non-negotiable của repo).
        const shouldAuto = auto.enabled && auto.autoApprove && (stage !== "FINAL_APPROVAL" || !auto.stopBeforeFinalRender);
        if (shouldAuto) {
          const now = new Date().toISOString();
          if (stage === "SCRIPT_APPROVAL") state.approvals.script = true;
          if (stage === "STORYBOARD_APPROVAL") state.approvals.storyboard = true;
          if (stage === "FINAL_APPROVAL") state.approvals.final = true;
          state.currentStage = stage;
          state.status = "completed";
          state.history.push({ stage, status: "completed", startedAt: now, finishedAt: now });
          await saveWorkflowState(ctx.repoRoot, state);
          await ctx.appendLog(job, `[auto] Tự duyệt ${stage} (AUTO_MODE bật).`);
          currentIdx++;
          continue;
        }
        state.currentStage = stage;
        state.status = "waiting_approval";
        state.history.push({ stage, status: "waiting_approval", startedAt: new Date().toISOString() });
        await saveWorkflowState(ctx.repoRoot, state);
        await ctx.appendLog(job, `[stage:${stage}] Tạm dừng tại Approval Gate — hãy duyệt trong tab Workflow để tiếp tục.`);
        await finishJob(ctx, job, run, true);
        return;
      }

      if (stage === "FINAL_RENDER" && auto.enabled && auto.stopBeforeFinalRender) {
        state.currentStage = "FINAL_APPROVAL";
        state.status = "waiting_approval";
        state.history.push({ stage: "FINAL_APPROVAL", status: "waiting_approval", startedAt: new Date().toISOString() });
        await saveWorkflowState(ctx.repoRoot, state);
        await ctx.appendLog(job, "[auto] Đã có preview render — DỪNG trước FINAL_RENDER. Hãy duyệt preview trong tab Workflow, sau đó bấm 'Duyệt & tiếp tục' để render bản cuối.");
        await finishJob(ctx, job, run, true);
        return;
      }

      const startedAt = new Date().toISOString();
      state.currentStage = stage;
      state.status = "running";
      state.history.push({ stage, status: "running", startedAt });
      await saveWorkflowState(ctx.repoRoot, state);

      const resStage = await executeStage(ctx, track, slug, stage, job, run);
      const last = state.history[state.history.length - 1];
      if (last) {
        last.status = run.cancelled ? "cancelled" : resStage.ok ? "completed" : "failed";
        last.finishedAt = new Date().toISOString();
        if (resStage.error) last.error = resStage.error;
      }
      if (!resStage.ok) {
        state.status = run.cancelled ? "cancelled" : "failed";
        await saveWorkflowState(ctx.repoRoot, state);
        await finishJob(ctx, job, run, false, resStage.error);
        return;
      }
      state.status = "completed";
      await saveWorkflowState(ctx.repoRoot, state);
      currentIdx++;
    }
    await finishJob(ctx, job, run, true);
  } catch (err) {
    await finishJob(ctx, job, run, false, (err as Error).message).catch(() => undefined);
  } finally {
    if (activeRuns.get(key)?.jobId === job.id) activeRuns.delete(key);
  }
}

/** Khởi chạy pipeline cho project từ route khác (dùng bởi Automation). */
export async function startPipelineFor(ctx: PipelineContext, track: string, slug: string): Promise<{ jobId: string }> {
  const key = `${track}/${slug}`;
  if (activeRuns.has(key)) throw new Error("Project này đang có job chạy.");
  const job: JobRecord = {
    id: randomUUID(),
    type: "pipeline",
    track: track as Track,
    projectSlug: slug,
    title: `Pipeline · ${slug}`,
    status: "running",
    startedAt: new Date().toISOString(),
    logs: [],
  };
  await ctx.persistJob(job);
  const run: ActiveRun = { jobId: job.id, cancelled: false };
  activeRuns.set(key, run);
  void runPipeline(ctx, track, slug, key, job, run);
  return { jobId: job.id };
}

export function registerPipelineRoutes(app: Express, ctx: PipelineContext) {
  app.post("/api/projects/:track/:slug/render", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      if (activeRuns.has(key)) {
        res.status(409).json({ error: "Project này đang có job chạy." });
        return;
      }
      const mode = req.body?.mode === "preview" ? "preview" : "final";
      const detail = await ctx.store.loadProject(track, slug);
      const compId = String(req.body?.compositionId ?? detail.project?.compositionId ?? detail.beats?.composition ?? "").trim();
      if (!compId) {
        res.status(400).json({ error: "Thiếu compositionId." });
        return;
      }
      const job: JobRecord = {
        id: randomUUID(),
        type: `remotion-${mode}`,
        track: track as Track,
        projectSlug: slug,
        title: `Render ${mode.toUpperCase()} · ${compId}`,
        status: "running",
        startedAt: new Date().toISOString(),
        logs: [],
      };
      await ctx.persistJob(job);
      const run: ActiveRun = { jobId: job.id, cancelled: false };
      activeRuns.set(key, run);
      void (async () => {
        const stage: WorkflowStage = mode === "preview" ? "PREVIEW_RENDER" : "FINAL_RENDER";
        const result = await executeStage(ctx, track, slug, stage, job, run, { compIdOverride: compId });
        await finishJob(ctx, job, run, result.ok, result.error);
        if (activeRuns.get(key)?.jobId === job.id) activeRuns.delete(key);
      })();
      res.status(202).json({ job });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/qa/run", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      if (activeRuns.has(key)) {
        res.status(409).json({ error: "Project đang có tác vụ chạy." });
        return;
      }
      const job: JobRecord = {
        id: randomUUID(),
        type: "technical-qa",
        track: track as Track,
        projectSlug: slug,
        title: `QA kỹ thuật · ${slug}`,
        status: "running",
        startedAt: new Date().toISOString(),
        logs: [],
      };
      await ctx.persistJob(job);
      const run: ActiveRun = { jobId: job.id, cancelled: false };
      activeRuns.set(key, run);
      const result = await executeStage(ctx, track, slug, "TECHNICAL_QA", job, run);
      await finishJob(ctx, job, run, result.ok, result.error);
      activeRuns.delete(key);
      if (!result.ok) {
        res.status(400).json({ error: result.error, job });
        return;
      }
      res.json({ ok: true, job });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/pipeline/run", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      if (activeRuns.has(key)) {
        res.status(409).json({ error: "Pipeline cho project này đang chạy." });
        return;
      }
      const state = await loadWorkflowState(ctx.repoRoot, track, slug);
      const job: JobRecord = {
        id: randomUUID(),
        type: "pipeline",
        track: track as Track,
        projectSlug: slug,
        title: `Pipeline · ${slug}`,
        status: "running",
        startedAt: new Date().toISOString(),
        logs: [],
      };
      await ctx.persistJob(job);
      const run: ActiveRun = { jobId: job.id, cancelled: false };
      activeRuns.set(key, run);
      void runPipeline(ctx, track, slug, key, job, run);
      res.status(202).json({ job, workflow: state });
    } catch (error) {
      next(error);
    }
  });

  /** Tiếp tục pipeline sau Approval Gate — được /workflow/approve gọi tới. */
  app.post("/api/projects/:track/:slug/pipeline/continue", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      const state = await loadWorkflowState(ctx.repoRoot, track, slug);
      if (!APPROVAL_STAGES.has(state.currentStage)) {
        res.status(409).json({ error: `Stage hiện tại ${state.currentStage} không phải Approval Gate.` });
        return;
      }
      if (activeRuns.has(key)) {
        res.status(409).json({ error: "Pipeline đang chạy." });
        return;
      }
      const nextIdx = Math.min(WORKFLOW_STAGES.indexOf(state.currentStage) + 1, WORKFLOW_STAGES.length - 1);
      state.currentStage = WORKFLOW_STAGES[nextIdx];
      state.status = "queued";
      await saveWorkflowState(ctx.repoRoot, state);
      const job: JobRecord = {
        id: randomUUID(),
        type: "pipeline",
        track: track as Track,
        projectSlug: slug,
        title: `Pipeline · ${slug} (tiếp sau duyệt)`,
        status: "running",
        startedAt: new Date().toISOString(),
        logs: [],
      };
      await ctx.persistJob(job);
      const run: ActiveRun = { jobId: job.id, cancelled: false };
      activeRuns.set(key, run);
      void runPipeline(ctx, track, slug, key, job, run, state.currentStage);
      res.status(202).json({ job, workflow: state });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/pipeline/stage", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      if (activeRuns.has(key)) {
        res.status(409).json({ error: "Project đang có tác vụ chạy." });
        return;
      }
      const stage = String(req.body?.stage ?? "").toUpperCase() as WorkflowStage;
      if (!WORKFLOW_STAGES.includes(stage)) {
        res.status(400).json({ error: `Stage không hợp lệ: ${stage}` });
        return;
      }
      const job: JobRecord = {
        id: randomUUID(),
        type: `stage-${stage.toLowerCase()}`,
        track: track as Track,
        projectSlug: slug,
        title: `${stage} · ${slug}`,
        status: "running",
        startedAt: new Date().toISOString(),
        logs: [],
      };
      await ctx.persistJob(job);
      const run: ActiveRun = { jobId: job.id, cancelled: false };
      activeRuns.set(key, run);
      void (async () => {
        let state: Awaited<ReturnType<typeof loadWorkflowState>> | undefined;
        try {
          state = await loadWorkflowState(ctx.repoRoot, track, slug);
          state.currentStage = stage;
          state.status = "running";
          state.history.push({ stage, status: "running", startedAt: job.startedAt });
          await saveWorkflowState(ctx.repoRoot, state);
          const result = await executeStage(ctx, track, slug, stage, job, run);
          const last = state.history[state.history.length - 1];
          if (last) {
            last.status = run.cancelled ? "cancelled" : result.waitingApproval ? "waiting_approval" : result.ok ? "completed" : "failed";
            last.finishedAt = new Date().toISOString();
            if (result.error) last.error = result.error;
          }
          state.status = run.cancelled ? "cancelled" : result.waitingApproval ? "waiting_approval" : result.ok ? "completed" : "failed";
          await saveWorkflowState(ctx.repoRoot, state);
          await finishJob(ctx, job, run, result.ok, result.error);
        } catch (err) {
          if (state) {
            state.status = "failed";
            await saveWorkflowState(ctx.repoRoot, state).catch(() => undefined);
          }
          await finishJob(ctx, job, run, false, (err as Error).message);
        } finally {
          if (activeRuns.get(key)?.jobId === job.id) activeRuns.delete(key);
        }
      })();
      res.status(202).json({ job });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/pipeline/resume", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const state = await loadWorkflowState(ctx.repoRoot, track, slug);
      if (["paused", "failed", "cancelled"].includes(state.status)) {
        state.status = "queued";
        await saveWorkflowState(ctx.repoRoot, state);
      }
      res.json({ ok: true, workflow: state, note: "Trạng thái đã đặt lại. Nhấn Run để tiếp tục pipeline." });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/pipeline/cancel", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      const run = activeRuns.get(key);
      if (run) killActiveRun(run);
      const state = await loadWorkflowState(ctx.repoRoot, track, slug);
      if (["running", "queued", "retrying", "waiting_approval"].includes(state.status)) {
        state.status = "cancelled";
        state.history.push({ stage: state.currentStage, status: "cancelled", startedAt: new Date().toISOString(), finishedAt: new Date().toISOString() });
        await saveWorkflowState(ctx.repoRoot, state);
      }
      res.json({ ok: true, workflow: state, signalled: !!run });
    } catch (error) {
      next(error);
    }
  });
}
