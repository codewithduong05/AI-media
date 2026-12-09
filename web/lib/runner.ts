import "server-only";

import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { db, log, now, getSetting } from "./db";
import { REPO_ROOT, WORKFLOWS, redact } from "./allowlist";
import type { Job, WorkflowId, ChannelId } from "./types";

const execFileAsync = promisify(execFile);
const running = new Set<string>();
let renderLock = false;

// If the Next.js process restarts while a child CLI is running, the close
// callback is lost. Mark only clearly stale jobs as failed; never delete data.
function recoverStaleJobs(): void {
  const cutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const stale = db
    .prepare("SELECT id, pid FROM jobs WHERE status IN ('queued','running') AND created_at < ?")
    .all(cutoff) as Array<{ id: string; pid: number | null }>;
  for (const job of stale) {
    const ts = now();
    db.prepare(
      "UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status IN ('queued','running')",
    ).run(ts, ts, "runner restarted before child process closed", job.id);
    log(job.id, "warn", "recovered stale job after runner restart");
  }
}
function recoverOrphanJobs(): void {
  const active = db
    .prepare("SELECT id, pid FROM jobs WHERE status IN ('queued','running') AND pid IS NOT NULL")
    .all() as Array<{ id: string; pid: number }>;
  for (const job of active) {
    try {
      process.kill(job.pid, 0);
    } catch {
      const ts = now();
      db.prepare(
        "UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status IN ('queued','running')",
      ).run(ts, ts, "child process exited before runner could record result", job.id);
      log(job.id, "warn", "recovered orphan job: child no longer exists");
    }
  }
}
recoverStaleJobs();
recoverOrphanJobs();

export function isBusy(): boolean {
  return running.size > 0 || renderLock;
}

export async function checkResources(): Promise<{ ok: boolean; detail: string }> {
  try {
    const { stdout } = await execFileAsync(
      "/usr/bin/vm_stat",
      [],
      { timeout: 5000 },
    );
    const free = stdout.match(/Pages free:\s+(\d+)/)?.[1] ?? "?";
    const active = stdout.match(/Pages active:\s+(\d+)/)?.[1] ?? "?";
    return { ok: true, detail: `Pages free=${free}, active=${active} (user-level snapshot)` };
  } catch (error) {
    return { ok: true, detail: `vm_stat unavailable: ${redact(String(error))}` };
  }
}

export interface StartResult {
  jobId: string;
  status: "started";
}

