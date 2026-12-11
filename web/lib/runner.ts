import "server-only";

import { spawn, execFile } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { promisify } from "node:util";
import { db, log, now, getSetting } from "./db";
import { REPO_ROOT, WORKFLOWS, redact } from "./allowlist";
import type { Job, WorkflowId, ChannelId } from "./types";

const execFileAsync = promisify(execFile);
const running = new Set<string>();
const children = new Map<string, ChildProcess>();
const cancelRequested = new Set<string>();
let renderLock = false;

/**
 * B-33: recovery must not run as an import side effect. `next build`/HMR import
 * this module while long render/opencode children are still alive, and the old
 * code failed every job older than 5 minutes. Recovery is now explicit (server
 * start via instrumentation.ts, or the recover route) and always checks the pid
 * before changing a job.
 */
export function recoverJobs(): { recovered: number } {
  const cutoff = Date.now() - 5 * 60 * 1000;
  const candidates = db
    .prepare("SELECT id, pid, created_at FROM jobs WHERE status IN ('queued','running')")
    .all() as Array<{ id: string; pid: number | null; created_at: string }>;
  let recovered = 0;
  for (const job of candidates) {
    if (job.pid) {
      try {
        process.kill(job.pid, 0);
        continue; // child still alive: a long render is not a stale job
      } catch {
        // child is gone; safe to mark failed below
      }
    } else if (new Date(job.created_at).getTime() >= cutoff) {
      continue; // just queued, may not have spawned yet
    }
    const ts = now();
    db.prepare(
      "UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status IN ('queued','running')",
    ).run(ts, ts, "child process is not running; result not verified", job.id);
    log(job.id, "warn", "recovered job with no live child process");
    recovered += 1;
  }
  return { recovered };
}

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
  if (workflow === "render-video") {
    // B-36: claim the lock synchronously before any await so two concurrent
    // requests cannot both pass the check and start parallel renders.
    if (renderLock) throw new Error("Render lock đang hoạt động (concurrency=1)");
  }
  if (spec.heavy && isBusy()) {
    throw new Error("Đang có workflow nặng chạy. Không chạy song song trên máy 8GB.");
  }
  if (workflow === "render-video") {
    renderLock = true;
  }

  try {
    if (workflow === "render-video") {
      const res = await checkResources();
      log("system", "info", `pre-render resource check: ${res.detail}`);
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
    // B-35 (P0): a rejected background promise is fatal in Node 22 and would kill
    // the whole Next process, so every rejection must be caught here. The catch
    // handler itself must never throw either, hence the inner try/catch.
    executeJob(id, workflow, args)
      .catch((error: unknown) => {
        const message = redact(error instanceof Error ? error.message : String(error));
        if (cancelRequested.has(id)) {
          log(id, "warn", `runner stopped after cancel: ${message}`);
          return;
        }
        try {
          const ts = now();
          db.prepare(
            "UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status NOT IN ('succeeded','failed','cancelled')",
          ).run(ts, ts, `runner crashed: ${message}`, id);
          log(id, "error", `runner crashed: ${message}`);
        } catch (dbError) {
          console.error(`[runner] job ${id} crashed and status update failed:`, redact(String(dbError)));
        }
      })
      .finally(() => {
        running.delete(id);
        children.delete(id);
        cancelRequested.delete(id);
        if (workflow === "render-video") renderLock = false;
      });
    return { jobId: id, status: "started" };
  } catch (error) {
    // Release the render lock if anything failed before the job was registered;
    // once executeJob runs, its finally block owns the lock.
    if (workflow === "render-video") renderLock = false;
    throw error;
  }
}

async function executeJob(id: string, workflow: WorkflowId, args: string): Promise<void> {
  if (cancelRequested.has(id)) {
    const end = now();
    db.prepare("UPDATE jobs SET status='cancelled', finished_at=?, updated_at=? WHERE id=? AND status IN ('queued','running')")
      .run(end, end, id);
    log(id, "warn", "runner skipped: cancelled before start");
    return;
  }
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
  // B-34: keep a reference so cancelJob can actually terminate the process.
  children.set(id, child);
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
  children.delete(id);

  const end = now();
  if (cancelRequested.has(id)) {
    // B-34: a cancelled job must never be overwritten with succeeded/failed by
    // the close handler.
    db.prepare("UPDATE jobs SET status='cancelled', finished_at=?, updated_at=? WHERE id=?")
      .run(end, end, id);
    log(id, "warn", `runner cancelled (child exit=${finished.code ?? "null"} signal=${finished.signal ?? "none"})`);
  } else if (finished.code === 0) {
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
  if (row.status === "succeeded" || row.status === "failed" || row.status === "cancelled") {
    throw new Error("Job đã kết thúc, không thể cancel");
  }
  cancelRequested.add(id);
  const ts = now();
  db.prepare("UPDATE jobs SET status='cancelled', finished_at=?, updated_at=? WHERE id=? AND status IN ('queued','running')")
    .run(ts, ts, id);
  log(id, "warn", "cancel requested by admin");

  const child = children.get(id);
  if (child && child.exitCode === null && !child.killed) {
    log(id, "warn", "sending SIGTERM to child process");
    try {
      child.kill("SIGTERM");
    } catch (error) {
      log(id, "error", `SIGTERM failed: ${redact(String(error))}`);
    }
    const timer = setTimeout(() => {
      if (child.exitCode === null) {
        try {
          child.kill("SIGKILL");
        } catch {
          // already gone
        }
      }
    }, 5000);
    timer.unref?.();
  }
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
