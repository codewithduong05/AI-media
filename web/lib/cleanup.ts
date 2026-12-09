import "server-only";

import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT, safeRelativePath } from "./allowlist";

export type CleanupScope = "temporary" | "day" | "dashboard" | "all-generated";

export interface CleanupTarget {
  path: string;
  kind: "file" | "directory";
  size: number;
  files: number;
  reason: string;
  scope: CleanupScope;
}

export interface CleanupPlan {
  date: string | null;
  scope: CleanupScope;
  targets: CleanupTarget[];
  protected: string[];
  totalFiles: number;
  totalBytes: number;
  generatedAt: string;
}

export const PROTECTED_PATHS = [
  "AGENTS.md",
  "README.md",
  "key.md",
  "opencode.jsonc",
  ".env",
  ".env.example",
  "assets/",
  "remotion/src/",
  "remotion/package.json",
  "remotion/public/brand/",
  ".opencode/",
  "mcp/",
  "news_engine/",
  "scripts/",
  "tools/",
  "data/research/",
  "data/scripts/",
  "data/storyboards/",
  "data/runtime/",
  "output/",
  "reports/",
  "web/",
  "docs/",
];

function isProtected(rel: string): boolean {
  const normalized = rel.split(path.sep).join("/");
  // Dashboard-local SQLite state is explicitly cleanable; all other web/ data is protected.
  if (normalized.startsWith("web/data/web/")) return false;
  return PROTECTED_PATHS.some((p) => normalized === p.replace(/\/$/, "") || normalized.startsWith(p));
}

function statTree(target: string): { size: number; files: number } {
  const stat = fs.statSync(target);
  if (stat.isFile()) return { size: stat.size, files: 1 };
  let size = 0;
  let files = 0;
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        size += fs.statSync(full).size;
        files += 1;
      }
    }
  };
  walk(target);
  return { size, files };
}

function candidate(rel: string, reason: string, scope: CleanupScope): CleanupTarget | null {
  if (isProtected(rel)) return null;
  const full = safeRelativePath(rel);
  if (!fs.existsSync(full)) return null;
  const stat = fs.statSync(full);
  const { size, files } = statTree(full);
  return {
    path: rel,
    kind: stat.isDirectory() ? "directory" : "file",
    size,
    files,
    reason,
    scope,
  };
}

/** Build a dry-run plan. Never deletes anything. */
export function buildCleanupPlan(scope: CleanupScope, date?: string): CleanupPlan {
  const targets: CleanupTarget[] = [];
  const push = (rel: string, reason: string, s: CleanupScope = scope) => {
    const item = candidate(rel, reason, s);
    if (item) targets.push(item);
  };

  if (scope === "dashboard") {
    // Local SQLite state only — never research/script/output data.
    for (const name of ["dashboard.sqlite", "dashboard.sqlite-shm", "dashboard.sqlite-wal"]) {
      // Dashboard SQLite lives under <repo>/web/data/web/, not <repo>/data/web/.
      push(path.join("web", "data", "web", name), "Dashboard job/log/audit state", "dashboard");
    }
  }

  if (scope === "day" || scope === "all-generated") {
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error("Dọn theo ngày cần date=YYYY-MM-DD");
    }
    push(path.join("data", "scans", date), "Kết quả scan/cache theo ngày", "day");
    push(path.join("output", "audio", date), "Audio TTS trung gian", "day");
    push(path.join("remotion", "public", "audio", date), "Audio remotion tạm", "day");
    push(path.join("data", "research", "daily-pack-" + date + ".md"), "Daily pack trung gian", "day");
    push(path.join("data", "research", "scan-" + date + ".md"), "Scan report trung gian", "day");
    push(path.join("output", "PRODUCTION-SUMMARY-" + date + ".md"), "Production summary trung gian", "day");
  }

  if (scope === "temporary" || scope === "all-generated") {
    // tmp/ is outside repository allowlist roots; enumerate read-only here.
    const tmpDir = path.join(REPO_ROOT, "tmp");
    if (fs.existsSync(tmpDir)) {
      for (const entry of fs.readdirSync(tmpDir, { withFileTypes: true })) {
        if (entry.name.startsWith(".")) continue;
        const rel = path.join("tmp", entry.name);
        if (isProtected(rel)) continue;
        const full = path.join(tmpDir, entry.name);
        const { size, files } = statTree(full);
        targets.push({
          path: rel,
          kind: entry.isDirectory() ? "directory" : "file",
          size,
          files,
          reason: "File tạm trong tmp/",
          scope: "temporary",
        });
      }
    }
  }

  return {
    date: date ?? null,
    scope,
    targets,
    protected: PROTECTED_PATHS,
    totalFiles: targets.reduce((s, t) => s + t.files, 0),
    totalBytes: targets.reduce((s, t) => s + t.size, 0),
    generatedAt: new Date().toISOString(),
  };
}

export function executeCleanup(plan: CleanupPlan): { removed: string[]; backedUp: string } {
  if (!plan.targets.length) throw new Error("Plan trống — không có gì để xoá");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = path.join(REPO_ROOT, "backups", `cleanup-${stamp}`);
  fs.mkdirSync(backupRoot, { recursive: true });

  const removed: string[] = [];
  for (const target of plan.targets) {
    const full = safeRelativePath(target.path);
    if (isProtected(target.path)) throw new Error(`Từ chối xoá đường dẫn được bảo vệ: ${target.path}`);
    if (!fs.existsSync(full)) continue;
    const dest = path.join(backupRoot, target.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (target.kind === "directory") fs.cpSync(full, dest, { recursive: true, force: true });
    else fs.copyFileSync(full, dest);
    if (target.kind === "directory") fs.rmSync(full, { recursive: true, force: true });
    else fs.unlinkSync(full);
    removed.push(target.path);
  }
  return { removed, backedUp: path.relative(REPO_ROOT, backupRoot) };
}
