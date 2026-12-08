import { getEpisodeMeta, readEpisodeFile, updateEpisodeMeta, type PipelineStageId } from "./episodes.ts";
import { runOpenCodeStage, runRemotionRender, runTtsGeneration } from "./integrations.ts";
import { jobManager } from "./jobs.ts";
import type { JobRecord, JobStatus } from "./store.ts";

const AUTOMATED_STAGES: readonly PipelineStageId[] = [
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
];

const AGENT_BY_STAGE: Partial<Record<PipelineStageId, string>> = {
  research: "researcher",
  script_writing: "script-editor",
  script_review: "script-editor",
  visual_direction: "visual-director",
  scene_generation: "visual-director",
  remotion_implementation: "mindomation",
  quality_assurance: "qa-reviewer",
  seo_generation: "mindomation",
};

const activeEpisodes = new Set<string>();
const TERMINAL_STATUSES = new Set<JobStatus>(["completed", "failed", "cancelled"]);

function startStage(slug: string, stage: PipelineStageId) {
  const meta = getEpisodeMeta(slug);
  if (!meta) throw new Error(`Episode '${slug}' not found`);

  if (stage === "tts_generation") {
    return runTtsGeneration({ slug, text: readEpisodeFile(slug, "script.md") });
  }
  if (stage === "video_rendering") {
    return runRemotionRender({ slug, compositionId: meta.compositionId });
  }

  const agent = AGENT_BY_STAGE[stage];
  if (!agent) throw new Error(`No production agent configured for '${stage}'`);
  const stageInstructions: Partial<Record<PipelineStageId, string>> = {
    research: "Verify factual claims with reliable sources and maintain the claim/source ledger in research.md.",
    script_writing: "Write natural American English narration in script.md, with a concrete opening and a 75–115 word target for a 35–45 second Short.",
    script_review: "Review and correct script.md against the project rules. Keep a dedicated Voiceover (Final) or Narration section containing only spoken lines so TTS can extract it cleanly.",
    visual_direction: "Create a timed vertical 9:16 storyboard in storyboard.md, mapping every narration beat to visible action, camera, transition and concise on-screen text.",
    scene_generation: "Prepare the scene and asset plan in scene_generation.md and structured beats.json. Use only original or properly licensed assets.",
    remotion_implementation: `Implement the episode in the existing Remotion architecture. Export a compositionConfig whose id is exactly '${meta.compositionId}'. Follow the storyboard and measured narration duration; do not render because the next pipeline stage handles rendering.`,
    quality_assurance: `Inspect the actual latest render for composition '${meta.compositionId}' and the source files. Save qa-report.md with PASS, FAIL or NEEDS_REVIEW and specific evidence; never claim checks that were not performed.`,
    seo_generation: "Save seo.md with exactly two sections: SEO Title and YouTube Tags. Keep tags under 500 characters including commas and spaces.",
  };
  const instruction = stageInstructions[stage] ?? "Follow the repository production rules.";
  const prompt = `Run stage '${stage}' for episode '${meta.slug}' (Topic: ${meta.topic}). ${instruction} Save outputs in episodes/${meta.slug}/ and follow AGENTS.md plus docs/channel-bible.md.`;
  return runOpenCodeStage({ slug, stage, agent, prompt });
}

function waitForJob(jobId: string): Promise<JobRecord> {
  return new Promise((resolve, reject) => {
    const initial = jobManager.getJob(jobId);
    if (!initial) {
      reject(new Error(`Production job '${jobId}' disappeared`));
      return;
    }
    if (TERMINAL_STATUSES.has(initial.status)) {
      resolve(initial);
      return;
    }

    const onUpdate = (job: JobRecord) => {
      if (job.id !== jobId || !TERMINAL_STATUSES.has(job.status)) return;
      jobManager.off("job:update", onUpdate);
      resolve(job);
    };
    jobManager.on("job:update", onUpdate);

    const latest = jobManager.getJob(jobId);
    if (latest && TERMINAL_STATUSES.has(latest.status)) {
      jobManager.off("job:update", onUpdate);
      resolve(latest);
    }
  });
}

function jobFailureDetail(job: JobRecord): string {
  const detailedError = [...job.logs].reverse().find((line) =>
    /\b(error|failed|insufficient|rate limit|missing id|not found)\b/i.test(line)
  );
  if (detailedError) return detailedError.replace(/^.*?\bError:\s*/i, "").trim();
  return job.error ?? job.status;
}

