import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import express, { type Express, type Request, type Response, type NextFunction } from "express";
import { createStore, HttpError, normalizeStoryboard, validateQa, validateResearch, validateSeo } from "./store.js";
import type { JobRecord, ProjectDetail, Track } from "./types.js";

const DEFAULT_TTS_PYTHON = "/Users/duongdev/.pyenv/versions/tts-env/bin/python";
const DEFAULT_TTS_SCRIPT = "/Users/duongdev/Desktop/2026/yt/a.py";
const contentTypes: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm",
};

export interface AppOptions {
  repoRoot: string;
  dataDir?: string;
  enableVoiceJobs?: boolean;
}

function hasPlaceholder(script: string): boolean {
  return /\[(?:viết|câu hỏi|tóm tắt|thêm|hook|write|add|research)/i.test(script);
}
function estimateScore(scores: { curiosity: number; distinctiveness: number; evidence: number; visualPotential: number; remotionFit: number; channelFit: number }): number {
  const weights = { curiosity: 0.2, distinctiveness: 0.15, evidence: 0.2, visualPotential: 0.15, remotionFit: 0.15, channelFit: 0.15 };
  const total = Object.entries(weights).reduce((sum, [key, weight]) => sum + (scores[key as keyof typeof weights] ?? 3) * weight, 0);
  return Math.round(total * 20);
}

async function checkCommand(command: string, args: string[] = ["--version"]): Promise<{ available: boolean; version?: string }> {
  const result = spawnSync(command, args, { encoding: "utf8", timeout: 2500, windowsHide: true });
  if ((result.error as NodeJS.ErrnoException | undefined)?.code === "ENOENT") return { available: false };
  if (result.error) return { available: false };
  const version = `${result.stdout ?? ""}${result.stderr ?? ""}`.split(/\r?\n/).map((line) => line.trim()).find(Boolean);
  return { available: result.status === 0 || result.status === null, ...(version ? { version: version.slice(0, 140) } : {}) };
}
async function fileExists(filePath: string): Promise<boolean> {
  try { await fs.access(filePath); return true; } catch { return false; }
}

export function createApp(options: AppOptions): Express {
  const app = express();
  const repoRoot = path.resolve(options.repoRoot);
  const store = createStore({ repoRoot, dataDir: options.dataDir });
  const voiceJobsEnabled = options.enableVoiceJobs !== false;
  const running = new Map<string, ChildProcess>();
  const clients = new Set<Response>();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb", strict: true }));
  app.use("/api", (req, res, next) => {
    const origin = req.get("origin");
    if (!origin || ["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    try {
      const parsed = new URL(origin);
      const localHost = ["127.0.0.1", "localhost", "[::1]"].includes(parsed.hostname);
      const localPort = [process.env.STUDIO_PORT ?? "3100", process.env.STUDIO_VITE_PORT ?? "5173"].includes(parsed.port);
      if (localHost && localPort) return next();
    } catch { /* rejected below */ }
    res.status(403).json({ error: "Yêu cầu ghi chỉ được phép từ Studio local." });
  });

  const emit = (event: string, data: unknown) => {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const response of clients) response.write(payload);
  };
  const persistJob = async (job: JobRecord) => {
    const jobs = await store.readJobs() as JobRecord[];
    const next = [job, ...jobs.filter((entry) => entry.id !== job.id)].slice(0, 100);
    await store.saveJobs(next);
    emit("job", job);
  };
  const appendLog = async (job: JobRecord, value: string) => {
    for (const line of value.split(/\r?\n/)) {
      const clean = line.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trimEnd();
      if (!clean) continue;
      job.logs = [...job.logs.slice(-299), clean.slice(0, 2000)];
      emit("log", { jobId: job.id, line: clean.slice(0, 2000) });
    }
    await persistJob(job);
  };

  async function integrationStatus() {
    const [node, python, ffmpeg, ffprobe, opencode, remotionInstalled, ttsPython, ttsScript] = await Promise.all([
      checkCommand("node"), checkCommand("python3"), checkCommand("ffmpeg", ["-version"]), checkCommand("ffprobe", ["-version"]), checkCommand("opencode"),
      fileExists(path.join(repoRoot, "remotion", "node_modules", ".bin", "remotion")),
      fileExists(process.env.SHORTS_TTS_PYTHON || DEFAULT_TTS_PYTHON),
      fileExists(process.env.SHORTS_TTS_SCRIPT || DEFAULT_TTS_SCRIPT),
    ]);
    return {
      node: { status: node.available ? "ready" : "missing", detail: node.version ?? "Node.js chưa cài." },
      python: { status: python.available ? "ready" : "missing", detail: python.version ?? "Python 3 chưa cài." },
      ffmpeg: { status: ffmpeg.available ? "ready" : "missing", detail: ffmpeg.available ? "FFmpeg / FFprobe" : "Chưa tìm thấy FFmpeg." },
      ffprobe: { status: ffprobe.available ? "ready" : "missing", detail: ffprobe.available ? "Đọc metadata media" : "Chưa tìm thấy FFprobe." },
      remotion: { status: remotionInstalled ? "ready" : "setup", detail: remotionInstalled ? "Remotion đã cài trong remotion/." : "Chưa cài dependency của Remotion." },
      opencode: { status: opencode.available ? "setup" : "missing", detail: opencode.available ? "Đã tìm thấy CLI; chưa xác minh model miễn phí nên AI chưa bật." : "Chưa tìm thấy OpenCode CLI." },
      tts: { status: ttsPython && ttsScript && ffmpeg.available ? "ready" : "setup", detail: ttsPython && ttsScript && ffmpeg.available ? "VieNeu local · Hải Đăng · tốc độ 1.05" : "Cần cấu hình SHORTS_TTS_PYTHON, SHORTS_TTS_SCRIPT và FFmpeg." },
      wikimedia: { status: "setup", detail: "MCP tìm ảnh dùng trong phiên trợ lý; chưa được kết nối trực tiếp vào Studio." },
    };
  }

  app.get("/api/health", (_req, res) => res.json({ ok: true, app: "duthu-hay-studio" }));

  app.get("/api/dashboard", async (_req, res, next) => {
    try {
      const [ideas, projects, renders, jobs, integrations] = await Promise.all([
        store.readIdeas(), store.listProjects(), store.findRenders(), store.readJobs() as Promise<JobRecord[]>, integrationStatus(),
      ]);
      const runningJobs = jobs.filter((job) => job.status === "running").length;
      const summary = {
        ideas: ideas.length,
        ideasApproved: ideas.filter((idea) => idea.status === "approved").length,
        ideasResearching: ideas.filter((idea) => idea.status === "research").length,
        projectsProducing: projects.filter((project) => Object.values(project.stages).some((stage) => stage === "needs_review" || stage === "ready") && project.stages.qa !== "ready").length,
        qaPass: projects.filter((project) => project.stages.qa === "ready").length,
        review: projects.filter((project) => Object.values(project.stages).includes("needs_review")).length,
        renders: renders.length,
        jobsRunning: runningJobs,
        jobsFailed: jobs.filter((job) => job.status === "failed").length,
      };
      const activity = [
        ...jobs.slice(0, 8).map((job) => ({ id: job.id, title: job.title, detail: `${job.projectSlug} · ${job.status}`, at: job.endedAt ?? job.startedAt, type: job.status === "failed" ? "error" : "job" })),
        ...ideas.slice(0, 8).map((idea) => ({ id: idea.id, title: idea.title, detail: `Ý tưởng · ${idea.status}`, at: idea.updatedAt, type: "idea" })),
        ...projects.slice(0, 8).map((project) => ({ id: `${project.track}:${project.slug}`, title: project.title, detail: `Tập · ${project.status}`, at: project.updatedAt, type: "project" })),
      ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
      res.json({ summary, recentProjects: projects.slice(0, 6), activity, integrations, capabilities: { ideaCrud: true, storyboard: true, localVoice: integrations.tts.status === "ready", aiResearch: false, fullPipeline: false, render: false } });
    } catch (error) { next(error); }
  });

  app.get("/api/integrations", async (_req, res, next) => {
    try { res.json({ integrations: await integrationStatus() }); } catch (error) { next(error); }
  });

  app.get("/api/ideas", async (req, res, next) => {
    try {
      const ideas = await store.readIdeas();
      const q = typeof req.query.q === "string" ? req.query.q.trim().toLocaleLowerCase("vi") : "";
      const status = typeof req.query.status === "string" ? req.query.status : "";
      const category = typeof req.query.category === "string" ? req.query.category : "";
      const filtered = ideas.filter((idea) => (!status || idea.status === status) && (!category || idea.category === category) && (!q || `${idea.title} ${idea.hook} ${idea.summary} ${idea.centralQuestion}`.toLocaleLowerCase("vi").includes(q)));
      res.json({ ideas: filtered.map((idea) => ({ ...idea, score: estimateScore(idea.scores) })) });
    } catch (error) { next(error); }
  });
  app.post("/api/ideas", async (req, res, next) => {
    try { res.status(201).json({ idea: await store.createIdea(req.body) }); } catch (error) { next(error); }
  });
  app.patch("/api/ideas/:id", async (req, res, next) => {
    try { res.json({ idea: await store.updateIdea(req.params.id, req.body) }); } catch (error) { next(error); }
  });
  app.delete("/api/ideas/:id", async (req, res, next) => {
    try { await store.deleteIdea(req.params.id); res.status(204).end(); } catch (error) { next(error); }
  });
  app.post("/api/ideas/:id/create-project", async (req, res, next) => {
    try { res.status(201).json({ project: await store.createProjectFromIdea(req.params.id) }); } catch (error) { next(error); }
  });

  app.get("/api/projects", async (_req, res, next) => {
    try { res.json({ projects: await store.listProjects() }); } catch (error) { next(error); }
  });
  app.get("/api/projects/:track/:slug", async (req, res, next) => {
    try { res.json({ project: await store.loadProject(req.params.track, req.params.slug) }); } catch (error) { next(error); }
  });
  app.put("/api/projects/:track/:slug/script", async (req, res, next) => {
    try { await store.writeScript(req.params.track, req.params.slug, req.body.content); res.json({ ok: true }); } catch (error) { next(error); }
  });
  app.post("/api/projects/:track/:slug/approve-script", async (req, res, next) => {
    try {
      const project = await store.loadProject(req.params.track, req.params.slug);
      const sources = Array.isArray(project.research.sources) ? project.research.sources : [];
      if (project.research.confidence !== "verified" || sources.length === 0) throw new HttpError(409, "Hãy thêm nguồn và đánh dấu nghiên cứu đã kiểm chứng trước khi duyệt kịch bản.");
      if (project.script.trim().length < 120 || hasPlaceholder(project.script)) throw new HttpError(409, "Kịch bản còn ngắn hoặc còn chỗ trống mẫu.");
      const updated = { ...project.project, scriptApprovedAt: new Date().toISOString() };
      await store.writeProjectJson(req.params.track, req.params.slug, "project.json", updated);
      res.json({ ok: true, approvedAt: updated.scriptApprovedAt });
    } catch (error) { next(error); }
  });
  app.put("/api/projects/:track/:slug/research", async (req, res, next) => {
    try { await store.writeProjectJson(req.params.track, req.params.slug, "research.json", validateResearch(req.body)); res.json({ ok: true }); } catch (error) { next(error); }
  });
  app.put("/api/projects/:track/:slug/storyboard", async (req, res, next) => {
    try {
      const detail = await store.loadProject(req.params.track, req.params.slug);
      const storyboard = normalizeStoryboard(req.body, detail.targetRuntimeSec);
      await store.writeProjectJson(req.params.track, req.params.slug, "storyboard.json", storyboard);
      const beats = { ...detail.beats };
      const previous = Array.isArray(beats.vo) ? beats.vo as Array<Record<string, unknown>> : [];
      const vo = storyboard.scenes.filter((scene) => scene.narration.trim()).map((scene, index) => {
        const current = previous.find((line) => line.sceneId === scene.id) ?? previous[index];
        const sameLine = current && current.text === scene.narration.trim() && Number(current.start) === scene.startSec;
        const nextStart = storyboard.scenes.filter((item) => item.narration.trim()).map((item) => item.startSec).find((start) => start > scene.startSec) ?? storyboard.targetRuntimeSec - 0.3;
        const estimate = Math.max(scene.startSec + 0.25, Math.min(scene.startSec + 2, nextStart - 0.08));
        return sameLine ? { ...current, beat: scene.title, sceneId: scene.id } : { beat: scene.title, sceneId: scene.id, text: scene.narration.trim(), start: scene.startSec, end: Number(estimate.toFixed(2)) };
      });
      beats.format = { ...(typeof beats.format === "object" && beats.format ? beats.format : {}), durationSec: storyboard.targetRuntimeSec };
      beats.vo = vo;
      beats.beats = storyboard.scenes.map((scene) => ({ id: scene.id, title: scene.title, start: scene.startSec, end: Number((scene.startSec + scene.durationSec).toFixed(2)), narration: scene.narration, onScreen: scene.onScreen, objective: scene.objective, visualDescription: scene.visualDescription, visualType: scene.visualType, motion: scene.motion, assetPath: scene.assetPath, status: scene.status }));
      await store.writeProjectJson(req.params.track, req.params.slug, "beats.json", beats);
      res.json({ ok: true, storyboard, narrationLines: vo.length });
    } catch (error) { next(error); }
  });
  app.put("/api/projects/:track/:slug/qa", async (req, res, next) => {
    try {
      const qa = validateQa(req.body);
      if (qa.status === "PASS") {
        const detail = await store.loadProject(req.params.track, req.params.slug);
        if (!detail.renders.length) throw new HttpError(409, "Cần có file render liên kết với tập trước khi đánh dấu QA PASS.");
      }
      await store.writeProjectJson(req.params.track, req.params.slug, "qa.json", qa);
      res.json({ ok: true, status: qa.status });
    } catch (error) { next(error); }
  });
  app.put("/api/projects/:track/:slug/seo", async (req, res, next) => {
    try { await store.writeProjectJson(req.params.track, req.params.slug, "seo.json", validateSeo(req.body)); res.json({ ok: true }); } catch (error) { next(error); }
  });

  app.post("/api/projects/:track/:slug/voice", async (req, res, next) => {
    try {
      if (!voiceJobsEnabled) throw new HttpError(503, "Tạo giọng đọc bị tắt trong chế độ kiểm thử.");
      const { track, slug } = req.params;
      if (track !== "shorts") throw new HttpError(409, "Luồng TTS tiếng Việt này chỉ áp dụng cho Shorts Remotion 2D.");
      const detail = await store.loadProject(track, slug);
      if (!(detail.project.scriptApprovedAt as string | undefined)) throw new HttpError(409, "Cần duyệt kịch bản sau khi kiểm chứng nguồn trước khi tạo giọng đọc.");
      if (!Array.isArray(detail.beats.vo) || detail.beats.vo.length === 0) throw new HttpError(409, "Storyboard chưa có lời narration.");
      if (detail.beats.vo.some((line: Record<string, unknown>) => typeof line.text !== "string" || !line.text.trim() || !Number.isFinite(Number(line.start)))) throw new HttpError(409, "Một số dòng narration thiếu lời hoặc thời điểm bắt đầu.");
      const active = (await store.readJobs() as JobRecord[]).find((job) => job.projectSlug === slug && job.status === "running");
      if (active) throw new HttpError(409, "Tập này đã có tác vụ đang chạy.");
      const integrations = await integrationStatus();
      if (integrations.tts.status !== "ready") throw new HttpError(503, integrations.tts.detail);
      const beatsPath = await store.readProjectFile(track, slug, "beats.json");
      const python = process.env.SHORTS_TTS_PYTHON || DEFAULT_TTS_PYTHON;
      const ttsScript = process.env.SHORTS_TTS_SCRIPT || DEFAULT_TTS_SCRIPT;
      const script = path.join(repoRoot, "tools", "gen_voice_vieneu.py");
      if (!(await fileExists(script))) throw new HttpError(503, "Không tìm thấy công cụ TTS trong tools/.");
      const job: JobRecord = { id: randomUUID(), type: "vietnamese-tts", track: track as Track, projectSlug: slug, title: `Tạo giọng đọc · ${detail.title}`, status: "running", startedAt: new Date().toISOString(), logs: [] };
      await persistJob(job);
      const child = spawn(python, [script, "--beats", beatsPath, "--speed", "1.05", "--language", "vi", "--tts-python", python, "--tts-script", ttsScript], {
        cwd: repoRoot,
        env: { ...process.env, PYTHONIOENCODING: "utf-8" },
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
      running.set(job.id, child);
      let outputBuffer = "";
      const collect = (chunk: Buffer) => {
        outputBuffer += chunk.toString("utf8");
        const lines = outputBuffer.split(/\r?\n/);
        outputBuffer = lines.pop() ?? "";
        if (lines.length) void appendLog(job, lines.join("\n"));
      };
      child.stdout.on("data", collect);
      child.stderr.on("data", collect);
      child.on("error", (error) => {
        job.status = "failed";
        job.error = error.message;
        job.endedAt = new Date().toISOString();
        running.delete(job.id);
        void persistJob(job);
      });
      child.on("close", (code, signal) => {
        if (outputBuffer.trim()) void appendLog(job, outputBuffer);
        if (job.status === "running") {
          job.status = code === 0 ? "completed" : "failed";
          job.exitCode = code;
          if (code !== 0) job.error = signal ? `Tiến trình kết thúc bởi ${signal}.` : `TTS kết thúc với mã ${code ?? "không xác định"}.`;
          job.endedAt = new Date().toISOString();
        }
        running.delete(job.id);
        void persistJob(job);
      });
      res.status(202).json({ job });
    } catch (error) { next(error); }
  });

  app.get("/api/jobs", async (_req, res, next) => {
    try { res.json({ jobs: (await store.readJobs() as JobRecord[]).slice(0, 30) }); } catch (error) { next(error); }
  });
  app.get("/api/jobs/stream", (req, res) => {
    res.status(200).set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" });
    res.flushHeaders();
    res.write(`event: ready\ndata: ${JSON.stringify({ connected: true })}\n\n`);
    clients.add(res);
    const heartbeat = setInterval(() => res.write(": keep-alive\n\n"), 20000);
    req.on("close", () => { clearInterval(heartbeat); clients.delete(res); });
  });
  app.post("/api/jobs/:id/cancel", async (req, res, next) => {
    try {
      const child = running.get(req.params.id);
      if (!child) throw new HttpError(409, "Tác vụ không còn chạy hoặc không hỗ trợ hủy.");
      const jobs = await store.readJobs() as JobRecord[];
      const job = jobs.find((item) => item.id === req.params.id);
      if (!job || job.status !== "running") throw new HttpError(409, "Tác vụ không còn chạy.");
      child.kill("SIGTERM");
      job.status = "cancelled";
      job.endedAt = new Date().toISOString();
      job.error = "Đã gửi yêu cầu hủy. Tệp cache đã tạo có thể được giữ lại để chạy tiếp.";
      await persistJob(job);
      res.json({ job });
    } catch (error) { next(error); }
  });

  app.get("/api/media", async (_req, res, next) => {
    try { res.json({ items: await store.scanMedia() }); } catch (error) { next(error); }
  });
  app.get("/api/renders", async (_req, res, next) => {
    try { res.json({ renders: await store.findRenders() }); } catch (error) { next(error); }
  });
  app.get("/api/file", async (req, res, next) => {
    try {
      const relativePath = typeof req.query.path === "string" ? req.query.path : "";
      const filePath = await store.readAllowedFile(relativePath);
      res.type(contentTypes[path.extname(filePath).toLowerCase()] ?? "application/octet-stream");
      res.sendFile(filePath);
    } catch (error) { next(error); }
  });
  app.get("/api/settings", async (_req, res, next) => {
    try {
      const voiceFile = await fs.readFile(path.join(repoRoot, "tools", "voice_config.py"), "utf8").catch(() => "");
      const voice = voiceFile.match(/VOICE_NAME\s*=\s*["']([^"']+)["']/)?.[1] ?? "Chưa cấu hình";
      const speed = voiceFile.match(/DEFAULT_SPEED\s*=\s*([0-9.]+)/)?.[1] ?? "—";
      const brand = await fs.readFile(path.join(repoRoot, "brand.md"), "utf8").catch(() => "");
      const palette = [...brand.matchAll(/\|\s*([^|]+)\|\s*([^|]+)\|\s*`(#[0-9a-fA-F]{6})`\s*\|/g)].slice(0, 12).map((match) => ({ name: match[1].trim(), role: match[2].trim(), color: match[3] }));
      res.json({ channel: { name: "ĐỦ THỨ HAY", slogan: "Thế giới rộng, chuyện gì cũng hay.", language: "Tiếng Việt", format: "9:16 · 1080×1920 · 30 fps", targetRuntimeSec: "30–60 giây" }, voice: { name: voice, speed: Number(speed), engine: "VieNeu-TTS · local", source: "tools/voice_config.py" }, videoBrandSource: "brand.md + remotion/src/brand.ts", palette, editableBrand: false });
    } catch (error) { next(error); }
  });

  app.use(express.static(path.join(repoRoot, "studio", "dist"), { fallthrough: true }));
  app.get(/^(?!\/api(?:\/|$)).*/, async (_req, res, next) => {
    try { res.sendFile(path.join(repoRoot, "studio", "dist", "index.html")); } catch (error) { next(error); }
  });
  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = error instanceof HttpError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Lỗi không xác định.";
    if (status >= 500) console.error(`[studio] ${message}`);
    res.status(status).json({ error: status >= 500 ? "Studio gặp lỗi nội bộ." : message });
  });
  return app;
}

export function calculateProjectProgress(project: ProjectDetail): number {
  const values = Object.values(project.stages);
  return values.length ? Math.round(values.filter((value) => value === "ready" || value === "needs_review").length / values.length * 100) : 0;
}
