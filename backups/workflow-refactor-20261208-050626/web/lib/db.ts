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
`);

// Lightweight forward migration for tables created by earlier Phase 1 builds.
const jobColumns = db.prepare("PRAGMA table_info(jobs)").all() as Array<{ name: string }>;
if (!jobColumns.some((c) => c.name === "pid")) {
  db.exec("ALTER TABLE jobs ADD COLUMN pid INTEGER");
}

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
