import path from "node:path";
import { promises as fs } from "node:fs";
import type { Express } from "express";
import { HttpError } from "./store.js";

interface AutoModeState {
  enabled: boolean;
  autoApprove: boolean;
  stopBeforeFinalRender: boolean;
  updatedAt: string;
}

const DEFAULT_STATE: AutoModeState = {
  enabled: true,
  autoApprove: true,
  stopBeforeFinalRender: true, // giữ rule: không render full trước khi duyệt preview
  updatedAt: "",
};

function stateFile(repoRoot: string): string {
  return path.join(repoRoot, "studio", ".data", "auto-mode.json");
}

export async function readAutoMode(repoRoot: string): Promise<AutoModeState> {
  try {
    const raw = await fs.readFile(stateFile(repoRoot), "utf8");
    return { ...DEFAULT_STATE, ...JSON.parse(raw) } as AutoModeState;
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function setAutoMode(repoRoot: string, patch: Partial<AutoModeState>): Promise<AutoModeState> {
  const next = { ...(await readAutoMode(repoRoot)), ...patch, updatedAt: new Date().toISOString() };
  await fs.mkdir(path.dirname(stateFile(repoRoot)), { recursive: true });
  await fs.writeFile(stateFile(repoRoot), `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

export interface AutomationContext {
  repoRoot: string;
  store: {
    createIdea: (data: any) => Promise<any>;
    updateIdea: (id: string, patch: any) => Promise<any>;
    createProjectFromIdea: (id: string) => Promise<any>;
  };
  startPipeline: (track: string, slug: string) => Promise<{ jobId: string }>;
}

export function registerAutomationRoutes(app: Express, repoRoot: string, ctx?: AutomationContext) {
  app.get("/api/automation/auto-mode", async (_req, res, next) => {
    try { res.json({ autoMode: await readAutoMode(repoRoot) }); } catch (error) { next(error); }
  });

  app.put("/api/automation/auto-mode", async (req, res, next) => {
    try {
      const body = req.body ?? {};
      const patch: Partial<AutoModeState> = {};
      if (typeof body.enabled === "boolean") patch.enabled = body.enabled;
      if (typeof body.autoApprove === "boolean") patch.autoApprove = body.autoApprove;
      if (typeof body.stopBeforeFinalRender === "boolean") patch.stopBeforeFinalRender = body.stopBeforeFinalRender;
      res.json({ autoMode: await setAutoMode(repoRoot, patch) });
    } catch (error) { next(error); }
  });

  /** Tạo ý tưởng mới approved -> convert project -> chạy pipeline (auto mode). */
  app.post("/api/automation/new-idea-and-run", async (req, res, next) => {
    try {
      if (!ctx) throw new HttpError(503, "Automation context chưa sẵn sàng.");
      const title = String(req.body?.title ?? "").trim();
      if (title.length < 12) throw new HttpError(400, "Tiêu đề ý tưởng quá ngắn (tối thiểu 12 ký tự).");
      const targetRuntimeSec = Math.min(60, Math.max(30, Number(req.body?.targetRuntimeSec ?? 45)));
      const note = typeof req.body?.notes === "string" ? req.body.notes.trim() : "";

      const category = ["Khoa học", "Tự nhiên", "Động vật", "Lịch sử", "Công nghệ", "Tâm lý", "Địa lý", "Khác"].includes(String(req.body?.category ?? ""))
        ? String(req.body.category)
        : "Khoa học";
      const idea = await ctx.store.createIdea({ title, category, targetRuntimeSec, notes: note });
      await ctx.store.updateIdea(idea.id, { status: "approved" });
      const project = await ctx.store.createProjectFromIdea(idea.id);
      const track = String(project.track ?? "shorts");
      const slug = String(project.slug ?? "");
      const started = await ctx.startPipeline(track, slug);
      res.status(202).json({ ok: true, ideaId: idea.id, project: { track, slug }, jobId: started.jobId, autoMode: await readAutoMode(repoRoot) });
    } catch (error) { next(error); }
  });
}
