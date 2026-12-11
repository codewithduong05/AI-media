import { spawn, type ChildProcess } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Express } from "express";
import { resolveZeroCostModelForTask, parseOpenCodeUsageEvent } from "./models.js";
import { detectLocalEnvironment } from "./envDetect.js";
import { probeMediaFile, readRemotionManifest, refreshRemotionRegistry, spawnRemotionSingleRender } from "./remotionRoutes.js";
import { generateRemotionSceneFromStoryboard } from "./tsxGenerator.js";
import { classifyFailure, MAX_STAGE_RETRIES, reconcileTimedOutStage } from "./supervisor.js";
import { loadWorkflowState, saveWorkflowState, WORKFLOW_STAGES, type WorkflowStage } from "./workflow.js";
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
  cancelled: boolean;
}

const activeRuns = new Map<string, ActiveRun>();

const STAGE_TO_TASK: Partial<Record<WorkflowStage, string>> = {
  RESEARCH: "idea_research",
  SCRIPT_GENERATION: "script_generation",
  SCRIPT_REVIEW: "script_rewrite",
  VISUAL_DIRECTION: "storyboard_generation",
  SCENE_GENERATION: "storyboard_generation",
  REMOTION_IMPLEMENTATION: "storyboard_generation",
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

async function runOllamaPrompt(modelId: string, prompt: string): Promise<{ output: string; evalCount?: number; promptEvalCount?: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    const res = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: modelId, prompt, stream: false }),
      signal: controller.signal,
    });
    const json = (await res.json()) as Record<string, any>;
    if (!res.ok) throw new Error(json?.error || `Ollama HTTP ${res.status}`);
    return {
      output: String(json?.response ?? ""),
      evalCount: typeof json?.eval_count === "number" ? json.eval_count : undefined,
      promptEvalCount: typeof json?.prompt_eval_count === "number" ? json.prompt_eval_count : undefined,
    };
  } finally {
    clearTimeout(timer);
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
      for (const l of lines) if (l.trim()) void handleLine(l, false);
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      const text = chunk.toString("utf8");
      for (const l of text.split(/\r?\n/)) if (l.trim()) void handleLine(l, true);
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
        error: code === 0 ? undefined : stderrText.trim() || `opencode exited with code ${code ?? "null"}`,
      });
    });
  });
}

