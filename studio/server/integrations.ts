import { execFile, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { EPISODES_DIR, REMOTION_DIR, REPO_ROOT, loadState, safeResolve, saveState } from "./store.ts";
import { jobManager } from "./jobs.ts";
import { getEpisodeMeta, updateEpisodeMeta, type PipelineStageId } from "./episodes.ts";

const execFileAsync = promisify(execFile);
let cachedKokoroPython: string | null | undefined;

function openCodeStageTimeoutMs(stage: PipelineStageId): number {
  try {
    const config = JSON.parse(fs.readFileSync(safeResolve(REPO_ROOT, "config/pipeline.json"), "utf-8")) as {
      execution?: { stageTimeoutSeconds?: Record<string, number> };
    };
    const seconds = config.execution?.stageTimeoutSeconds?.[stage] ?? config.execution?.stageTimeoutSeconds?.default ?? 600;
    return Math.max(60, Math.min(3600, seconds)) * 1000;
  } catch {
    return stage === "remotion_implementation" ? 30 * 60 * 1000 : 10 * 60 * 1000;
  }
}

function executablePathOnPath(name: string): string | undefined {
  const pathEntries = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean);
  const candidates = process.platform === "win32" && !path.extname(name)
    ? [".exe", ".cmd", ".bat"].map((extension) => `${name}${extension}`)
    : [name];
  for (const entry of pathEntries) for (const candidate of candidates) {
    try {
      const fullPath = path.join(entry, candidate);
      fs.accessSync(fullPath, process.platform === "win32" ? fs.constants.F_OK : fs.constants.X_OK);
      return fullPath;
    } catch {
      // Continue searching PATH.
    }
  }
  return undefined;
}

function executableOnPath(name: string): boolean {
  return !!executablePathOnPath(name);
}

function findLocalKokoroPython(): string | undefined {
  if (cachedKokoroPython !== undefined) return cachedKokoroPython ?? undefined;
  const candidates = [
    process.env.SHORTS_KOKORO_PYTHON,
    path.join(os.homedir(), ".pyenv", "versions", "tts-env", "bin", "python"),
    executablePathOnPath("python3"),
    executablePathOnPath("python"),
  ].filter((value): value is string => !!value);
  for (const candidate of candidates) {
    const interpreter = path.isAbsolute(candidate) ? candidate : executablePathOnPath(candidate);
    if (!interpreter || !fs.existsSync(interpreter)) continue;
    try {
      execFileSync(interpreter, ["-c", "import kokoro, faster_whisper, numpy, soundfile"], { stdio: "ignore", timeout: 15000 });
      cachedKokoroPython = interpreter;
      return interpreter;
    } catch {
      // This interpreter lacks the offline TTS stack; inspect the next candidate.
    }
  }
  cachedKokoroPython = null;
  return undefined;
}

