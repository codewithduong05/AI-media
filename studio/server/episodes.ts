import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { EPISODES_DIR, safeResolve, validateSlug } from "./store.ts";
import { invalidateWorkflowStages } from "./workflow.ts";

export const PIPELINE_STAGES = [
  "topic_input",
  "research",
  "script_writing",
  "script_review",
  "visual_direction",
  "scene_generation",
  "tts_generation",
  "remotion_implementation",
  "video_rendering",
  "quality_assurance",
  "seo_generation",
  "completed",
] as const;

export type PipelineStageId = (typeof PIPELINE_STAGES)[number];
export type StageStatus = "pending" | "running" | "waiting_approval" | "completed" | "failed" | "cancelled";

export interface EpisodeMeta {
  slug: string;
  title: string;
  topic: string;
  description: string;
  targetRuntime: number;
  language: string;
  compositionId: string;
  status: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  stages: Record<PipelineStageId, StageStatus>;
  seoTitle?: string;
  seoTags?: string;
}

function defaultStages(): Record<PipelineStageId, StageStatus> {
  return {
    topic_input: "completed",
    research: "pending",
    script_writing: "pending",
    script_review: "pending",
    visual_direction: "pending",
    scene_generation: "pending",
    tts_generation: "pending",
    remotion_implementation: "pending",
    video_rendering: "pending",
    quality_assurance: "pending",
    seo_generation: "pending",
    completed: "pending",
  };
}

function writeAtomic(filePath: string, content: string) {
  const temporaryPath = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(temporaryPath, content, "utf-8");
  fs.renameSync(temporaryPath, filePath);
}

function snapshotScriptVersion(slug: string, content: string, reason: string) {
  const normalized = content.trim();
  if (!normalized) return;
  const hash = crypto.createHash("sha256").update(normalized).digest("hex");
  const dir = safeResolve(EPISODES_DIR, slug);
  const historyPath = safeResolve(dir, "script-version-history.json");
  let history: { versions: Array<{ version: number; sha256: string; path: string; reason: string; created_at: string }> } = { versions: [] };
  try {
    history = JSON.parse(fs.readFileSync(historyPath, "utf-8"));
    if (!Array.isArray(history.versions)) history.versions = [];
  } catch {
    // A malformed optional history is rebuilt from the current file without touching source text.
  }
  if (history.versions.some((version) => version.sha256 === hash)) return;
  const version = history.versions.reduce((max, item) => Math.max(max, Number(item.version) || 0), 0) + 1;
  const relativePath = `script-versions/v${version}-${hash.slice(0, 10)}.md`;
  const snapshotPath = safeResolve(dir, relativePath);
  fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
  if (!fs.existsSync(snapshotPath)) writeAtomic(snapshotPath, `${content.trimEnd()}\n`);
  history.versions.push({ version, sha256: hash, path: relativePath, reason, created_at: new Date().toISOString() });
  writeAtomic(historyPath, JSON.stringify(history, null, 2));
}

export function archiveEpisodeScriptVersion(slug: string, reason: string) {
  const script = readEpisodeFile(slug, "script.md");
  snapshotScriptVersion(slug, script, reason);
}

export function approveEpisodeScript(slug: string, approvedBy = "user", approvalPolicy = "manual") {
  const meta = getEpisodeMeta(slug);
  if (!meta) throw new Error(`Episode '${slug}' not found`);
  const script = readEpisodeFile(slug, "script.md");
  if (script.trim().split(/\s+/).filter(Boolean).length < 20) throw new Error("Cannot approve an empty or very short script.");
  snapshotScriptVersion(slug, script, `approved by ${approvedBy}`);
  const versionHash = crypto.createHash("sha256").update(script.trim()).digest("hex");
  const approval = {
    status: "approved",
    version_hash: versionHash,
    approved_at: new Date().toISOString(),
    approved_by: approvedBy,
    approval_policy: approvalPolicy,
  };
  writeAtomic(safeResolve(EPISODES_DIR, slug, "approval.json"), JSON.stringify(approval, null, 2));
  updateEpisodeMeta(slug, { stages: { ...meta.stages, script_writing: "completed", script_review: "completed" } });
  return approval;
}

function inferStagesFromFiles(dir: string): Record<PipelineStageId, StageStatus> {
  const s = defaultStages();
  if (fs.existsSync(path.join(dir, "research.md"))) s.research = "completed";
  if (fs.existsSync(path.join(dir, "script.md"))) {
    s.script_writing = "completed";
    s.script_review = "completed";
  }
  if (fs.existsSync(path.join(dir, "storyboard.md"))) s.visual_direction = "completed";
  if (fs.existsSync(path.join(dir, "beats.json"))) s.scene_generation = "completed";
  const files = fs.readdirSync(dir);
  if (files.some((f) => f.endsWith(".wav") || f.endsWith(".mp3"))) s.tts_generation = "completed";
  if (fs.existsSync(path.join(dir, "qa-report.md"))) s.quality_assurance = "completed";
  if (fs.existsSync(path.join(dir, "seo.md"))) s.seo_generation = "completed";
  return s;
}

