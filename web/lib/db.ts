import "server-only";

import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";

const require = createRequire(import.meta.url);
// Node 26+ ships a built-in SQLite module; no native addon, no extra dependency.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");

const DATA_DIR = path.join(process.cwd(), "data", "web");
const DB_PATH = path.join(DATA_DIR, "dashboard.sqlite");

fs.mkdirSync(DATA_DIR, { recursive: true });

const globalForDb = globalThis as unknown as { __mkDb?: InstanceType<typeof DatabaseSync> };

export const db: InstanceType<typeof DatabaseSync> =
  globalForDb.__mkDb ?? new DatabaseSync(DB_PATH, { timeout: 5000 });
globalForDb.__mkDb = db;

db.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    workflow TEXT NOT NULL,
    channel TEXT NOT NULL,
    args TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    requested_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    started_at TEXT,
    finished_at TEXT,
    output_path TEXT,
    error TEXT,
    pid INTEGER,
    candidate_ids TEXT NOT NULL DEFAULT '[]'
  );
  CREATE TABLE IF NOT EXISTS job_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    level TEXT NOT NULL,
    message TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_job_logs_job ON job_logs(job_id, id);
  CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    detail TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS approvals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    target TEXT NOT NULL,
    approved_by TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS workflow_sessions (
    id TEXT PRIMARY KEY,
    work_date TEXT NOT NULL,
    channel TEXT NOT NULL,
    scan_mode TEXT NOT NULL DEFAULT '',
    candidate_id TEXT,
    story_slug TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS session_artifacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    path TEXT NOT NULL,
    job_id TEXT,
    origin TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    size INTEGER,
    note TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS pipeline_runs (
    id TEXT PRIMARY KEY, channel TEXT NOT NULL, scan_mode TEXT NOT NULL, work_date TEXT NOT NULL,
    current_step TEXT NOT NULL, status TEXT NOT NULL, progress INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL, final_output TEXT, error TEXT, requested_by TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS pipeline_children (
    id TEXT PRIMARY KEY, parent_id TEXT NOT NULL, story_id TEXT, command TEXT NOT NULL, arguments TEXT NOT NULL,
    input_artifacts TEXT NOT NULL DEFAULT '[]', output_artifacts TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL,
    start_time TEXT, end_time TEXT, exit_code INTEGER, log_reference TEXT, error TEXT,
    UNIQUE(parent_id, story_id, command, arguments)
  );
  CREATE TABLE IF NOT EXISTS pipeline_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, parent_id TEXT NOT NULL, event_type TEXT NOT NULL,
    detail TEXT NOT NULL, created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_artifacts_session ON session_artifacts(session_id, id);
`);

// Lightweight forward migration for tables created by earlier builds.
const jobColumns = db.prepare("PRAGMA table_info(jobs)").all() as Array<{ name: string }>;
const ensureJobColumn = (name: string, definition: string) => {
  if (!jobColumns.some((c) => c.name === name)) db.exec(`ALTER TABLE jobs ADD COLUMN ${definition}`);
};
ensureJobColumn("pid", "pid INTEGER");
ensureJobColumn("session_id", "session_id TEXT");
ensureJobColumn("scan_mode", "scan_mode TEXT NOT NULL DEFAULT ''");
ensureJobColumn("work_date", "work_date TEXT");
ensureJobColumn("story_slug", "story_slug TEXT");
ensureJobColumn("command_preview", "command_preview TEXT");
ensureJobColumn("output_paths", "output_paths TEXT NOT NULL DEFAULT '[]'");
ensureJobColumn("exit_code", "exit_code INTEGER");

export function now(): string {
  return new Date().toISOString();
}

export function audit(actor: string, action: string, target: string, detail: string): void {
  db.prepare(
    "INSERT INTO audit_log (timestamp, actor, action, target, detail) VALUES (?, ?, ?, ?, ?)",
  ).run(now(), actor, action, target, detail);
}

export function log(jobId: string, level: "info" | "warn" | "error", message: string): void {
  db.prepare(
    "INSERT INTO job_logs (job_id, timestamp, level, message) VALUES (?, ?, ?, ?)",
  ).run(jobId, now(), level, message);
}

export function hasApproval(kind: string, target: string): boolean {
  return Boolean(
    db.prepare("SELECT 1 FROM approvals WHERE kind = ? AND target = ? LIMIT 1").get(kind, target),
  );
}

export function getSetting(key: string, fallback: string): string {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? fallback;
}

export function setSetting(key: string, value: string): void {
  db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  ).run(key, value);
}