function buildKokoroVoiceSource(slug: string, text: string, runtime: number, outputPath: string) {
  const beatsPath = safeResolve(EPISODES_DIR, slug, "beats.json");
  let entries: Array<Record<string, unknown>> = [];
  if (fs.existsSync(beatsPath)) {
    try {
      const contract = JSON.parse(fs.readFileSync(beatsPath, "utf-8")) as { vo?: unknown[]; lines?: unknown[] };
      const raw = Array.isArray(contract.vo) ? contract.vo : Array.isArray(contract.lines) ? contract.lines : [];
      entries = raw.filter((item): item is Record<string, unknown> => !!item && typeof item === "object");
    } catch {
      entries = [];
    }
  }
  if (entries.length === 0) entries = [{ text, start: 0, end: runtime }];
  const sourceLines = entries.map((entry, index) => {
    const lineText = String(entry.tts ?? entry.text ?? "").replace(/\s+/g, " ").trim();
    if (!lineText) throw new Error(`TTS input beat ${index + 1} has no narration text`);
    const start = Number.isFinite(Number(entry.start)) ? Number(entry.start) : 0;
    const end = Number.isFinite(Number(entry.end)) && Number(entry.end) > start
      ? Number(entry.end)
      : Math.min(runtime, start + Math.max(1, lineText.split(/\s+/).length / 2.6));
    const escaped = lineText.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    return `  { text: '${escaped}', start: ${start}, end: ${end} },`;
  });
  const moduleText = [
    "// Generated from beats.json for local Kokoro TTS input.",
    "export const VO = [",
    ...sourceLines,
    "];",
    "",
  ].join("\n");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const temporaryPath = `${outputPath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(temporaryPath, moduleText, "utf-8");
  fs.renameSync(temporaryPath, outputPath);
}

function persistNarrationAsset(slug: string, sourcePath: string): string {
  const audioHash = crypto.createHash("sha256").update(fs.readFileSync(sourcePath)).digest("hex");
  const extension = path.extname(sourcePath).toLowerCase() || ".wav";
  const fileName = `narration-${audioHash.slice(0, 16)}${extension}`;
  const target = safeResolve(REPO_ROOT, "media", "projects", slug, fileName);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (!fs.existsSync(target)) {
    const temporaryPath = `${target}.${process.pid}.${crypto.randomUUID()}.tmp`;
    fs.copyFileSync(sourcePath, temporaryPath);
    fs.renameSync(temporaryPath, target);
  }
  return path.relative(REPO_ROOT, target);
}

function findNarrationAudio(slug: string): string | undefined {
  const episodeDir = safeResolve(EPISODES_DIR, slug);
  const candidates: string[] = [];
  if (fs.existsSync(episodeDir)) {
    for (const name of fs.readdirSync(episodeDir)) {
      const candidate = path.join(episodeDir, name);
      if (fs.statSync(candidate).isFile() && /narration.*\.(?:mp3|wav)$/i.test(name)) candidates.push(candidate);
    }
    const ttsDir = path.join(episodeDir, "tts");
    if (fs.existsSync(ttsDir)) {
      for (const entry of fs.readdirSync(ttsDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        for (const name of ["narration.wav", "narration.mp3"]) {
          const candidate = path.join(ttsDir, entry.name, name);
          if (fs.existsSync(candidate) && fs.statSync(candidate).size > 0) candidates.push(candidate);
        }
      }
    }
  }
  const mediaDir = safeResolve(REPO_ROOT, "media", "projects", slug);
  if (fs.existsSync(mediaDir)) {
    for (const name of fs.readdirSync(mediaDir)) {
      const candidate = path.join(mediaDir, name);
      if (fs.statSync(candidate).isFile() && /^narration-.*\.(?:mp3|wav)$/i.test(name)) candidates.push(candidate);
    }
  }
  return candidates.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}

async function muxNarrationVideo(videoPath: string, audioPath: string, outputPath: string) {
  const videoDuration = await probeAudioDuration(videoPath);
  const audioDuration = await probeAudioDuration(audioPath);
  if (!videoDuration || !audioDuration) throw new Error("FFprobe could not measure rendered video and narration durations.");
  const difference = Math.abs(videoDuration - audioDuration);
  if (difference > 0.75) {
    throw new Error(`Narration/video duration mismatch: video ${videoDuration.toFixed(2)}s vs voice ${audioDuration.toFixed(2)}s (difference ${difference.toFixed(2)}s). Align the Remotion composition to measured narration before rendering.`);
  }
  await execFileAsync("ffmpeg", [
    "-hide_banner", "-y", "-v", "error",
    "-i", videoPath, "-i", audioPath,
    "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
    "-shortest", "-movflags", "+faststart", outputPath,
  ], { cwd: REPO_ROOT, timeout: 10 * 60 * 1000, maxBuffer: 2 * 1024 * 1024 });
  const probe = await execFileAsync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", outputPath], { timeout: 30000, maxBuffer: 1024 * 1024 });
  const streams = (JSON.parse(probe.stdout) as { streams?: Array<{ codec_type?: string }> }).streams ?? [];
  if (!streams.some((stream) => stream.codec_type === "video") || !streams.some((stream) => stream.codec_type === "audio")) {
    throw new Error("FFmpeg mux step did not produce both video and audio streams.");
  }
}

async function hasAudioStream(videoPath: string): Promise<boolean> {
  try {
    const probe = await execFileAsync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", videoPath], { timeout: 30000, maxBuffer: 1024 * 1024 });
    const streams = (JSON.parse(probe.stdout) as { streams?: Array<{ codec_type?: string }> }).streams ?? [];
    return streams.some((stream) => stream.codec_type === "audio");
  } catch (error) {
    throw new Error(`FFprobe could not inspect the rendered video streams: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function getToolAvailability() {
  return {
    opencode: executableOnPath("opencode"),
    edgeTts: executableOnPath("edge-tts"),
    ffmpeg: executableOnPath("ffmpeg"),
    ffprobe: executableOnPath("ffprobe"),
    node: executableOnPath("node"),
    python: executableOnPath("python3") || executableOnPath("python"),
    localKokoro: !!findLocalKokoroPython(),
    remotion: fs.existsSync(path.join(REMOTION_DIR, "node_modules", ".bin", process.platform === "win32" ? "remotion.cmd" : "remotion")),
  };
}

export async function listOpenCodeModels(): Promise<{ models: string[]; error?: string }> {
  try {
    const { stdout } = await execFileAsync("opencode", ["models"], {
      cwd: REPO_ROOT,
      timeout: 10000,
    });
    const models = stdout
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    return { models };
  } catch (err) {
    return { models: [], error: err instanceof Error ? err.message : String(err) };
  }
}

export async function listTtsVoices(): Promise<{
  voices: Array<{ Name: string; ShortName: string; Gender: string; Locale: string }>;
  error?: string;
}> {
  try {
    const { stdout } = await execFileAsync("edge-tts", ["--list-voices"], {
      timeout: 15000,
    });
    const lines = stdout.split(/\r?\n/);
    const voices: Array<{ Name: string; ShortName: string; Gender: string; Locale: string }> = [];
    for (const line of lines) {
      // Format: Name: en-US-AndrewMultilingualNeural | Gender: Male | ...
      // or table format: en-US-AndrewMultilingualNeural  Male
      const m = line.match(/^([a-z]{2,3}-[A-Z]{2,4}-\S+)\s+(Male|Female)/);
      if (m) {
        const shortName = m[1];
        const gender = m[2];
        const locale = shortName.split("-").slice(0, 2).join("-");
        voices.push({ Name: shortName, ShortName: shortName, Gender: gender, Locale: locale });
      }
    }
    return { voices };
  } catch (err) {
    return { voices: [], error: err instanceof Error ? err.message : String(err) };
  }
}

export async function probeAudioDuration(filePath: string): Promise<number | undefined> {
  try {
    const { stdout } = await execFileAsync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=nw=1:nk=1",
      filePath,
    ]);
    const val = parseFloat(stdout.trim());
    return Number.isFinite(val) ? val : undefined;
  } catch {
    return undefined;
  }
}