export function listEpisodes(includeArchived = false): EpisodeMeta[] {
  if (!fs.existsSync(EPISODES_DIR)) return [];
  const entries = fs.readdirSync(EPISODES_DIR, { withFileTypes: true });
  const results: EpisodeMeta[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || !validateSlug(entry.name)) continue;
    const meta = getEpisodeMeta(entry.name);
    if (meta && (includeArchived || !meta.archived)) {
      results.push(meta);
    }
  }
  return results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function recoverInterruptedEpisodeStages(): number {
  let recoveredEpisodes = 0;
  for (const episode of listEpisodes(true)) {
    const stages = { ...episode.stages };
    let changed = false;
    for (const stage of PIPELINE_STAGES) {
      if (stages[stage] !== "running") continue;
      stages[stage] = "failed";
      changed = true;
    }
    if (changed) {
      updateEpisodeMeta(episode.slug, { stages });
      recoveredEpisodes += 1;
    }
  }
  return recoveredEpisodes;
}

export function getEpisodeMeta(slug: string): EpisodeMeta | null {
  if (!validateSlug(slug)) return null;
  const dir = safeResolve(EPISODES_DIR, slug);
  if (!fs.existsSync(dir)) return null;

  const metaPath = path.join(dir, "episode.json");
  if (fs.existsSync(metaPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(metaPath, "utf-8")) as EpisodeMeta;
      return { ...parsed, stages: { ...defaultStages(), ...(parsed.stages ?? {}) } };
    } catch {
      // fall through to inference
    }
  }

  const stat = fs.statSync(dir);
  const inferred: EpisodeMeta = {
    slug,
    title: slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    topic: slug.replace(/-/g, " "),
    description: "",
    targetRuntime: 40,
    language: "en-US",
    compositionId: slug,
    status: "in_progress",
    archived: false,
    createdAt: stat.birthtime.toISOString(),
    updatedAt: stat.mtime.toISOString(),
    stages: inferStagesFromFiles(dir),
  };
  return inferred;
}

export function createEpisode(input: {
  slug: string;
  title: string;
  topic: string;
  description?: string;
  targetRuntime?: number;
  language?: string;
}): EpisodeMeta {
  if (!validateSlug(input.slug)) {
    throw new Error("Invalid slug. Use lowercase letters, numbers, and hyphens only.");
  }
  const dir = safeResolve(EPISODES_DIR, input.slug);
  if (fs.existsSync(dir)) {
    throw new Error(`Episode '${input.slug}' already exists.`);
  }
  fs.mkdirSync(dir, { recursive: true });
  const now = new Date().toISOString();
  const meta: EpisodeMeta = {
    slug: input.slug,
    title: input.title,
    topic: input.topic,
    description: input.description ?? "",
    targetRuntime: input.targetRuntime ?? 40,
    language: input.language ?? "en-US",
    compositionId: input.slug,
    status: "draft",
    archived: false,
    createdAt: now,
    updatedAt: now,
    stages: defaultStages(),
  };
  writeAtomic(path.join(dir, "episode.json"), JSON.stringify(meta, null, 2));
  writeAtomic(path.join(dir, "brief.md"), `# Brief: ${input.title}\n\n## Topic\n${input.topic}\n\n## Audience\nInternational English-speaking viewers.\n\n## Target\n${meta.targetRuntime} seconds, vertical 9:16.\n\n## Central question\n\n## Payoff\n`);
  writeAtomic(path.join(dir, "research.md"), `# Research: ${input.title}\n\n## Topic\n${input.topic}\n\n## Confirmed Facts\n\n## Assumptions and uncertainties\n\n## Sources\n`);
  writeAtomic(path.join(dir, "script.md"), `# Script: ${input.title}\n\n## Voiceover (Final)\n\n`);
  writeAtomic(path.join(dir, "storyboard.md"), `# Storyboard: ${input.title}\n\n`);
  writeAtomic(path.join(dir, "approval.json"), JSON.stringify({ status: "pending", version_hash: null, approved_at: null, approved_by: null }, null, 2));
  writeAtomic(path.join(dir, "script-version-history.json"), JSON.stringify({ versions: [] }, null, 2));
  return meta;
}

