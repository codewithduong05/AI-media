import type { Express, NextFunction, Request, Response } from "express";

export interface AgentWorker {
  deviceId: string;
  hostname: string;
  platform: string;
  capabilities: string[];
  status: "online" | "busy" | "offline";
  activeJobId: string | null;
  lastSeen: string;
  registeredAt: string;
}

const workers = new Map<string, AgentWorker>();
const HEARTBEAT_TTL_MS = 30_000;

function requireAgentAuth(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.AGENT_TOKEN?.trim();
  if (!expected) return next();
  const auth = req.headers.authorization;
  const token = auth?.startsWith("Bearer ") ? auth.slice(7).trim() : String(req.headers["x-agent-token"] ?? "").trim();
  if (token !== expected) {
    res.status(401).json({ error: "Unauthorized agent token." });
    return;
  }
  next();
}

export function getAgentWorkersSnapshot(): AgentWorker[] {
  const now = Date.now();
  return [...workers.values()].map((worker) => {
    const age = now - new Date(worker.lastSeen).getTime();
    return {
      ...worker,
      status: age > HEARTBEAT_TTL_MS ? "offline" : worker.status,
    };
  });
}

export function registerAgentRoutes(app: Express) {
  app.get("/api/agent/status", (_req, res) => {
    const list = getAgentWorkersSnapshot();
    const online = list.some((w) => w.status !== "offline");
    res.json({ online, workers: list });
  });

  app.post("/api/agent/register", requireAgentAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const deviceId = typeof body.deviceId === "string" && body.deviceId.trim() ? body.deviceId.trim() : "";
    if (!deviceId) {
      res.status(400).json({ error: "deviceId is required." });
      return;
    }
    const now = new Date().toISOString();
    const worker: AgentWorker = {
      deviceId,
      hostname: typeof body.hostname === "string" ? body.hostname : "mac-local",
      platform: typeof body.platform === "string" ? body.platform : process.platform,
      capabilities: Array.isArray(body.capabilities) ? body.capabilities.map(String) : ["tts", "remotion-render", "qa"],
      status: "online",
      activeJobId: null,
      lastSeen: now,
      registeredAt: workers.get(deviceId)?.registeredAt ?? now,
    };
    workers.set(deviceId, worker);
    res.json({ ok: true, worker });
  });

  app.post("/api/agent/heartbeat", requireAgentAuth, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const deviceId = typeof body.deviceId === "string" ? body.deviceId.trim() : "";
    const existing = workers.get(deviceId);
    if (!existing) {
      res.status(404).json({ error: "Worker not registered." });
      return;
    }
    existing.lastSeen = new Date().toISOString();
    existing.activeJobId = typeof body.activeJobId === "string" ? body.activeJobId : null;
    existing.status = existing.activeJobId ? "busy" : "online";
    res.json({ ok: true, worker: existing });
  });
}