export function listRemotionCompositions(): Array<{ id: string; file?: string; transparent?: boolean }> {
  const manifestPath = path.join(REMOTION_DIR, "src", "shots.manifest.json");
  if (!fs.existsSync(manifestPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
    if (Array.isArray(raw)) {
      return raw.map((item) => ({ id: item.id ?? String(item), file: item.file, transparent: !!item.transparent }));
    }
    if (raw && typeof raw === "object" && Array.isArray(raw.shots)) {
      return raw.shots.map((item: { id?: string; file?: string; transparent?: boolean }) => ({
        id: item.id ?? "unknown",
        file: item.file,
        transparent: !!item.transparent,
      }));
    }
    return [];
  } catch {
    return [];
  }
}

export function extractNarrationText(script: string): string {
  const lines = script.split(/\r?\n/);
  const sectionStart = lines.findIndex((line) => {
    const heading = line.match(/^#{1,6}\s+(.+)$/)?.[1]?.trim() ?? "";
    return /^(?:final\s+)?voiceover\b/i.test(heading) || /^(?:spoken\s+)?narration\b/i.test(heading);
  });
  if (sectionStart < 0) {
    if (!/^\s*#{1,6}\s/m.test(script) && !script.includes("|")) return script.trim();
    throw new Error("No Voiceover or Narration section found in script.md");
  }

  const sectionLines: string[] = [];
  for (const line of lines.slice(sectionStart + 1)) {
    if (/^\s*#{1,6}\s+/.test(line)) break;
    sectionLines.push(line);
  }

  const spokenLines = sectionLines.flatMap((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("|") || /^[-|\s]+$/.test(trimmed) || trimmed.startsWith(">")) return [];

    const timedLine = trimmed.match(/^\d+(?:\.\d+)?(?:_\d+(?:\.\d+)?)?\s*[—–-]\s*["“](.+?)["”]\s*$/);
    let spoken = timedLine?.[1] ?? trimmed;
    spoken = spoken
      .replace(/^[-*+]\s*/, "")
      .replace(/^\d+[.)]\s*/, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^["“](.*)["”]$/, "$1")
      .trim();
    return spoken ? [spoken] : [];
  });

  const narration = spokenLines.join(" ").replace(/\s+/g, " ").trim();
  if (!narration) throw new Error("The Voiceover or Narration section is empty");
  return narration;
}

export function runOpenCodeStage(params: {
  slug: string;
  stage: PipelineStageId;
  agent: string;
  prompt: string;
  model?: string;
}) {
  const state = loadState();
  const model = params.model || state.settings.selectedModel;
  const job = jobManager.createJob({
    episodeSlug: params.slug,
    stage: params.stage,
    category: params.stage === "research" ? "research" : params.stage === "script_writing" ? "script" : "opencode",
    title: `${params.slug}: ${params.stage} (${params.agent})`,
    model,
  });

  const meta = getEpisodeMeta(params.slug);
  if (meta) {
    meta.stages[params.stage] = "running";
    updateEpisodeMeta(params.slug, { stages: meta.stages });
  }

  const args = ["run", "--agent", params.agent, "--model", model, "--format", "json", "--auto", params.prompt];

  jobManager
    .runCommand({
      jobId: job.id,
      bin: "opencode",
      args,
      cwd: REPO_ROOT,
      timeoutMs: openCodeStageTimeoutMs(params.stage),
      abortOnRepeatedLog: {
        pattern: "Generation failed, try later",
        occurrences: 2,
        errorMessage: "Transient provider failure repeated: Generation failed, try later",
      },
    })
    .then(({ code }) => {
      const m = getEpisodeMeta(params.slug);
      if (m) {
        m.stages[params.stage] = code === 0 ? "completed" : "failed";
        updateEpisodeMeta(params.slug, { stages: m.stages });
      }
    });

  return job;
}

export function runTtsGeneration(params: {
  slug: string;
  text: string;
  voice?: string;
  rate?: string;
  pitch?: string;
  engine?: "auto" | "kokoro" | "edge-tts";
  speed?: number;
}) {
  const text = extractNarrationText(params.text);
  const state = loadState();
  const epDir = safeResolve(EPISODES_DIR, params.slug);
  const meta = getEpisodeMeta(params.slug);
  if (!meta) throw new Error(`Episode '${params.slug}' not found`);
  const engine = params.engine ?? state.settings.ttsEngine ?? "auto";
  const kokoroPython = engine === "edge-tts" ? undefined : findLocalKokoroPython();

  if (engine === "kokoro" && !kokoroPython) {
    throw new Error("Local Kokoro TTS is selected but its Python environment is unavailable. Run `python3 pipeline.py doctor` or set SHORTS_KOKORO_PYTHON.");
  }

  if (kokoroPython) {
    const voice = params.voice || state.settings.kokoroVoice || "af_heart";
    const speed = params.speed ?? state.settings.kokoroSpeed ?? 1;
    const beatsPath = safeResolve(EPISODES_DIR, params.slug, "beats.json");
    const beatsHash = fs.existsSync(beatsPath) ? crypto.createHash("sha256").update(fs.readFileSync(beatsPath)).digest("hex") : "no-beats-contract";
    const cacheKey = crypto.createHash("sha256").update(JSON.stringify({ text, voice, speed, targetRuntime: meta.targetRuntime, beatsHash, tool: "kokoro-82m-v1" })).digest("hex").slice(0, 16);
    const ttsDir = path.join(epDir, "tts", cacheKey);
    const voSourcePath = path.join(ttsDir, "vo.source.ts");
    const voOutputPath = path.join(ttsDir, "vo.gen.ts");
    const alignmentPath = path.join(ttsDir, "narration-alignment.json");
    const audioPath = path.join(ttsDir, "narration.wav");
    const metadataPath = path.join(ttsDir, "tts-metadata.json");
    buildKokoroVoiceSource(params.slug, text, meta.targetRuntime, voSourcePath);

    const job = jobManager.createJob({
      episodeSlug: params.slug,
      stage: "tts_generation",
      category: "tts",
      title: `${params.slug}: local Kokoro TTS (${voice})`,
    });
    meta.stages.tts_generation = "running";
    meta.stages.video_rendering = "pending";
    updateEpisodeMeta(params.slug, { stages: meta.stages });

    const outputs = [audioPath, voOutputPath, alignmentPath, metadataPath].map((file) => path.relative(REPO_ROOT, file));
    if (outputs.every((file) => fs.existsSync(safeResolve(REPO_ROOT, file)) && fs.statSync(safeResolve(REPO_ROOT, file)).size > 0)) {
      jobManager.appendLog(job.id, `[tts] Reusing local narration cache ${cacheKey}; no synthesis call was made.`);
      const mediaAsset = persistNarrationAsset(params.slug, audioPath);
      void probeAudioDuration(audioPath).then((duration) => {
        if (!duration) jobManager.finishJob(job.id, "failed", "Cached local narration has no measurable duration.");
        else {
          jobManager.appendLog(job.id, `[ffprobe] Cached narration duration: ${duration.toFixed(2)}s`);
          jobManager.finishJob(job.id, "completed", undefined, [...outputs, mediaAsset]);
        }
      });
      return job;
    }

    const args = [
      "tools/gen_voice_mindo.py",
      "--vo", path.relative(REPO_ROOT, voSourcePath),
      "--out", path.relative(REPO_ROOT, ttsDir),
      "--emit-ts", path.relative(REPO_ROOT, voOutputPath),
      "--emit-alignment", path.relative(REPO_ROOT, alignmentPath),
      "--voice", voice,
      "--speed", String(speed),
    ];
    jobManager.appendLog(job.id, `[tts] Using local Kokoro-82M with faster-whisper word alignment; synthesis does not call a paid API.`);
    jobManager.runCommand({
      jobId: job.id,
      bin: kokoroPython,
      args,
      cwd: REPO_ROOT,
      timeoutMs: 20 * 60 * 1000,
      includeAuth: false,
      onSuccess: async () => {
        for (const required of [audioPath, voOutputPath, alignmentPath, metadataPath]) {
          if (!fs.existsSync(required) || fs.statSync(required).size === 0) throw new Error(`Kokoro TTS exited successfully but output is missing: ${path.relative(REPO_ROOT, required)}`);
        }
        const duration = await probeAudioDuration(audioPath);
        if (!duration) throw new Error("FFprobe could not measure local narration duration.");
        const mediaAsset = persistNarrationAsset(params.slug, audioPath);
        const alignment = JSON.parse(fs.readFileSync(alignmentPath, "utf-8")) as Record<string, unknown>;
        alignment.audio_asset = mediaAsset;
        const temporaryAlignment = `${alignmentPath}.${process.pid}.${crypto.randomUUID()}.tmp`;
        fs.writeFileSync(temporaryAlignment, JSON.stringify(alignment, null, 2), "utf-8");
        fs.renameSync(temporaryAlignment, alignmentPath);
        jobManager.appendLog(job.id, `[ffprobe] Local narration duration: ${duration.toFixed(2)}s`);
        return [...outputs, mediaAsset];
      },
    }).then(({ code }) => {
      const current = getEpisodeMeta(params.slug);
      if (current) updateEpisodeMeta(params.slug, { stages: { ...current.stages, tts_generation: code === 0 ? "completed" : "failed" } });
    });
    return job;
  }

  const voice = params.voice || state.settings.ttsVoice;
  const rate = params.rate || state.settings.ttsRate;
  const pitch = params.pitch || state.settings.ttsPitch;
  const cacheKey = crypto.createHash("sha256").update(JSON.stringify({ text, voice, rate, pitch, engine: "edge-tts-v1" })).digest("hex").slice(0, 16);
  const ttsDir = path.join(epDir, "tts", `edge-${cacheKey}`);
  const outMp3 = path.join(ttsDir, "narration.mp3");
  const metadataPath = path.join(ttsDir, "tts-metadata.json");
  const alignmentPath = path.join(ttsDir, "narration-alignment.json");
  const job = jobManager.createJob({ episodeSlug: params.slug, stage: "tts_generation", category: "tts", title: `${params.slug}: network-backed Edge TTS (${voice})` });

  meta.stages.tts_generation = "running";
  meta.stages.video_rendering = "pending";
  updateEpisodeMeta(params.slug, { stages: meta.stages });
  if (engine === "auto") jobManager.appendLog(job.id, "[tts] Local Kokoro runtime was not found; using the configured network-backed Edge TTS service.");

  const edgeOutputs = [outMp3, metadataPath, alignmentPath].map((file) => path.relative(REPO_ROOT, file));
  if (edgeOutputs.every((file) => fs.existsSync(safeResolve(REPO_ROOT, file)) && fs.statSync(safeResolve(REPO_ROOT, file)).size > 0)) {
    const mediaAsset = persistNarrationAsset(params.slug, outMp3);
    jobManager.appendLog(job.id, `[tts] Reusing network-backed Edge TTS cache ${cacheKey}; no synthesis request was made.`);
    void probeAudioDuration(outMp3).then((duration) => {
      if (!duration) jobManager.finishJob(job.id, "failed", "Cached Edge narration has no measurable duration.");
      else jobManager.finishJob(job.id, "completed", undefined, [...edgeOutputs, mediaAsset]);
    });
    return job;
  }

  jobManager
    .runCommand({
      jobId: job.id,
      bin: "edge-tts",
      args: ["--voice", voice, `--rate=${rate}`, `--pitch=${pitch}`, "--text", text, "--write-media", outMp3],
      cwd: REPO_ROOT,
      timeoutMs: 2 * 60 * 1000,
      includeAuth: false,
      onSuccess: async () => {
        const dur = await probeAudioDuration(outMp3);
        if (!dur || fs.statSync(outMp3).size === 0) throw new Error("Edge TTS returned an empty or unmeasurable audio file.");
        const mediaAsset = persistNarrationAsset(params.slug, outMp3);
        const metadata = {
          schema_version: 1,
          engine: "edge-tts",
          voice,
          rate,
          pitch,
          network_backed: true,
          duration_seconds: dur,
          audio_asset: mediaAsset,
          alignment: "NEEDS_REVIEW: word-level timestamps were not produced by this engine path",
        };
        const alignment = {
          schema_version: 1,
          engine: "edge-tts",
          duration_seconds: dur,
          audio_asset: mediaAsset,
          status: "NEEDS_REVIEW",
          reason: "No local ASR alignment was run for this network-backed Edge TTS fallback.",
          lines: [],
        };
        fs.mkdirSync(ttsDir, { recursive: true });
        for (const [file, contents] of [[metadataPath, metadata], [alignmentPath, alignment]] as const) {
          const temporaryPath = `${file}.${process.pid}.${crypto.randomUUID()}.tmp`;
          fs.writeFileSync(temporaryPath, JSON.stringify(contents, null, 2), "utf-8");
          fs.renameSync(temporaryPath, file);
        }
        jobManager.appendLog(job.id, `[ffprobe] Measured duration: ${dur.toFixed(2)}s`);
        return [...edgeOutputs, mediaAsset];
      },
    })
    .then(({ code }) => {
      const m = getEpisodeMeta(params.slug);
      if (m) {
        m.stages.tts_generation = code === 0 ? "completed" : "failed";
        updateEpisodeMeta(params.slug, { stages: m.stages });
      }
    });

  return job;
}

export function runRemotionRender(params: {
  slug?: string;
  compositionId: string;
  scale?: number;
}) {
  const scale = params.scale ?? 1;
  const outputName = `${params.compositionId}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`.replace(/[^A-Za-z0-9_-]/g, "-");
  const job = jobManager.createJob({
    episodeSlug: params.slug,
    stage: "video_rendering",
    category: "remotion",
    title: `Render ${params.compositionId}`,
  });

  if (params.slug) {
    const meta = getEpisodeMeta(params.slug);
    if (meta) {
      meta.stages.video_rendering = "running";
      updateEpisodeMeta(params.slug, { stages: meta.stages });
    }
  }

  const outDir = path.join(REMOTION_DIR, "out");
  const expectedOutput = path.join(outDir, `${outputName}.mp4`);

  jobManager
    .runCommand({
      jobId: job.id,
      bin: "node",
      args: ["scripts/render-all.mjs", params.compositionId, `--scale=${scale}`, `--output-name=${outputName}`],
      cwd: REMOTION_DIR,
      timeoutMs: 15 * 60 * 1000,
      onSuccess: async () => {
        const renderedFile = ["mp4", "mov"].map((ext) => path.join(outDir, `${outputName}.${ext}`)).find((file) => fs.existsSync(file));
        if (!renderedFile) throw new Error(`Render finished but output file not found: ${expectedOutput}`);
        let outFile = renderedFile;
        if (params.slug && !(await hasAudioStream(renderedFile))) {
          const narrationPath = findNarrationAudio(params.slug);
          if (!narrationPath) throw new Error(`Render has no audio stream and no generated narration was found for '${params.slug}'.`);
          if (renderedFile.endsWith(".mov")) throw new Error("Cannot mux narration into a transparent ProRes render; episode compositions must render as opaque MP4.");
          outFile = path.join(outDir, `${outputName}-voiced.mp4`);
          await muxNarrationVideo(renderedFile, narrationPath, outFile);
          jobManager.appendLog(job.id, `[ffmpeg] Added measured narration ${path.relative(REPO_ROOT, narrationPath)} to the silent Remotion render.`);
        }
        const dur = await probeAudioDuration(outFile);
        const state = loadState();
        state.renders.unshift({
          id: job.id,
          episodeSlug: params.slug,
          compositionId: params.compositionId,
          status: "completed",
          outputFile: path.relative(REPO_ROOT, outFile),
          durationSeconds: dur,
          settings: { scale },
          createdAt: new Date().toISOString(),
        });
        saveState(state);
        return [path.relative(REPO_ROOT, renderedFile), ...(outFile !== renderedFile ? [path.relative(REPO_ROOT, outFile)] : [])];
      },
    })
    .then(({ code }) => {
      if (code !== 0) {
        const state = loadState();
        state.renders.unshift({
          id: job.id,
          episodeSlug: params.slug,
          compositionId: params.compositionId,
          status: "failed",
          outputFile: path.relative(REPO_ROOT, expectedOutput),
          settings: { scale },
          createdAt: new Date().toISOString(),
          error: "Remotion render exited with non-zero code",
        });
        saveState(state);
      }
      if (params.slug) {
        const m = getEpisodeMeta(params.slug);
        if (m) {
          m.stages.video_rendering = code === 0 ? "completed" : "failed";
          updateEpisodeMeta(params.slug, { stages: m.stages });
        }
      }
    });

  return job;
}

export function runTechnicalQa(params: { slug: string; targetRuntime?: number }) {
  const meta = getEpisodeMeta(params.slug);
  if (!meta) throw new Error(`Episode '${params.slug}' not found`);
  const render = loadState().renders.find((item) => item.episodeSlug === params.slug && item.status === "completed");
  if (!render) throw new Error(`No completed render is recorded for '${params.slug}'`);
  const videoPath = safeResolve(REPO_ROOT, render.outputFile);
  if (!fs.existsSync(videoPath) || fs.statSync(videoPath).size === 0) {
    throw new Error(`Rendered video is missing or empty: ${render.outputFile}`);
  }

  const job = jobManager.createJob({
    episodeSlug: params.slug,
    stage: "technical_qa",
    category: "qa",
    title: `${params.slug}: deterministic technical QA`,
  });
  jobManager.runCommand({
    jobId: job.id,
    bin: "python3",
    args: [
      "tools/studio_qa.py",
      "--slug", params.slug,
      "--video", videoPath,
      "--target-runtime", String(params.targetRuntime ?? meta.targetRuntime),
    ],
    cwd: REPO_ROOT,
    timeoutMs: 10 * 60 * 1000,
    onSuccess: () => {
      const reportPath = safeResolve(EPISODES_DIR, params.slug, "qa-report.json");
      const markdownPath = safeResolve(EPISODES_DIR, params.slug, "qa-report.md");
      if (!fs.existsSync(reportPath) || !fs.existsSync(markdownPath)) {
        throw new Error("Technical QA exited successfully without creating qa-report.json and qa-report.md");
      }
      const report = JSON.parse(fs.readFileSync(reportPath, "utf-8")) as { evidence_files?: string[] };
      return [path.relative(REPO_ROOT, reportPath), path.relative(REPO_ROOT, markdownPath), ...(report.evidence_files ?? [])];
    },
  });
  return job;
}

export interface MediaItem {
  name: string;
  relativePath: string;
  type: "audio" | "video" | "image" | "caption" | "other";
  sizeBytes: number;
  createdAt: string;
  episodeSlug?: string;
}

export function scanMediaLibrary(): MediaItem[] {
  const items: MediaItem[] = [];
  const classify = (name: string): MediaItem["type"] => {
    const ext = path.extname(name).toLowerCase();
    if ([".wav", ".mp3", ".aac", ".m4a"].includes(ext)) return "audio";
    if ([".mp4", ".mov", ".webm"].includes(ext)) return "video";
    if ([".png", ".jpg", ".jpeg", ".webp", ".svg"].includes(ext)) return "image";
    if ([".srt", ".vtt", ".ass"].includes(ext)) return "caption";
    return "other";
  };

  if (fs.existsSync(EPISODES_DIR)) {
    for (const ep of fs.readdirSync(EPISODES_DIR, { withFileTypes: true })) {
      if (!ep.isDirectory()) continue;
      const epDir = path.join(EPISODES_DIR, ep.name);
      for (const f of fs.readdirSync(epDir, { withFileTypes: true })) {
        if (!f.isFile()) continue;
        const full = path.join(epDir, f.name);
        const st = fs.statSync(full);
        items.push({
          name: f.name,
          relativePath: path.relative(REPO_ROOT, full),
          type: classify(f.name),
          sizeBytes: st.size,
          createdAt: st.mtime.toISOString(),
          episodeSlug: ep.name,
        });
      }
    }
  }

  const outDir = path.join(REMOTION_DIR, "out");
  if (fs.existsSync(outDir)) {
    for (const f of fs.readdirSync(outDir, { withFileTypes: true })) {
      if (!f.isFile() || f.name.startsWith(".")) continue;
      const full = path.join(outDir, f.name);
      const st = fs.statSync(full);
      items.push({
        name: f.name,
        relativePath: path.relative(REPO_ROOT, full),
        type: classify(f.name),
        sizeBytes: st.size,
        createdAt: st.mtime.toISOString(),
      });
    }
  }

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