export async function startJob(input: {
  workflow: WorkflowId;
  args: string;
  channel: ChannelId;
  requestedBy: string;
  candidateIds?: string[];
  sessionId?: string;
  scanMode?: string;
  workDate?: string;
  workflowSessionId?: string;
}): Promise<StartResult> {
  const { workflow, args, channel, requestedBy } = input;
  const spec = WORKFLOWS[workflow];
  if (input.workflowSessionId) {
    const duplicate = db.prepare("SELECT id FROM jobs WHERE session_id=? AND workflow=? AND args=? AND status IN ('queued','running') LIMIT 1").get(input.workflowSessionId, workflow, args) as { id: string } | undefined;
    if (duplicate) throw new Error(`Command này đã chạy trong phiên (${duplicate.id}).`);
  }
  if (spec.heavy && isBusy()) {
    throw new Error("Đang có workflow nặng chạy. Không chạy song song trên máy 8GB.");
  }
  if (workflow === "render-video") {
    if (renderLock) throw new Error("Render lock đang hoạt động (concurrency=1)");
    const res = await checkResources();
    log("system", "info", `pre-render resource check: ${res.detail}`);
    renderLock = true;
  }

  const id = `job_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const ts = now();
  db.prepare(
    `INSERT INTO jobs (id, workflow, channel, args, status, requested_by, created_at, updated_at,
      started_at, finished_at, output_path, error, candidate_ids)
     VALUES (?, ?, ?, ?, 'queued', ?, ?, ?, NULL, NULL, NULL, NULL, ?)`,
  ).run(
    id,
    workflow,
    channel,
    args,
    requestedBy,
    ts,
    ts,
    JSON.stringify(input.candidateIds ?? []),
  );
  db.prepare("UPDATE jobs SET session_id=?, scan_mode=?, work_date=? WHERE id=?")
    .run(input.workflowSessionId ?? input.sessionId ?? null, input.scanMode ?? "", input.workDate ?? null, id);
  log(id, "info", `queued: /${workflow} ${args} (channel=${channel})`);
  running.add(id);
  void executeJob(id, workflow, args).finally(() => {
    running.delete(id);
    if (workflow === "render-video") renderLock = false;
  });
  return { jobId: id, status: "started" };
}

async function executeJob(id: string, workflow: WorkflowId, args: string): Promise<void> {
  const ts = now();
  db.prepare("UPDATE jobs SET status='running', started_at=?, updated_at=? WHERE id=?").run(ts, ts, id);
  log(id, "info", "runner started");

  // Phase 1 runner: invoke the OpenCode CLI with the existing command file.
  // OpenCode HTTP API is auth-gated and its schema is not yet verified (see audit),
  // so we do not guess endpoints. CLI is the verified execution path.
  const command = `/${workflow}${args ? " " + args : ""}`;
  const bin = process.env.OPENCODE_BIN ?? "opencode";
  const child = spawn(bin, ["run", "--auto", "--archived", command], {
    cwd: REPO_ROOT,
    env: { ...process.env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (child.pid) {
    db.prepare("UPDATE jobs SET pid=? WHERE id=?").run(child.pid, id);
  }

  child.stdout.on("data", (chunk: Buffer) => {
    for (const line of redact(chunk.toString("utf8")).split(/\r?\n/)) {
      if (line.trim()) log(id, "info", line.slice(0, 2000));
    }
  });
  child.stderr.on("data", (chunk: Buffer) => {
    for (const line of redact(chunk.toString("utf8")).split(/\r?\n/)) {
      if (line.trim()) log(id, "warn", line.slice(0, 2000));
    }
  });

  const finished = await new Promise<{ code: number | null; signal: string | null }>((resolve) => {
    child.on("error", (error) => {
      log(id, "error", `spawn error: ${redact(error.message)}`);
      resolve({ code: -1, signal: null });
    });
    child.on("close", (code, signal) => resolve({ code, signal }));
  });

  const end = now();
  if (finished.code === 0) {
    db.prepare(
      "UPDATE jobs SET status='succeeded', finished_at=?, updated_at=?, error=NULL WHERE id=?",
    ).run(end, end, id);
    log(id, "info", "runner finished successfully");
  } else {
    const message = `exit=${finished.code ?? "null"} signal=${finished.signal ?? "none"}`;
    db.prepare(
      "UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=?",
    ).run(end, end, message, id);
    log(id, "error", `runner failed: ${message}`);
  }
}

export function cancelJob(id: string): void {
  const row = db.prepare("SELECT status FROM jobs WHERE id=?").get(id) as { status: string } | undefined;
  if (!row) throw new Error("Job không tồn tại");
  if (row.status === "succeeded" || row.status === "failed") {
    throw new Error("Job đã kết thúc, không thể cancel");
  }
  const ts = now();
  db.prepare("UPDATE jobs SET status='cancelled', finished_at=?, updated_at=? WHERE id=?").run(ts, ts, id);
  log(id, "warn", "cancel requested by admin");
}

export function listJobs(limit = 50): Job[] {
  return db
    .prepare("SELECT * FROM jobs ORDER BY created_at DESC LIMIT ?")
    .all(limit) as unknown as Job[];
}

export function getJob(id: string): Job | null {
  return (db.prepare("SELECT * FROM jobs WHERE id=?").get(id) as unknown as Job) ?? null;
}

export function jobLogs(id: string, limit = 300) {
  return db
    .prepare("SELECT * FROM job_logs WHERE job_id=? ORDER BY id ASC LIMIT ?")
    .all(id, limit) as Array<{ id: number; job_id: string; timestamp: string; level: string; message: string }>;
}

export function auditRecent(limit = 50) {
  return db
    .prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?")
    .all(limit) as Array<{ id: number; timestamp: string; actor: string; action: string; target: string; detail: string }>;
}

export function renderConcurrency(): number {
  return Number(getSetting("render_concurrency", "1")) || 1;
}
