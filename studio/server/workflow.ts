import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { EPISODES_DIR, REPO_ROOT, safeResolve, validateSlug, type StudioSettings } from "./store.ts";
import type { PipelineStageId } from "./episodes.ts";
import { modelForStage } from "./model-routing.ts";

export type WorkflowStageStatus = "pending" | "running" | "completed" | "failed" | "blocked" | "needs_review";

export interface WorkflowStageRecord {
  stage_id: PipelineStageId;
  status: WorkflowStageStatus;
  started_at?: string;
  completed_at?: string;
  attempts: number;
  input_hash?: string;
  output_files: string[];
  tool_used?: string;
  execution_time_ms?: number;
  error?: string;
  validation_results: Array<{ id: string; status: "PASS" | "FAIL" | "NEEDS_REVIEW"; evidence?: string }>;
  dependency_stages: PipelineStageId[];
  last_outcome?: "executed" | "cached";
}

export interface WorkflowEvent {
  stage_id: PipelineStageId;
  status: WorkflowStageStatus | "skipped";
  timestamp: string;
  message?: string;
  job_id?: string;
}

export interface WorkflowState {
  schema_version: 1;
  episode_slug: string;
  updated_at: string;
  stages: Partial<Record<PipelineStageId, WorkflowStageRecord>>;
  history: WorkflowEvent[];
}

export const STAGE_DEPENDENCIES: Partial<Record<PipelineStageId, PipelineStageId[]>> = {
  script_writing: ["research"],
  script_review: ["script_writing"],
  visual_direction: ["script_review"],
  scene_generation: ["visual_direction"],
  tts_generation: ["script_review", "scene_generation"],
  remotion_implementation: ["scene_generation", "tts_generation"],
  video_rendering: ["remotion_implementation", "tts_generation"],
  quality_assurance: ["video_rendering", "remotion_implementation"],
  seo_generation: ["quality_assurance", "script_review"],
};

const STAGE_INPUT_FILES: Partial<Record<PipelineStageId, string[]>> = {
  research: ["brief.md"],
  script_writing: ["research.md"],
  script_review: ["research.md", "script.md"],
  visual_direction: ["research.md", "script.md", "script_review.md"],
  scene_generation: ["research.md", "script.md", "storyboard.md"],
  tts_generation: ["script.md", "beats.json"],
  remotion_implementation: ["script.md", "storyboard.md", "beats.json", "narration-alignment.json"],
  video_rendering: ["beats.json", "narration-alignment.json"],
  quality_assurance: ["script.md", "storyboard.md"],
  seo_generation: ["script.md", "qa-report.md"],
};

const STAGE_CONTRACT_VERSION = "2026-12-09.1";

function getWorkflowPath(slug: string) {
  if (!validateSlug(slug)) throw new Error("Invalid episode slug");
  return safeResolve(EPISODES_DIR, slug, "workflow.json");
}

