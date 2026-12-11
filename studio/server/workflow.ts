import { promises as fs } from "node:fs";
import path from "node:path";
import type { Express } from "express";

export const WORKFLOW_STAGES = [
  "IDEA_DISCOVERY",
  "RESEARCH",
  "SCRIPT_GENERATION",
  "SCRIPT_REVIEW",
  "SCRIPT_APPROVAL",
  "VISUAL_DIRECTION",
  "SCENE_GENERATION",
  "STORYBOARD_APPROVAL",
  "ASSET_PREPARATION",
  "VOICE_GENERATION",
  "AUDIO_ALIGNMENT",
  "REMOTION_IMPLEMENTATION",
  "PREVIEW_RENDER",
  "VISUAL_QA",
  "FINAL_RENDER",
  "TECHNICAL_QA",
  "FINAL_APPROVAL",
  "SEO_GENERATION",
  "PACKAGE",
  "COMPLETED",
] as const;

export type WorkflowStage = (typeof WORKFLOW_STAGES)[number];

export type WorkflowStatus =
  | "queued"
  | "running"
  | "waiting_approval"
  | "paused"
  | "retrying"
  | "failed"
  | "cancelled"
  | "completed";

export interface StageHistoryEntry {
  stage: WorkflowStage;
  status: WorkflowStatus;
  startedAt: string;
  finishedAt?: string;
  error?: string;
}

export interface WorkflowState {
  track: string;
  slug: string;
  currentStage: WorkflowStage;
  status: WorkflowStatus;
  approvals: {
    script: boolean;
    storyboard: boolean;
    final: boolean;
  };
  history: StageHistoryEntry[];
  updatedAt: string;
}

const APPROVAL_STAGES = new Set<WorkflowStage>(["SCRIPT_APPROVAL", "STORYBOARD_APPROVAL", "FINAL_APPROVAL"]);

function workflowFile(repoRoot: string, track: string, slug: string): string {
  const safeTrack = track.replace(/[^a-z0-9_-]/gi, "_");
  const safeSlug = slug.replace(/[^a-z0-9_-]/gi, "_");
  return path.join(repoRoot, "studio", ".data", "workflows", `${safeTrack}--${safeSlug}.json`);
}

export async function loadWorkflowState(repoRoot: string, track: string, slug: string): Promise<WorkflowState> {
  const file = workflowFile(repoRoot, track, slug);
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as WorkflowState;
  } catch {
    return {
      track,
      slug,
      currentStage: "RESEARCH",
      status: "queued",
      approvals: { script: false, storyboard: false, final: false },
      history: [{ stage: "RESEARCH", status: "queued", startedAt: new Date().toISOString() }],
      updatedAt: new Date().toISOString(),
    };
  }
}

export async function saveWorkflowState(repoRoot: string, state: WorkflowState): Promise<WorkflowState> {
  const file = workflowFile(repoRoot, state.track, state.slug);
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  state.updatedAt = new Date().toISOString();
  await fs.writeFile(tmp, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  await fs.rename(tmp, file);
  return state;
}

export function registerWorkflowRoutes(app: Express, repoRoot: string) {
  app.get("/api/projects/:track/:slug/workflow", async (req, res, next) => {
    try {
      const state = await loadWorkflowState(repoRoot, req.params.track, req.params.slug);
      res.json({ workflow: state, stages: WORKFLOW_STAGES });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/workflow/advance", async (req, res, next) => {
    try {
      const state = await loadWorkflowState(repoRoot, req.params.track, req.params.slug);
      const last = state.history[state.history.length - 1];
      const stageDone = last?.stage === state.currentStage && last.status === "completed";
      if (!stageDone || state.currentStage === "COMPLETED") {
        res.status(409).json({ error: `Stage ${state.currentStage} chưa được controller xác nhận hoàn thành (status=${state.status}). Hãy chạy stage qua Pipeline.` });
        return;
      }
      const idx = WORKFLOW_STAGES.indexOf(state.currentStage);
      const nextStage = WORKFLOW_STAGES[Math.min(idx + 1, WORKFLOW_STAGES.length - 1)];
      const now = new Date().toISOString();
      // `last` đã được khai báo ở đầu handler và xác nhận stageDone.
      state.currentStage = nextStage;
      state.status = nextStage === "COMPLETED" ? "completed" : APPROVAL_STAGES.has(nextStage) ? "waiting_approval" : "queued";
      state.history.push({ stage: nextStage, status: state.status, startedAt: now, ...(nextStage === "COMPLETED" ? { finishedAt: now } : {}) });
      await saveWorkflowState(repoRoot, state);
      res.json({ workflow: state });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/workflow/approve", async (req, res, next) => {
    try {
      const state = await loadWorkflowState(repoRoot, req.params.track, req.params.slug);
      if (!APPROVAL_STAGES.has(state.currentStage)) {
        res.status(409).json({ error: `Stage ${state.currentStage} không phải Approval Gate — không thể duyệt bước này.` });
        return;
      }
      if (state.currentStage === "SCRIPT_APPROVAL") state.approvals.script = true;
      else if (state.currentStage === "STORYBOARD_APPROVAL") state.approvals.storyboard = true;
      else if (state.currentStage === "FINAL_APPROVAL") state.approvals.final = true;
      const idx = WORKFLOW_STAGES.indexOf(state.currentStage);
      const nextStage = WORKFLOW_STAGES[Math.min(idx + 1, WORKFLOW_STAGES.length - 1)];
      const now = new Date().toISOString();
      const last = state.history[state.history.length - 1];
      if (last && !last.finishedAt) {
        last.status = "completed";
        last.finishedAt = now;
      }
      state.currentStage = nextStage;
      state.status = nextStage === "COMPLETED" ? "completed" : APPROVAL_STAGES.has(nextStage) ? "waiting_approval" : "queued";
      state.history.push({ stage: nextStage, status: state.status, startedAt: now });
      // Lưu ý: để chạy tiếp pipeline, frontend gọi POST /pipeline/continue.

      await saveWorkflowState(repoRoot, state);
      res.json({ workflow: state });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/workflow/pause", async (req, res, next) => {
    try {
      const state = await loadWorkflowState(repoRoot, req.params.track, req.params.slug);
      state.status = "paused";
      await saveWorkflowState(repoRoot, state);
      res.json({ workflow: state });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/workflow/resume", async (req, res, next) => {
    try {
      const state = await loadWorkflowState(repoRoot, req.params.track, req.params.slug);
      if (state.status === "paused" || state.status === "failed") {
        state.status = APPROVAL_STAGES.has(state.currentStage) ? "waiting_approval" : "queued";
      }
      await saveWorkflowState(repoRoot, state);
      res.json({ workflow: state });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects/:track/:slug/workflow/cancel", async (req, res, next) => {
    try {
      const state = await loadWorkflowState(repoRoot, req.params.track, req.params.slug);
      state.status = "cancelled";
      await saveWorkflowState(repoRoot, state);
      res.json({ workflow: state });
    } catch (error) {
      next(error);
    }
  });
}