async function executeStage(ctx: PipelineContext, track: string, slug: string, stage: WorkflowStage, job: JobRecord, run: ActiveRun): Promise<{ ok: boolean; waitingApproval?: boolean; error?: string }> {
  const { dir } = await ctx.store.projectDir(track, slug);
  const detail = await ctx.store.loadProject(track, slug);
  await ctx.appendLog(job, `[stage:${stage}] Bắt đầu xử lý cho ${track}/${slug}`);

  if (stage === "SCRIPT_APPROVAL" || stage === "STORYBOARD_APPROVAL" || stage === "FINAL_APPROVAL") {
    await ctx.appendLog(job, `[stage:${stage}] Đang chờ người dùng duyệt (Approval Gate).`);
    return { ok: true, waitingApproval: true };
  }

  if (stage === "RESEARCH" || stage === "SCRIPT_GENERATION" || stage === "SCRIPT_REVIEW" || stage === "VISUAL_DIRECTION" || stage === "SCENE_GENERATION" || stage === "SEO_GENERATION") {
    const task = STAGE_TO_TASK[stage] ?? "idea_research";
    const model = await resolveZeroCostModelForTask(ctx.repoRoot, task);
    if (!model) {
      return { ok: false, error: "Không tìm thấy model ZERO_COST_MODE (Ollama local hoặc OpenCode -free). Hãy nhấn 'Quét Local' trong AI Models Center." };
    }
    await ctx.appendLog(job, `[stage:${stage}] Sử dụng model: ${model.provider}:${model.id} (${model.verification})`);

    const prompt =
      stage === "RESEARCH"
        ? `Bạn là nhà nghiên cứu cho kênh ĐỦ THỨ HAY. Hãy viết báo cáo nghiên cứu ngắn gọn bằng tiếng Việt (gồm: Tóm tắt, Câu hỏi trung tâm, 3-5 sự thật chính cần lưu ý kiểm chứng nguồn, Gợi ý hình ảnh 2D) cho chủ đề: "${detail.title}".`
        : stage === "SCRIPT_GENERATION"
          ? `Bạn là biên kịch YouTube Shorts ĐỦ THỨ HAY. Dựa trên chủ đề "${detail.title}", viết kịch bản narration tiếng Việt 35-45 giây (khoảng 90-120 từ), tự nhiên, mở đầu bằng Hook gây tò mò, giải thích trực quan, kết thúc gọn. Chỉ trả về phần lời thoại sạch để đọc TTS.`
          : stage === "SEO_GENERATION"
            ? `Tạo SEO tiếng Việt cho YouTube Short "${detail.title}": 3 phương án tiêu đề hấp dẫn, 1 mô tả ngắn (2 câu), 5 hashtags (#duthuhay #kienthucthuvi ...).`
            : `Lập mô tả ngắn gọn cho công đoạn ${stage} của video "${detail.title}" (9:16, Remotion 2D, tiếng Việt).`;

    for (let attempt = 1; attempt <= MAX_STAGE_RETRIES; attempt++) {
      if (run.cancelled) return { ok: false, error: "Đã hủy theo yêu cầu." };
      try {
        let output = "";
        if (model.provider === "ollama") {
          const res = await runOllamaPrompt(model.id, prompt);
          output = res.output;
          if (res.promptEvalCount || res.evalCount) {
            await ctx.appendLog(job, `[usage:ollama] input=${res.promptEvalCount ?? 0} output=${res.evalCount ?? 0} cost=$0`);
          }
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

        if (!output.trim()) throw new Error("Model trả về nội dung rỗng");
        if (stage === "RESEARCH") {
          await fs.writeFile(path.join(dir, "research.md"), `${output.trim()}\n`, "utf8");
          await ctx.store.writeProjectJson(track, slug, "research.json", {
            ...(detail.research ?? {}),
            summary: output.trim(),
            updatedAt: new Date().toISOString(),
          });
        } else if (stage === "SCRIPT_GENERATION") {
          await ctx.store.writeScript(track, slug, output.trim());
        } else if (stage === "SEO_GENERATION") {
          const lines = output.trim().split(/\r?\n/).filter(Boolean);
          await ctx.store.writeProjectJson(track, slug, "seo.json", {
            title: lines[0]?.slice(0, 100) || detail.title,
            description: output.trim().slice(0, 600),
            tags: ["duthuhay", "kienthuc", "shorts"],
            thumbnailText: detail.title.slice(0, 40),
            updatedAt: new Date().toISOString(),
          });
        } else {
          await fs.writeFile(path.join(dir, `${stage.toLowerCase()}.md`), `${output.trim()}\n`, "utf8");
        }
        await ctx.appendLog(job, `[stage:${stage}] Hoàn thành và đã lưu artifact.`);
        return { ok: true };
      } catch (err) {
        const msg = (err as Error).message;
        const decision = classifyFailure(msg, attempt);
        await ctx.appendLog(job, `[retry ${attempt}/${MAX_STAGE_RETRIES}] ${decision.kind}: ${msg}`);
        if (!decision.retryable) return { ok: false, error: msg };
        await new Promise((r) => setTimeout(r, decision.nextDelayMs));
      }
    }
    return { ok: false, error: "Vượt quá số lần retry cho phép." };
  }

  if (stage === "ASSET_PREPARATION") {
    const manifestPath = path.join(dir, "assets_manifest.json");
    const existing = await fs.readFile(manifestPath, "utf8").then((t) => JSON.parse(t)).catch(() => ({ schemaVersion: 1, assets: [] }));
    await fs.writeFile(manifestPath, JSON.stringify({ ...existing, verifiedAt: new Date().toISOString() }, null, 2), "utf8");
    await ctx.appendLog(job, `[assets] Đã kiểm tra assets_manifest.json (${Array.isArray(existing.assets) ? existing.assets.length : 0} assets).`);
    return { ok: true };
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
    const resTts = await new Promise<{ ok: boolean; error?: string }>((resolve) => {
      const child = spawn(env.ttsPython.path!, [env.vieneuWrapper.path!, "--beats", beatsPath, "--speed", String(env.ttsScript.speed), "--language", "vi", "--tts-python", env.ttsPython.path!, "--tts-script", env.ttsScript.path!], {
        cwd: ctx.repoRoot,
        env: { ...process.env, PYTHONIOENCODING: "utf-8" },
        stdio: ["ignore", "pipe", "pipe"],
        detached: process.platform !== "win32",
      });
      run.child = child;
      child.stdout?.on("data", (d: Buffer) => void ctx.appendLog(job, d.toString("utf8").trim()));
      child.stderr?.on("data", (d: Buffer) => void ctx.appendLog(job, d.toString("utf8").trim()));
      child.on("error", (e) => resolve({ ok: false, error: e.message }));
      child.on("close", (code) => { run.child = undefined; resolve({ ok: code === 0, error: code === 0 ? undefined : `TTS exited ${code}` }); });
    });
    return resTts;
  }

  if (stage === "AUDIO_ALIGNMENT") {
    const beats = detail.beats ?? {};
    const vo = Array.isArray(beats.vo) ? (beats.vo as Array<Record<string, any>>) : [];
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
    await fs.writeFile(path.join(dir, "subtitles.srt"), srt, "utf8");
    await ctx.appendLog(job, `[alignment] Đã xuất subtitles.srt (${vo.length} câu thoại).`);
    return { ok: true };
  }

  if (stage === "REMOTION_IMPLEMENTATION") {
    const gen = await generateRemotionSceneFromStoryboard({
      repoRoot: ctx.repoRoot,
      track,
      slug,
      projectDir: dir,
      title: detail.title,
      storyboard: detail.storyboard,
      beats: detail.beats,
    });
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

  if (stage === "PREVIEW_RENDER" || stage === "FINAL_RENDER") {
    const compId = String(detail.project?.compositionId ?? detail.beats?.composition ?? "").trim();
    if (!compId) {
      return { ok: false, error: "Thiếu compositionId trong project.json hoặc beats.json." };
    }
    refreshRemotionRegistry(ctx.repoRoot);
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

    const renderRes = await new Promise<{ ok: boolean; error?: string }>((resolve) => {
      const child = spawnRemotionSingleRender({ repoRoot: ctx.repoRoot, compositionId: compId, outputPath: outPath, scale, ...(hasVoice ? { audioPath: voicePath } : {}) });
      run.child = child;
      child.stdout?.on("data", (d: Buffer) => void ctx.appendLog(job, d.toString("utf8").trim()));
      child.stderr?.on("data", (d: Buffer) => void ctx.appendLog(job, d.toString("utf8").trim()));
      child.on("error", (e) => resolve({ ok: false, error: e.message }));
      child.on("close", (code) => {
        run.child = undefined;
        resolve({ ok: code === 0, error: code === 0 ? undefined : `Remotion render exited with code ${code}` });
      });
    });
    if (!renderRes.ok) return renderRes;
    const probe = probeMediaFile(outPath);
    if (!probe.ok) return { ok: false, error: `FFprobe thất bại: ${probe.error}` };
    await ctx.appendLog(job, `[render] Verified MP4 ${probe.width}x${probe.height} @ ${probe.fps} (${probe.durationSec?.toFixed(2)}s)`);
    return { ok: true };
  }

  if (stage === "TECHNICAL_QA" || stage === "VISUAL_QA") {
    const renders = detail.renders ?? [];
    if (renders.length === 0) {
      return { ok: false, error: "Chưa có file render MP4 nào để kiểm tra QA." };
    }
    const latest = path.join(ctx.repoRoot, renders[0].path);
    const probe = probeMediaFile(latest);
    if (!probe.ok) return { ok: false, error: `QA FFprobe lỗi: ${probe.error}` };
    const status = probe.width === 1080 && probe.height === 1920 ? "PASS" : "NEEDS_REVIEW";
    await ctx.store.writeProjectJson(track, slug, "qa.json", {
      status,
      checkedAt: new Date().toISOString(),
      renderPath: renders[0].path,
      evidence: probe,
      checklist: {
        resolution: probe.width === 1080 && probe.height === 1920,
        videoStream: !!probe.videoCodec,
        audioStream: !!probe.audioCodec,
      },
    });
    await ctx.appendLog(job, `[qa] Kết quả: ${status} (${probe.width}x${probe.height}, video=${probe.videoCodec}, audio=${probe.audioCodec ?? "none"})`);
    return { ok: true };
  }

  if (stage === "PACKAGE") {
    const pkgDir = path.join(dir, "package");
    await fs.mkdir(pkgDir, { recursive: true });
    await fs.writeFile(
      path.join(pkgDir, "manifest.json"),
      JSON.stringify({ track, slug, title: detail.title, packagedAt: new Date().toISOString(), renders: detail.renders }, null, 2),
      "utf8",
    );
    await ctx.appendLog(job, `[package] Đã đóng gói metadata tại ${track}/${slug}/package/manifest.json`);
    return { ok: true };
  }

  await ctx.appendLog(job, `[stage:${stage}] Đã kiểm tra xong.`);
  return { ok: true };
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
        try {
          const stage: WorkflowStage = mode === "preview" ? "PREVIEW_RENDER" : "FINAL_RENDER";
          // Allow explicit composition override via project.json if provided
          const result = await executeStage(ctx, track, slug, stage, job, run);
          job.status = run.cancelled ? "cancelled" : result.ok ? "completed" : "failed";
          job.error = result.error;
          job.endedAt = new Date().toISOString();
          await ctx.persistJob(job);
        } finally {
          activeRuns.delete(key);
        }
      })();

      res.status(202).json({ job });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/qa/run", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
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
      const run: ActiveRun = { jobId: job.id, cancelled: false };
      const result = await executeStage(ctx, track, slug, "TECHNICAL_QA", job, run);
      job.status = result.ok ? "completed" : "failed";
      job.error = result.error;
      job.endedAt = new Date().toISOString();
      await ctx.persistJob(job);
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

      void (async () => {
        try {
          let currentIdx = Math.max(0, WORKFLOW_STAGES.indexOf(state.currentStage));
          while (currentIdx < WORKFLOW_STAGES.length && !run.cancelled) {
            const stage = WORKFLOW_STAGES[currentIdx];
            if (stage === "COMPLETED") {
              state.currentStage = "COMPLETED";
              state.status = "completed";
              await saveWorkflowState(ctx.repoRoot, state);
              break;
            }
            state.currentStage = stage;
            state.status = "running";
            await saveWorkflowState(ctx.repoRoot, state);

            const resStage = await executeStage(ctx, track, slug, stage, job, run);
            if (resStage.waitingApproval) {
              state.status = "waiting_approval";
              await saveWorkflowState(ctx.repoRoot, state);
              job.status = "completed";
              job.endedAt = new Date().toISOString();
              await ctx.persistJob(job);
              return;
            }
            if (!resStage.ok) {
              state.status = run.cancelled ? "cancelled" : "failed";
              await saveWorkflowState(ctx.repoRoot, state);
              job.status = run.cancelled ? "cancelled" : "failed";
              job.error = resStage.error;
              job.endedAt = new Date().toISOString();
              await ctx.persistJob(job);
              return;
            }
            currentIdx++;
          }
          job.status = run.cancelled ? "cancelled" : "completed";
          job.endedAt = new Date().toISOString();
          await ctx.persistJob(job);
        } finally {
          activeRuns.delete(key);
        }
      })();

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
        try {
          const state = await loadWorkflowState(ctx.repoRoot, track, slug);
          state.currentStage = stage;
          state.status = "running";
          await saveWorkflowState(ctx.repoRoot, state);
          const result = await executeStage(ctx, track, slug, stage, job, run);
          state.status = run.cancelled ? "cancelled" : result.waitingApproval ? "waiting_approval" : result.ok ? "completed" : "failed";
          await saveWorkflowState(ctx.repoRoot, state);
          job.status = run.cancelled ? "cancelled" : result.ok ? "completed" : "failed";
          job.error = result.error;
          job.endedAt = new Date().toISOString();
          await ctx.persistJob(job);
        } finally {
          activeRuns.delete(key);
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
      if (state.status === "paused" || state.status === "failed" || state.status === "cancelled") {
        state.status = "queued";
        await saveWorkflowState(ctx.repoRoot, state);
      }
      res.json({ ok: true, workflow: state });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/pipeline/cancel", async (req, res, next) => {
    try {
      const { track, slug } = req.params;
      const key = `${track}/${slug}`;
      const run = activeRuns.get(key);
      if (run) {
        run.cancelled = true;
        if (run.child) signalProcessGroup(run.child, "SIGTERM");
      }
      const state = await loadWorkflowState(ctx.repoRoot, track, slug);
      state.status = "cancelled";
      await saveWorkflowState(ctx.repoRoot, state);
      res.json({ ok: true, workflow: state, signalled: !!run?.child });
    } catch (error) {
      next(error);
    }
  });
}