async function executePipeline(slug: string, parent: JobRecord, remainingStages: readonly PipelineStageId[]) {
  try {
    for (const stage of remainingStages) {
      if (jobManager.getJob(parent.id)?.status !== "running") return;

      const label = stage.replace(/_/g, " ");
      jobManager.updateJob(parent.id, { stage, title: `${slug}: ${label}` });
      jobManager.appendLog(parent.id, `[pipeline] Starting ${label}`);

      const child = startStage(slug, stage);
      jobManager.setPipelineChild(parent.id, child.id);
      const result = await waitForJob(child.id);
      jobManager.clearPipelineChild(parent.id, child.id);

      if (result.status !== "completed") {
        const failureDetail = jobFailureDetail(result);
        const meta = getEpisodeMeta(slug);
        if (meta) {
          updateEpisodeMeta(slug, {
            stages: { ...meta.stages, [stage]: result.status === "cancelled" ? "cancelled" : "failed" },
          });
        }
        const parentJob = jobManager.getJob(parent.id);
        if (parentJob?.status === "running") {
          if (result.status === "cancelled") {
            jobManager.finishJob(parent.id, "cancelled", `Cancelled during ${label}`);
          } else {
            jobManager.appendLog(parent.id, `[pipeline] Stopped at ${label}: ${failureDetail}`);
            jobManager.finishJob(parent.id, "failed", `Pipeline stopped at ${label}: ${failureDetail}`);
          }
        }
        return;
      }

      const meta = getEpisodeMeta(slug);
      if (meta && meta.stages[stage] !== "completed") {
        updateEpisodeMeta(slug, { stages: { ...meta.stages, [stage]: "completed" } });
      }
      jobManager.appendLog(parent.id, `[pipeline] Completed ${label}`);
    }

    if (jobManager.getJob(parent.id)?.status !== "running") return;
    const meta = getEpisodeMeta(slug);
    if (meta) {
      updateEpisodeMeta(slug, {
        status: "completed",
        stages: { ...meta.stages, completed: "completed" },
      });
    }
    jobManager.updateJob(parent.id, { stage: "completed", title: `${slug}: production complete` });
    jobManager.appendLog(parent.id, "[pipeline] All production stages completed");
    jobManager.finishJob(parent.id, "completed");
  } catch (error) {
    const parentJob = jobManager.getJob(parent.id);
    if (parentJob?.status === "running") {
      const reason = error instanceof Error ? error.message : String(error);
      jobManager.appendLog(parent.id, `[pipeline] ${reason}`);
      jobManager.finishJob(parent.id, "failed", reason);
      const meta = getEpisodeMeta(slug);
      if (meta && parentJob.stage && AUTOMATED_STAGES.includes(parentJob.stage as PipelineStageId)) {
        const failedStage = parentJob.stage as PipelineStageId;
        updateEpisodeMeta(slug, { stages: { ...meta.stages, [failedStage]: "failed" } });
      }
    }
  } finally {
    activeEpisodes.delete(slug);
  }
}

export function runProductionPipeline(slug: string) {
  const meta = getEpisodeMeta(slug);
  if (!meta) throw new Error(`Episode '${slug}' not found`);
  if (activeEpisodes.has(slug)) throw new Error(`Production is already running for '${slug}'`);
  const remainingStages = AUTOMATED_STAGES.filter((stage) => meta.stages[stage] !== "completed");
  if (remainingStages.length === 0) throw new Error(`Production is already complete for '${slug}'`);
  activeEpisodes.add(slug);

  let parent: JobRecord | undefined;
  try {
    parent = jobManager.createJob({
      episodeSlug: slug,
      category: "pipeline",
      title: `${slug}: automated production`,
    });
    updateEpisodeMeta(slug, { status: "in_progress", stages: { ...meta.stages, completed: "pending" } });
    jobManager.appendLog(parent.id, `[pipeline] Queued ${remainingStages.length} remaining production stages`);
    void executePipeline(slug, parent, remainingStages);
    return parent;
  } catch (error) {
    activeEpisodes.delete(slug);
    if (parent?.status === "running") {
      jobManager.finishJob(parent.id, "failed", error instanceof Error ? error.message : String(error));
    }
    throw error;
  }
}