export function loadWorkflowState(slug: string): WorkflowState {
  const filePath = getWorkflowPath(slug);
  if (!fs.existsSync(filePath)) {
    return { schema_version: 1, episode_slug: slug, updated_at: new Date(0).toISOString(), stages: {}, history: [] };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Partial<WorkflowState>;
    return {
      schema_version: 1,
      episode_slug: slug,
      updated_at: typeof parsed.updated_at === "string" ? parsed.updated_at : new Date(0).toISOString(),
      stages: parsed.stages ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch (error) {
    throw new Error(`workflow.json is invalid for '${slug}': ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function saveWorkflowState(state: WorkflowState) {
  const filePath = getWorkflowPath(state.episode_slug);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  state.updated_at = new Date().toISOString();
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(state, null, 2), "utf-8");
  fs.renameSync(temporaryPath, filePath);
}

export function hashFile(filePath: string): string | undefined {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return undefined;
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function stableSettings(stage: PipelineStageId, settings: StudioSettings) {
  if (["research", "script_writing", "script_review", "visual_direction", "scene_generation", "remotion_implementation", "quality_assurance", "seo_generation"].includes(stage)) {
    return modelForStage(stage, settings);
  }
  if (stage === "tts_generation") {
    if (settings.ttsEngine === "auto") {
      return {
        engine: "auto",
        kokoro: { voice: settings.kokoroVoice, speed: settings.kokoroSpeed },
        edge: { voice: settings.ttsVoice, rate: settings.ttsRate, pitch: settings.ttsPitch },
      };
    }
    return {
      engine: settings.ttsEngine,
      voice: settings.ttsEngine === "edge-tts" ? settings.ttsVoice : settings.kokoroVoice,
      speed: settings.ttsEngine === "edge-tts" ? settings.ttsRate : settings.kokoroSpeed,
      pitch: settings.ttsEngine === "edge-tts" ? settings.ttsPitch : undefined,
    };
  }
  return {};
}

export function stageInputHash(slug: string, stage: PipelineStageId, settings: StudioSettings): string {
  const episodeDir = safeResolve(EPISODES_DIR, slug);
  const metaPath = safeResolve(episodeDir, "episode.json");
  let episodeIdentity: unknown = {};
  if (fs.existsSync(metaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8")) as Record<string, unknown>;
      episodeIdentity = {
        slug: meta.slug,
        topic: meta.topic,
        title: meta.title,
        targetRuntime: meta.targetRuntime,
        language: meta.language,
        compositionId: meta.compositionId,
      };
    } catch {
      episodeIdentity = { invalid_episode_json: true };
    }
  }

  const files: Record<string, string | null> = {};
  for (const relativePath of STAGE_INPUT_FILES[stage] ?? []) {
    files[relativePath] = hashFile(safeResolve(episodeDir, relativePath)) ?? null;
  }
  const dependencies = STAGE_DEPENDENCIES[stage] ?? [];
  const previous = loadWorkflowState(slug);
  const dependencyArtifacts: Record<string, Array<{ path: string; sha256?: string }>> = {};
  for (const dependency of dependencies) {
    dependencyArtifacts[dependency] = (previous.stages[dependency]?.output_files ?? []).map((relativePath) => ({
      path: relativePath,
      sha256: hashFile(safeResolve(REPO_ROOT, relativePath)),
    }));
  }

  if (["research", "script_writing", "script_review", "visual_direction", "scene_generation", "seo_generation"].includes(stage)) {
    const biblePath = path.resolve(EPISODES_DIR, "..", "docs", "channel-bible.md");
    files["docs/channel-bible.md"] = hashFile(biblePath) ?? null;
  }

  const payload = JSON.stringify({
    contract: STAGE_CONTRACT_VERSION,
    episode: episodeIdentity,
    files,
    dependencies,
    dependencyArtifacts,
    settings: stableSettings(stage, settings),
  });
  return crypto.createHash("sha256").update(payload).digest("hex");
}

export function outputsExist(relativePaths: string[]): boolean {
  if (relativePaths.length === 0) return false;
  return relativePaths.every((relativePath) => {
    const target = safeResolve(REPO_ROOT, relativePath);
    try {
      return fs.existsSync(target)
        && fs.statSync(target).isFile()
        && fs.statSync(target).size > 0;
    } catch {
      return false;
    }
  });
}

export function recordStageStart(slug: string, stage: PipelineStageId, inputHash: string, jobId?: string, toolUsed?: string) {
  const state = loadWorkflowState(slug);
  const previous = state.stages[stage];
  const startedAt = new Date().toISOString();
  state.stages[stage] = {
    stage_id: stage,
    status: "running",
    started_at: startedAt,
    attempts: (previous?.attempts ?? 0) + 1,
    input_hash: inputHash,
    output_files: [],
    tool_used: toolUsed,
    validation_results: [],
    dependency_stages: STAGE_DEPENDENCIES[stage] ?? [],
    last_outcome: "executed",
  };
  state.history.push({ stage_id: stage, status: "running", timestamp: startedAt, job_id: jobId });
  saveWorkflowState(state);
}

export function recordStageFinish(
  slug: string,
  stage: PipelineStageId,
  params: {
    status: WorkflowStageStatus;
    outputFiles?: string[];
    error?: string;
    validations?: WorkflowStageRecord["validation_results"];
    jobId?: string;
    inputHash?: string;
  },
) {
  const state = loadWorkflowState(slug);
  const current = state.stages[stage] ?? {
    stage_id: stage,
    status: "pending" as const,
    attempts: 0,
    output_files: [],
    validation_results: [],
    dependency_stages: STAGE_DEPENDENCIES[stage] ?? [],
  };
  const completedAt = new Date().toISOString();
  current.status = params.status;
  current.completed_at = completedAt;
  current.output_files = params.outputFiles ?? [];
  current.error = params.error;
  current.validation_results = params.validations ?? [];
  if (params.inputHash) current.input_hash = params.inputHash;
  if (current.started_at) current.execution_time_ms = Math.max(0, Date.parse(completedAt) - Date.parse(current.started_at));
  state.stages[stage] = current;
  state.history.push({
    stage_id: stage,
    status: params.status,
    timestamp: completedAt,
    message: params.error,
    job_id: params.jobId,
  });
  if (state.history.length > 1000) state.history = state.history.slice(-1000);
  saveWorkflowState(state);
}

export function recordStageRetry(slug: string, stage: PipelineStageId, message: string, jobId?: string) {
  const state = loadWorkflowState(slug);
  state.history.push({ stage_id: stage, status: "failed", timestamp: new Date().toISOString(), message, job_id: jobId });
  if (state.history.length > 1000) state.history = state.history.slice(-1000);
  saveWorkflowState(state);
}

export function recordStageSkipped(slug: string, stage: PipelineStageId, inputHash: string, outputFiles: string[]) {
  const state = loadWorkflowState(slug);
  const current = state.stages[stage];
  if (current) {
    current.status = "completed";
    current.input_hash = inputHash;
    current.output_files = outputFiles;
    current.last_outcome = "cached";
    current.error = undefined;
  } else {
    state.stages[stage] = {
      stage_id: stage,
      status: "completed",
      completed_at: new Date().toISOString(),
      attempts: 0,
      input_hash: inputHash,
      output_files: outputFiles,
      tool_used: "existing-artifact-cache",
      validation_results: [{ id: "cached_outputs_exist", status: "PASS", evidence: outputFiles.join(", ") }],
      dependency_stages: STAGE_DEPENDENCIES[stage] ?? [],
      last_outcome: "cached",
    };
  }
  state.history.push({ stage_id: stage, status: "skipped", timestamp: new Date().toISOString(), message: "Valid cached artifacts" });
  saveWorkflowState(state);
}

export function invalidateWorkflowStages(slug: string, stages: PipelineStageId[], reason: string) {
  if (stages.length === 0) return;
  const state = loadWorkflowState(slug);
  const now = new Date().toISOString();
  for (const stage of stages) {
    const record = state.stages[stage];
    if (record) {
      record.status = "pending";
      record.error = reason;
      record.validation_results = [];
      record.last_outcome = undefined;
    }
    state.history.push({ stage_id: stage, status: "pending", timestamp: now, message: reason });
  }
  if (state.history.length > 1000) state.history = state.history.slice(-1000);
  saveWorkflowState(state);
}

export function recoverInterruptedWorkflowStages(): number {
  if (!fs.existsSync(EPISODES_DIR)) return 0;
  let recovered = 0;
  for (const entry of fs.readdirSync(EPISODES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || !validateSlug(entry.name)) continue;
    const state = loadWorkflowState(entry.name);
    let changed = false;
    for (const [stageId, record] of Object.entries(state.stages) as Array<[PipelineStageId, WorkflowStageRecord]>) {
      if (!record || record.status !== "running") continue;
      record.status = "failed";
      record.completed_at = new Date().toISOString();
      record.error = "Interrupted by server restart; resume to retry this stage.";
      state.history.push({ stage_id: stageId, status: "failed", timestamp: record.completed_at, message: record.error });
      changed = true;
      recovered += 1;
    }
    if (changed) saveWorkflowState(state);
  }
  return recovered;
}
