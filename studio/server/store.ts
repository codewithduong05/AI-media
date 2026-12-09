import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
export const EPISODES_DIR = path.join(REPO_ROOT, "episodes");
export const REMOTION_DIR = path.join(REPO_ROOT, "remotion");
export const DATA_DIR = path.join(REPO_ROOT, "studio", "data");
export const DB_PATH = path.join(DATA_DIR, "studio.json");

export type JobCategory = "opencode" | "research" | "script" | "tts" | "remotion" | "qa" | "pipeline";
export type JobStatus = "pending" | "running" | "waiting_approval" | "completed" | "failed" | "cancelled";

export interface TokenUsage {
  input: number;
  output: number;
  reasoning: number;
  cacheRead: number;
  cacheWrite: number;
  total: number;
  costUsd: number;
  events: number;
  contextTokens: number;
  updatedAt: string;
}

export interface JobRecord {
  id: string;
  episodeSlug?: string;
  stage?: string;
  category: JobCategory;
  title: string;
  status: JobStatus;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  logs: string[];
  error?: string;
  outputFiles?: string[];
  pid?: number;
  model?: string;
  tokenUsage?: TokenUsage;
}

export interface RenderRecord {
  id: string;
  episodeSlug?: string;
  compositionId: string;
  status: "completed" | "failed";
  outputFile: string;
  durationSeconds?: number;
  settings: { scale?: number };
  createdAt: string;
  error?: string;
}

export interface StudioSettings {
  selectedModel: string;
  localModel: string;
  localContextWindowTokens: number;
  strongContextWindowTokens: number;
  ttsEngine: "auto" | "kokoro" | "edge-tts";
  kokoroVoice: string;
  kokoroSpeed: number;
  ttsVoice: string;
  ttsRate: string;
  ttsPitch: string;
  defaultRuntime: number;
  defaultLanguage: string;
}

export interface StudioState {
  settings: StudioSettings;
  jobs: JobRecord[];
  renders: RenderRecord[];
  usageTotalsByModel: Record<string, TokenUsage>;
  dailyTokenUsage: Record<string, Record<string, TokenUsage>>;
}

const DEFAULT_STATE: StudioState = {
  settings: {
    selectedModel: "302ai/gemini-2.5-flash",
    localModel: "ollama/qwen3.5:9b-q4_K_M",
    localContextWindowTokens: 32768,
    strongContextWindowTokens: 32768,
    ttsEngine: "auto",
    kokoroVoice: "af_heart",
    kokoroSpeed: 1,
    ttsVoice: "en-US-AndrewMultilingualNeural",
    ttsRate: "+0%",
    ttsPitch: "+0Hz",
    defaultRuntime: 40,
    defaultLanguage: "en-US",
  },
  jobs: [],
  renders: [],
  usageTotalsByModel: {},
  dailyTokenUsage: {},
};

export function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadState(): StudioState {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    saveState(DEFAULT_STATE);
    return structuredClone(DEFAULT_STATE);
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    const state: StudioState = {
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
      renders: Array.isArray(parsed.renders) ? parsed.renders : [],
      usageTotalsByModel: parsed.usageTotalsByModel && typeof parsed.usageTotalsByModel === "object" ? parsed.usageTotalsByModel : {},
      dailyTokenUsage: parsed.dailyTokenUsage && typeof parsed.dailyTokenUsage === "object" ? parsed.dailyTokenUsage : {},
    };
    return state;
  } catch (error) {
    throw new Error(`Studio state file is unreadable at ${DB_PATH}: ${error instanceof Error ? error.message : String(error)}. Back up and repair the file before retrying.`);
  }
}

export function recoverInterruptedJobs(): number {
  const state = loadState();
  const completedAt = new Date().toISOString();
  let recovered = 0;

  for (const job of state.jobs) {
    if (job.status !== "running") continue;
    job.status = "failed";
    job.error = "Interrupted by server restart";
    job.completedAt = completedAt;
    job.durationMs = new Date(completedAt).getTime() - new Date(job.startedAt).getTime();
    delete job.pid;
    recovered += 1;
  }

  if (recovered > 0) saveState(state);
  return recovered;
}

export function saveState(state: StudioState) {
  ensureDataDir();
  const tmp = `${DB_PATH}.${process.pid}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), "utf-8");
  fs.renameSync(tmp, DB_PATH);
}

export function validateSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,63}$/.test(slug);
}

export function safeResolve(baseDir: string, ...segments: string[]): string {
  const target = path.resolve(baseDir, ...segments);
  const normalizedBase = path.resolve(baseDir);
  if (target !== normalizedBase && !target.startsWith(normalizedBase + path.sep)) {
    throw new Error("Path traversal blocked");
  }
  return target;
}

export function redactSecrets(line: string): string {
  return line
    .replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, "")
    .replace(/(sk-[a-zA-Z0-9_-]{12,})/g, "[REDACTED_KEY]")
    .replace(/(Bearer\s+[a-zA-Z0-9._-]{12,})/gi, "Bearer [REDACTED]")
    .replace(/(api[_-]?key\s*[=:]\s*['"]?)[^\s'"]+/gi, "$1[REDACTED]");
}
