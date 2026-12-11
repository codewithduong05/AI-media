import { EventEmitter } from "node:events";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * B-33/B-34/B-36 regression pins:
 * - recovery only fails jobs whose pid is not alive, and never runs on import;
 * - the render lock is claimed before the first await;
 * - cancel terminates the child and the close handler cannot overwrite the
 *   cancelled status with succeeded/failed.
 */
class FakeChild extends EventEmitter {
  pid = 4242;
  exitCode: number | null = null;
  killed = false;
  stdout = new EventEmitter();
  stderr = new EventEmitter();
  kill = vi.fn((_signal?: string) => {
    this.killed = true;
    return true;
  });
}

const h = vi.hoisted(() => ({
  rows: [] as Array<{ id: string; pid: number | null; created_at: string }>,
  updates: [] as Array<{ sql: string; args: unknown[] }>,
  logs: [] as Array<{ id: string; level: string; message: string }>,
  spawn: vi.fn(),
  execFile: vi.fn(),
  lastChild: null as FakeChild | null,
  jobStatus: "running",
}));

vi.mock("server-only", () => ({}));

vi.mock("../lib/db", () => ({
  db: {
    prepare: (sql: string) => ({
      all: () => (sql.includes("SELECT id, pid, created_at") ? h.rows : []),
      get: () => (sql.includes("SELECT status FROM jobs") ? { status: h.jobStatus } : undefined),
      run: (...args: unknown[]) => {
        h.updates.push({ sql, args });
        return undefined;
      },
    }),
  },
  log: (id: string, level: string, message: string) => h.logs.push({ id, level, message }),
  now: () => "2026-12-11T00:00:00.000Z",
  getSetting: () => "1",
}));

vi.mock("../lib/allowlist", () => ({
  REPO_ROOT: "/tmp/repo",
  WORKFLOWS: {
    "scan-news": { description: "", needsApproval: null, heavy: false, argPattern: /.*/ },
    "render-video": { description: "", needsApproval: "render", heavy: true, argPattern: /.*/ },
  },
  redact: (text: string) => text,
}));

vi.mock("node:child_process", () => ({
  spawn: (...args: unknown[]) => {
    h.spawn(...args);
    const child = new FakeChild();
    h.lastChild = child;
    return child;
  },
  execFile: (...args: unknown[]) => {
    h.execFile(...args);
    const cb = args[args.length - 1] as (err: unknown, out: unknown) => void;
    cb(null, { stdout: "Pages free: 1, active: 2", stderr: "" });
  },
}));

import { cancelJob, recoverJobs, startJob } from "../lib/runner";

const OLD = new Date(Date.now() - 60 * 60 * 1000).toISOString();

describe("runner lifecycle", () => {
  beforeEach(() => {
    h.rows = [];
    h.updates = [];
    h.logs = [];
    h.lastChild = null;
    h.jobStatus = "running";
    h.spawn.mockClear();
    h.execFile.mockClear();
  });

  it("keeps jobs whose pid is alive and fails jobs whose child is gone", () => {
    h.rows = [
      { id: "alive", pid: process.pid, created_at: OLD },
      { id: "dead", pid: 999_999, created_at: OLD },
      { id: "fresh-queued", pid: null, created_at: new Date().toISOString() },
    ];
    const result = recoverJobs();
    expect(result.recovered).toBe(1);
    const failedIds = h.updates.map((u) => u.args[u.args.length - 1]);
    expect(failedIds).toEqual(["dead"]);
  });

  it("claims the render lock before awaiting the resource check", async () => {
    const first = startJob({ workflow: "render-video", args: "slug-x production", channel: "youtube", requestedBy: "admin" });
    const second = startJob({ workflow: "render-video", args: "slug-y production", channel: "youtube", requestedBy: "admin" });
    await expect(second).rejects.toThrow(/Render lock/);
    await first;
    expect(h.spawn).toHaveBeenCalledTimes(1);
    h.lastChild?.emit("close", 0, null);
  });

  it("kills the child on cancel and never records success afterwards", async () => {
    const started = await startJob({ workflow: "scan-news", args: "rss", channel: "youtube", requestedBy: "admin" });
    const child = h.lastChild;
    expect(child).not.toBeNull();

    cancelJob(started.jobId);
    expect(child?.kill).toHaveBeenCalledWith("SIGTERM");
    expect(h.updates.some((u) => /status='cancelled'/.test(u.sql))).toBe(true);

    child!.exitCode = 0;
    child!.emit("close", 0, null);
    await vi.waitFor(() => {
      expect(h.logs.some((l) => l.message.includes("runner cancelled"))).toBe(true);
    });
    expect(h.updates.some((u) => /status='succeeded'/.test(u.sql))).toBe(false);
  });
});