export function updateEpisodeMeta(slug: string, patch: Partial<EpisodeMeta>): EpisodeMeta {
  const existing = getEpisodeMeta(slug);
  if (!existing) throw new Error(`Episode '${slug}' not found`);
  const updated: EpisodeMeta = {
    ...existing,
    ...patch,
    slug: existing.slug,
    updatedAt: new Date().toISOString(),
    stages: { ...existing.stages, ...(patch.stages ?? {}) },
  };
  const dir = safeResolve(EPISODES_DIR, slug);
  writeAtomic(path.join(dir, "episode.json"), JSON.stringify(updated, null, 2));
  return updated;
}

export function duplicateEpisode(slug: string, newSlug: string): EpisodeMeta {
  if (!validateSlug(newSlug)) throw new Error("Invalid target slug");
  const srcDir = safeResolve(EPISODES_DIR, slug);
  const dstDir = safeResolve(EPISODES_DIR, newSlug);
  if (!fs.existsSync(srcDir)) throw new Error("Source episode not found");
  if (fs.existsSync(dstDir)) throw new Error("Target episode already exists");
  fs.cpSync(srcDir, dstDir, { recursive: true });
  const meta = getEpisodeMeta(newSlug)!;
  meta.slug = newSlug;
  meta.title = `${meta.title} (Copy)`;
  meta.compositionId = newSlug;
  meta.status = "draft";
  meta.stages = defaultStages();
  meta.createdAt = new Date().toISOString();
  meta.updatedAt = meta.createdAt;
  writeAtomic(path.join(dstDir, "episode.json"), JSON.stringify(meta, null, 2));
  return meta;
}

export function deleteEpisode(slug: string) {
  if (!validateSlug(slug)) throw new Error("Invalid slug");
  const dir = safeResolve(EPISODES_DIR, slug);
  if (!fs.existsSync(dir)) throw new Error("Episode not found");
  fs.rmSync(dir, { recursive: true, force: true });
}

export function readEpisodeFile(slug: string, filename: string): string {
  const dir = safeResolve(EPISODES_DIR, slug);
  const filePath = safeResolve(dir, filename);
  if (!fs.existsSync(filePath)) return "";
  return fs.readFileSync(filePath, "utf-8");
}

export function writeEpisodeFile(slug: string, filename: string, content: string) {
  const dir = safeResolve(EPISODES_DIR, slug);
  const filePath = safeResolve(dir, filename);
  if (filename === "script.md" && fs.existsSync(filePath)) {
    snapshotScriptVersion(slug, fs.readFileSync(filePath, "utf-8"), "before manual edit");
  }
  writeAtomic(filePath, content);

  // Dependency-aware invalidation
  const meta = getEpisodeMeta(slug);
  if (meta) {
    const invalidated: PipelineStageId[] = [];
    const mark = (...stages: PipelineStageId[]) => invalidated.push(...stages);
    if (filename === "script.md") {
      meta.stages.script_writing = "completed";
      meta.stages.script_review = "pending";
      mark("script_review", "visual_direction", "scene_generation", "tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation", "completed");
      const approvalPath = safeResolve(dir, "approval.json");
      try {
        const approval = JSON.parse(fs.readFileSync(approvalPath, "utf-8")) as { status?: string; version_hash?: string };
        const hash = crypto.createHash("sha256").update(content.trim()).digest("hex");
        if (approval.status === "approved" && approval.version_hash !== hash) {
          writeAtomic(approvalPath, JSON.stringify({ ...approval, status: "needs_review", changed_at: new Date().toISOString(), reason: "Script content changed after approval." }, null, 2));
        }
      } catch {
        // Missing approval metadata means the script is still unapproved.
      }
    } else if (filename === "research.md") {
      meta.stages.research = "completed";
      mark("script_writing", "script_review", "visual_direction", "scene_generation", "tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation", "completed");
    } else if (filename === "storyboard.md") {
      meta.stages.visual_direction = "completed";
      mark("scene_generation", "tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation", "completed");
    } else if (filename === "beats.json") {
      meta.stages.scene_generation = "completed";
      mark("tts_generation", "remotion_implementation", "video_rendering", "quality_assurance", "seo_generation", "completed");
    } else if (filename === "qa-report.md" || filename === "qa-report.json") {
      meta.stages.quality_assurance = "completed";
      mark("seo_generation", "completed");
    } else if (filename === "seo.md") {
      meta.stages.seo_generation = "completed";
    }

    for (const stage of invalidated) {
      if (stage !== "completed") meta.stages[stage] = "pending";
    }
    if (invalidated.includes("completed")) {
      meta.stages.completed = "pending";
      meta.status = "in_progress";
    }
    if (invalidated.length) invalidateWorkflowStages(slug, invalidated.filter((stage) => stage !== "completed"), `${filename} changed; dependent outputs need validation or regeneration.`);
    updateEpisodeMeta(slug, { stages: meta.stages });
  }
}
