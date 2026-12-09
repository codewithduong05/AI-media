import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT, loadState, saveState, safeResolve, recoverInterruptedJobs } from "./store.ts";
import {
  listEpisodes,
  getEpisodeMeta,
  createEpisode,
  updateEpisodeMeta,
  duplicateEpisode,
  deleteEpisode,
  readEpisodeFile,
  writeEpisodeFile,
  approveEpisodeScript,
  recoverInterruptedEpisodeStages,
  PIPELINE_STAGES,
  type PipelineStageId,
} from "./episodes.ts";
import { jobManager } from "./jobs.ts";
import { runProductionPipeline, runProductionStage } from "./pipeline.ts";
import {
  listOpenCodeModels,
  listTtsVoices,
  listRemotionCompositions,
  runTtsGeneration,
  runRemotionRender,
  scanMediaLibrary,
  getToolAvailability,
} from "./integrations.ts";
import { recoverInterruptedWorkflowStages } from "./workflow.ts";
import { modelContextLimit, MODEL_TIER_BY_STAGE, modelForStage } from "./model-routing.ts";
import { sumTokenUsage } from "./usage.ts";

export function createApp() {
  const app = express();
  app.use(cors({ origin: ["http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:3099"] }));
  app.use(express.json({ limit: "2mb" }));

  // System & Dashboard status
  app.get("/api/status", async (_req, res) => {
    const state = loadState();
    const episodes = listEpisodes(false);
    const completed = episodes.filter((e) => e.stages.completed === "completed" || e.stages.video_rendering === "completed").length;
    const failedJobs = state.jobs.filter((j) => j.status === "failed").length;
    const runningJobs = state.jobs.filter((j) => j.status === "running").length;
    const todayKey = new Date().toLocaleDateString("sv-SE");
    const tokenJobs = state.jobs.filter((job) => job.tokenUsage);
    const byModel = state.usageTotalsByModel;
    const byModelToday = state.dailyTokenUsage[todayKey] ?? {};
    const totals = sumTokenUsage(Object.values(byModel));
    const today = sumTokenUsage(Object.values(byModelToday));
    const latestUsageJob = tokenJobs.slice().sort((a, b) => new Date(b.tokenUsage!.updatedAt).getTime() - new Date(a.tokenUsage!.updatedAt).getTime())[0];
    const latestModel = latestUsageJob?.model;
    const contextLimit = latestModel ? modelContextLimit(latestModel, state.settings) : undefined;
    const contextUsed = latestUsageJob?.tokenUsage?.contextTokens;
    const forecastDefaults: Record<string, number> = {
      research: 12000, script_writing: 6500, script_review: 7000, visual_direction: 8000,
      scene_generation: 9000, remotion_implementation: 20000, quality_assurance: 10000, seo_generation: 2500,
    };
    const activePipelines = state.jobs.filter((job) => job.category === "pipeline" && job.status === "running");
    const remainingModelStages = activePipelines.flatMap((pipeline) => {
      const ordered = ["research", "script_writing", "script_review", "visual_direction", "scene_generation", "tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation"];
      const currentIndex = pipeline.stage ? ordered.indexOf(pipeline.stage) : -1;
      return ordered.slice(Math.max(0, currentIndex)).filter((stage) => stage in MODEL_TIER_BY_STAGE).map((stage) => ({ stage, model: modelForStage(stage as keyof typeof MODEL_TIER_BY_STAGE, state.settings).model }));
    });
    const forecast = remainingModelStages.reduce((result, item) => {
      const history = tokenJobs.filter((job) => job.stage === item.stage && job.model === item.model && job.tokenUsage!.total > 0);
      const estimate = history.length
        ? Math.round(history.reduce((total, job) => total + job.tokenUsage!.total, 0) / history.length)
        : forecastDefaults[item.stage] ?? 8000;
      result.tokens += estimate;
      if (history.length) result.historyBased += estimate;
      else result.baselineBased += estimate;
      return result;
    }, { tokens: 0, historyBased: 0, baselineBased: 0 });

    res.json({
      stats: {
        totalEpisodes: episodes.length,
        inProgress: episodes.length - completed,
        completed,
        failedJobs,
        runningJobs,
      },
      settings: state.settings,
      modelRouting: MODEL_TIER_BY_STAGE,
      tokenUsage: {
        asOf: new Date().toISOString(),
        today: { date: todayKey, ...today },
        allTime: totals,
        byModel,
        byModelToday,
        currentContext: latestUsageJob && contextLimit !== undefined && contextUsed !== undefined ? {
          model: latestModel,
          inputAndOutputTokens: contextUsed,
          configuredWindowTokens: contextLimit,
          estimatedRemainingTokens: Math.max(0, contextLimit - contextUsed),
          measuredAt: latestUsageJob.tokenUsage!.updatedAt,
        } : null,
        remainingPipelineEstimate: { tokens: forecast.tokens, historyBasedTokens: forecast.historyBased, baselineTokens: forecast.baselineBased, activePipelines: activePipelines.length },
      },
      recentEpisodes: episodes.slice(0, 5),
      recentRenders: state.renders.slice(0, 5),
      recentJobs: state.jobs.slice(-10).reverse(),
      integrations: getToolAvailability(),
    });
  });

  // Settings
  app.get("/api/settings", (_req, res) => {
    res.json(loadState().settings);
  });

  app.patch("/api/settings", (req, res) => {
    const state = loadState();
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body as Record<string, unknown> : {};
    const patch: Record<string, unknown> = {};
    if (body.selectedModel !== undefined) {
      if (typeof body.selectedModel !== "string" || !body.selectedModel.trim()) return res.status(400).json({ error: "selectedModel must be a non-empty string" });
      patch.selectedModel = body.selectedModel.trim();
    }
    if (body.localModel !== undefined) {
      if (typeof body.localModel !== "string" || !/^[\w.-]+\/[\w./:+#-]+$/.test(body.localModel.trim())) return res.status(400).json({ error: "localModel must use provider/model format, for example ollama/qwen3.5:9b-q4_K_M" });
      patch.localModel = body.localModel.trim();
    }
    for (const key of ["localContextWindowTokens", "strongContextWindowTokens"] as const) {
      if (body[key] !== undefined) {
        if (typeof body[key] !== "number" || !Number.isInteger(body[key]) || body[key] < 2048 || body[key] > 2_000_000) return res.status(400).json({ error: `${key} must be an integer between 2048 and 2000000` });
        patch[key] = body[key];
      }
    }
    if (body.ttsEngine !== undefined) {
      if (!["auto", "kokoro", "edge-tts"].includes(String(body.ttsEngine))) return res.status(400).json({ error: "ttsEngine must be auto, kokoro, or edge-tts" });
      patch.ttsEngine = body.ttsEngine;
    }
    if (body.kokoroVoice !== undefined) {
      if (typeof body.kokoroVoice !== "string" || !/^[a-z][a-z0-9_]{1,31}$/i.test(body.kokoroVoice)) return res.status(400).json({ error: "kokoroVoice has an invalid format" });
      patch.kokoroVoice = body.kokoroVoice;
    }
    if (body.kokoroSpeed !== undefined) {
      if (typeof body.kokoroSpeed !== "number" || !Number.isFinite(body.kokoroSpeed) || body.kokoroSpeed < 0.5 || body.kokoroSpeed > 2) return res.status(400).json({ error: "kokoroSpeed must be between 0.5 and 2" });
      patch.kokoroSpeed = body.kokoroSpeed;
    }
    if (body.ttsVoice !== undefined) {
      if (typeof body.ttsVoice !== "string" || !/^[a-z]{2,3}-[A-Z]{2,4}-[A-Za-z0-9]+$/i.test(body.ttsVoice)) return res.status(400).json({ error: "ttsVoice has an invalid Edge TTS voice name" });
      patch.ttsVoice = body.ttsVoice;
    }
    if (body.ttsRate !== undefined) {
      if (typeof body.ttsRate !== "string" || !/^[+-]?\d{1,3}%$/.test(body.ttsRate)) return res.status(400).json({ error: "ttsRate must be a percentage such as +0%" });
      patch.ttsRate = body.ttsRate;
    }
    if (body.ttsPitch !== undefined) {
      if (typeof body.ttsPitch !== "string" || !/^[+-]?\d{1,3}Hz$/.test(body.ttsPitch)) return res.status(400).json({ error: "ttsPitch must be a frequency such as +0Hz" });
      patch.ttsPitch = body.ttsPitch;
    }
    if (body.defaultRuntime !== undefined) {
      if (typeof body.defaultRuntime !== "number" || !Number.isFinite(body.defaultRuntime) || body.defaultRuntime < 30 || body.defaultRuntime > 60) return res.status(400).json({ error: "defaultRuntime must be between 30 and 60 seconds" });
      patch.defaultRuntime = body.defaultRuntime;
    }
    if (body.defaultLanguage !== undefined) {
      if (typeof body.defaultLanguage !== "string" || !/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(body.defaultLanguage)) return res.status(400).json({ error: "defaultLanguage has an invalid format" });
      patch.defaultLanguage = body.defaultLanguage;
    }
    state.settings = { ...state.settings, ...patch };
    saveState(state);
    res.json(state.settings);
  });

  // OpenCode models
  app.get("/api/opencode/models", async (_req, res) => {
    const result = await listOpenCodeModels();
    res.json(result);
  });

  // Discover live free models from OpenRouter public catalog
  app.get("/api/opencode/free-models", async (_req, res) => {
    try {
      const r = await fetch("https://openrouter.ai/api/v1/models");
      const data = (await r.json()) as { data?: Array<{ id: string; name?: string }> };
      const free = (data.data ?? [])
        .filter((m) => m.id.endsWith(":free"))
        .map((m) => `openrouter/${m.id}`);
      res.json({ models: free });
    } catch (e) {
      res.json({ models: [], error: e instanceof Error ? e.message : String(e) });
    }
  });

  // OpenCode API key integration (stored locally, never returned in plain text)
  app.get("/api/opencode/auth-status", (_req, res) => {
    const authPath = path.join(REPO_ROOT, "studio", "data", "opencode-auth.json");
    if (!fs.existsSync(authPath)) return res.json({ providers: {} });
    try {
      const raw = JSON.parse(fs.readFileSync(authPath, "utf-8")) as Record<string, string>;
      const masked: Record<string, string> = {};
      for (const [k, v] of Object.entries(raw)) {
        masked[k] = v.length > 8 ? `${v.slice(0, 4)}••••${v.slice(-4)}` : "••••";
      }
      res.json({ providers: masked });
    } catch {
      res.json({ providers: {} });
    }
  });

  app.post("/api/opencode/auth", (req, res) => {
    const { provider, apiKey } = req.body as { provider?: string; apiKey?: string };
    if (!provider || !apiKey || !apiKey.trim()) {
      return res.status(400).json({ error: "Provider and API key are required" });
    }
    const authPath = path.join(REPO_ROOT, "studio", "data", "opencode-auth.json");
    let current: Record<string, string> = {};
    if (fs.existsSync(authPath)) {
      try { current = JSON.parse(fs.readFileSync(authPath, "utf-8")); } catch {}
    }
    current[provider.trim()] = apiKey.trim();
    fs.writeFileSync(authPath, JSON.stringify(current, null, 2), "utf-8");
    res.json({ ok: true });
  });

  // TTS voices & test preview
  app.get("/api/tts/voices", async (_req, res) => {
    const result = await listTtsVoices();
    res.json(result);
  });

  app.post("/api/tts/test", async (req, res) => {
    try {
      const state = loadState();
      const voice = req.body.voice || state.settings.ttsVoice;
      const rate = req.body.rate || state.settings.ttsRate;
      const pitch = req.body.pitch || state.settings.ttsPitch;
      const text = req.body.text || "Hello! This is a voice test for MindoMation Local Studio.";
      const outPath = path.join(REPO_ROOT, "studio", "data", "tts-test.mp3");
      const { execFile } = await import("node:child_process");
      const { promisify } = await import("node:util");
      const execFileAsync = promisify(execFile);
      await execFileAsync("edge-tts", [
        "--voice",
        voice,
        `--rate=${rate}`,
        `--pitch=${pitch}`,
        "--text",
        text,
        "--write-media",
        outPath,
      ]);
      res.json({ ok: true, url: `/api/tts/test-audio?t=${Date.now()}` });
    } catch (e) {
      res.status(500).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.get("/api/tts/test-audio", (_req, res) => {
    const outPath = path.join(REPO_ROOT, "studio", "data", "tts-test.mp3");
    if (!fs.existsSync(outPath)) return res.status(404).send("Not found");
    res.sendFile(outPath);
  });

  // Remotion compositions
  app.get("/api/remotion/compositions", (_req, res) => {
    res.json({ compositions: listRemotionCompositions() });
  });

  // Episodes CRUD
  app.get("/api/episodes", (req, res) => {
    const includeArchived = req.query.archived === "true";
    res.json({ episodes: listEpisodes(includeArchived), stages: PIPELINE_STAGES });
  });

  app.post("/api/episodes", (req, res) => {
    try {
      const ep = createEpisode(req.body);
      res.status(201).json(ep);
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.get("/api/episodes/:slug", (req, res) => {
    const meta = getEpisodeMeta(req.params.slug);
    if (!meta) return res.status(404).json({ error: "Episode not found" });
    res.json({
      meta,
      files: {
        research: readEpisodeFile(req.params.slug, "research.md"),
        script: readEpisodeFile(req.params.slug, "script.md"),
        storyboard: readEpisodeFile(req.params.slug, "storyboard.md"),
        beats: readEpisodeFile(req.params.slug, "beats.json"),
        qa: readEpisodeFile(req.params.slug, "qa-report.md"),
        seo: readEpisodeFile(req.params.slug, "seo.md"),
      },
    });
  });

  app.patch("/api/episodes/:slug", (req, res) => {
    try {
      const updated = updateEpisodeMeta(req.params.slug, req.body);
      res.json(updated);
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.put("/api/episodes/:slug/files/:filename", (req, res) => {
    try {
      const allowed = new Set(["research.md", "script.md", "storyboard.md", "beats.json", "qa-report.md", "seo.md"]);
      if (!allowed.has(req.params.filename)) {
        return res.status(400).json({ error: "File not editable" });
      }
      writeEpisodeFile(req.params.slug, req.params.filename, req.body.content ?? "");
      res.json({ ok: true, meta: getEpisodeMeta(req.params.slug) });
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.post("/api/episodes/:slug/approve-script", (req, res) => {
    try {
      const approvedBy = typeof req.body?.approvedBy === "string" ? req.body.approvedBy.slice(0, 100) : "user";
      res.json({ ok: true, approval: approveEpisodeScript(req.params.slug, approvedBy) });
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.post("/api/episodes/:slug/duplicate", (req, res) => {
    try {
      const ep = duplicateEpisode(req.params.slug, req.body.newSlug);
      res.status(201).json(ep);
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.delete("/api/episodes/:slug", (req, res) => {
    try {
      deleteEpisode(req.params.slug);
      res.json({ ok: true });
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  // Pipeline & Execution
  app.post("/api/episodes/:slug/run-pipeline", (req, res) => {
    try {
      const job = runProductionPipeline(req.params.slug);
      res.json(job);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      const status = message.includes("already running") ? 409 : message.includes("not found") ? 404 : 400;
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/episodes/:slug/run-stage", (req, res) => {
    try {
      const { stage, prompt } = req.body;
      const meta = getEpisodeMeta(req.params.slug);
      if (!meta) return res.status(404).json({ error: "Episode not found" });
      if (typeof stage !== "string" || !PIPELINE_STAGES.includes(stage as PipelineStageId) || stage === "topic_input" || stage === "completed") {
        return res.status(400).json({ error: "Unknown or non-runnable production stage" });
      }
      const job = runProductionStage(req.params.slug, stage as PipelineStageId, typeof prompt === "string" ? prompt : undefined);
      res.json(job);
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.post("/api/tts/generate", (req, res) => {
    try {
      const job = runTtsGeneration(req.body);
      res.json(job);
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  app.post("/api/remotion/render", (req, res) => {
    try {
      const job = runRemotionRender(req.body);
      res.json(job);
    } catch (e) {
      res.status(400).json({ error: e instanceof Error ? e.message : String(e) });
    }
  });

  // Jobs & SSE Logs
  app.get("/api/jobs", (_req, res) => {
    res.json({ jobs: jobManager.listJobs() });
  });

  app.post("/api/jobs/:id/cancel", (req, res) => {
    const ok = jobManager.cancelJob(req.params.id);
    res.json({ ok });
  });

  app.get("/api/jobs/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const onLog = (payload: { jobId: string; line: string }) => {
      res.write(`event: log\ndata: ${JSON.stringify(payload)}\n\n`);
    };
    const onUpdate = (job: unknown) => {
      res.write(`event: job\ndata: ${JSON.stringify(job)}\n\n`);
    };

    jobManager.on("job:log", onLog);
    jobManager.on("job:update", onUpdate);
    req.on("close", () => {
      jobManager.off("job:log", onLog);
      jobManager.off("job:update", onUpdate);
    });
  });

  // Render History
  app.get("/api/renders", (_req, res) => {
    res.json({ renders: loadState().renders });
  });

  // Media Library
  app.get("/api/media", (_req, res) => {
    res.json({ items: scanMediaLibrary() });
  });

  app.get("/api/media/file", (req, res) => {
    try {
      const rel = String(req.query.path ?? "");
      const full = safeResolve(REPO_ROOT, rel);
      if (!fs.existsSync(full)) return res.status(404).send("Not found");
      res.sendFile(full);
    } catch {
      res.status(403).send("Forbidden");
    }
  });

  app.delete("/api/media/file", (req, res) => {
    try {
      const rel = String(req.query.path ?? "");
      const full = safeResolve(REPO_ROOT, rel);
      if (!fs.existsSync(full)) return res.status(404).json({ error: "Not found" });
      fs.unlinkSync(full);
      res.json({ ok: true });
    } catch (e) {
      res.status(403).json({ error: e instanceof Error ? e.message : "Forbidden" });
    }
  });

  // Keep unknown API paths JSON-shaped instead of falling through to the SPA HTML.
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
  });

  app.use("/api", (error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = error instanceof Error ? error.message : String(error);
    res.status(500).json({ error: message });
  });

  // Serve built frontend in production
  const distDir = path.join(REPO_ROOT, "studio", "dist");
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const PORT = Number(process.env.STUDIO_PORT || 3099);
  const recoveredJobs = recoverInterruptedJobs();
  const recoveredEpisodes = recoverInterruptedEpisodeStages();
  const recoveredWorkflowStages = recoverInterruptedWorkflowStages();
  if (recoveredJobs || recoveredEpisodes || recoveredWorkflowStages) {
    console.log(`Recovered ${recoveredJobs} interrupted job(s), ${recoveredEpisodes} episode(s), and ${recoveredWorkflowStages} workflow stage(s).`);
  }
  const app = createApp();
  app.listen(PORT, "127.0.0.1", () => {
    console.log(`MindoMation Local Studio listening at http://127.0.0.1:${PORT}`);
  });
}
