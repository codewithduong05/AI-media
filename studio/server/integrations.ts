import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { EPISODES_DIR, REMOTION_DIR, REPO_ROOT, loadState, safeResolve, saveState } from "./store.ts";
import { jobManager } from "./jobs.ts";
import { getEpisodeMeta, updateEpisodeMeta, type PipelineStageId } from "./episodes.ts";

const execFileAsync = promisify(execFile);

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
  });

  const meta = getEpisodeMeta(params.slug);
  if (meta) {
    meta.stages[params.stage] = "running";
    updateEpisodeMeta(params.slug, { stages: meta.stages });
  }

  const args = ["run", "--agent", params.agent, "--model", model, "--auto", params.prompt];

  jobManager
    .runCommand({
      jobId: job.id,
      bin: "opencode",
      args,
      cwd: REPO_ROOT,
      timeoutMs: params.stage === "remotion_implementation" ? 60 * 60 * 1000 : 10 * 60 * 1000,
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
}) {
  const text = extractNarrationText(params.text);
  const state = loadState();
  const voice = params.voice || state.settings.ttsVoice;
  const rate = params.rate || state.settings.ttsRate;
  const pitch = params.pitch || state.settings.ttsPitch;

  const epDir = safeResolve(EPISODES_DIR, params.slug);
  const outMp3 = path.join(epDir, `${params.slug}-narration.mp3`);
  const job = jobManager.createJob({
    episodeSlug: params.slug,
    stage: "tts_generation",
    category: "tts",
    title: `${params.slug}: TTS (${voice})`,
  });

  const meta = getEpisodeMeta(params.slug);
  if (meta) {
    meta.stages.tts_generation = "running";
    meta.stages.video_rendering = "pending";
    updateEpisodeMeta(params.slug, { stages: meta.stages });
  }

  jobManager
    .runCommand({
      jobId: job.id,
      bin: "edge-tts",
      args: ["--voice", voice, `--rate=${rate}`, `--pitch=${pitch}`, "--text", text, "--write-media", outMp3],
      cwd: REPO_ROOT,
      timeoutMs: 2 * 60 * 1000,
      onSuccess: async () => {
        const dur = await probeAudioDuration(outMp3);
        if (dur) jobManager.appendLog(job.id, `[ffprobe] Measured duration: ${dur.toFixed(2)}s`);
        return [path.relative(REPO_ROOT, outMp3)];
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
        const outFile = ["mp4", "mov"].map((ext) => path.join(outDir, `${outputName}.${ext}`)).find((file) => fs.existsSync(file));
        if (!outFile) throw new Error(`Render finished but output file not found: ${expectedOutput}`);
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
        return [path.relative(REPO_ROOT, outFile)];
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
