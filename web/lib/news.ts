import "server-only";

import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./allowlist";

/** Lỗi dữ liệu (file thiếu/hỏng) — khác với lỗi xác thực, để route trả 500 thay vì 401 giả. */
export class NewsDataError extends Error {
  readonly code = "NEWS_DATA_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "NewsDataError";
  }
}

export interface NewsItem {
  id: string;
  headline: string;
  headline_vi: string | null;
  source: string | null;
  country: string | null;
  published_utc: string | null;
  url: string | null;
  category: string;
  freshness: string | null;
  impact: string | null;
  vietnam_relevance: string | null;
  corroboration: string[];
  verification: string;
  source_file: string;
}

export const CATEGORIES = [
  "Thời sự / Chính sách",
  "Xã hội",
  "Đời sống",
  "Kinh tế",
  "Công nghệ",
  "Khoa học",
  "Tin nóng",
  "Quốc tế",
] as const;

const PUBLISHED_KEYS = ["published_at", "published_utc", "published", "datePublished", "publishedAt", "discovered_at"];

function firstString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return null;
}

function normalizeCategory(value: string): string {
  const v = value.toLowerCase();
  if (/chính sách|thời sự|politics/.test(v)) return "Thời sự / Chính sách";
  if (/kinh tế|economy|finance/.test(v)) return "Kinh tế";
  if (/công nghệ|technology|tech/.test(v)) return "Công nghệ";
  if (/khoa học|science/.test(v)) return "Khoa học";
  if (/xã hội|society/.test(v)) return "Xã hội";
  if (/đời sống|life/.test(v)) return "Đời sống";
  if (/nóng|breaking/.test(v)) return "Tin nóng";
  return "Quốc tế";
}

function extractItems(value: unknown, sourceFile: string): NewsItem[] {
  const rows: unknown[] = Array.isArray(value)
    ? value
    : value && typeof value === "object"
      ? (() => {
          const obj = value as Record<string, unknown>;
          for (const key of ["candidates", "items", "news", "articles", "results"]) {
            if (Array.isArray(obj[key])) return obj[key] as unknown[];
          }
          return [];
        })()
      : [];
  return rows.filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === "object").map((r, i) => {
    const headline =
      firstString(r, ["headline_original", "headline", "title", "event_title", "headline_vi"]) ??
      "(không có tiêu đề)";
    const verification = firstString(r, ["verification_status", "status", "verification"]) ?? "unverified";
    const corroborationList = Array.isArray(r["corroborating_sources"])
      ? r["corroborating_sources"]
      : Array.isArray(r["corroboration"])
        ? r["corroboration"]
        : [];
    const corroboration = (corroborationList as unknown[])
      .map((s) => {
        if (typeof s === "string") return s;
        if (s && typeof s === "object") {
          const obj = s as Record<string, unknown>;
          return firstString(obj, ["publisher", "source", "source_name", "domain", "url", "title"]);
        }
        return null;
      })
      .filter((s): s is string => Boolean(s));
    const originalSource = r["original_source"];
    const sourceName =
      firstString(r, ["source", "publisher", "source_name", "domain"]) ??
      (typeof originalSource === "string"
        ? originalSource
        : originalSource && typeof originalSource === "object"
          ? firstString(originalSource as Record<string, unknown>, ["publisher", "source", "name", "domain"])
          : null);
    const urls = Array.isArray(r["source_urls"]) ? r["source_urls"] : [];
    const firstUrl = typeof urls[0] === "string" ? urls[0] : null;
    return {
      id: firstString(r, ["candidate_id", "event_id", "id"]) ?? `${path.basename(sourceFile)}-${i}`,
      headline,
      headline_vi: firstString(r, ["headline_vi", "headline_vietnamese", "title_vi"]),
      source: sourceName,
      country: firstString(r, ["country"]),
      published_utc: firstString(r, PUBLISHED_KEYS),
      url: firstString(r, ["url", "link", "source_url", "original_url"]) ?? firstUrl,
      category: normalizeCategory(firstString(r, ["category", "topic", "field", "sector", "priority"]) ?? ""),
      freshness: firstString(r, ["freshness", "freshness_score", "recency_score"]),
      impact: firstString(r, ["impact", "impact_level", "relevance_score"]),
      vietnam_relevance: firstString(r, ["vietnam_relevance", "relevance"]),
      corroboration,
      verification,
      source_file: sourceFile,
    };
  });
}

export function listNews(): NewsItem[] {
  const dirs = [path.join(REPO_ROOT, "data", "research"), path.join(REPO_ROOT, "data", "scans")];
  const items: NewsItem[] = [];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dayDir = path.join(dir, entry.name);
      const candidates: string[] = [];
      const direct = path.join(dayDir, "candidates.json");
      if (fs.existsSync(direct)) candidates.push(direct);
      // Scan outputs use data/scans/YYYY-MM-DD/<mode>/candidates.json
      for (const sub of fs.readdirSync(dayDir, { withFileTypes: true })) {
        if (!sub.isDirectory()) continue;
        const nested = path.join(dayDir, sub.name, "candidates.json");
        if (fs.existsSync(nested)) candidates.push(nested);
      }
      for (const file of candidates) {
        try {
          const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
          items.push(...extractItems(parsed, path.relative(REPO_ROOT, file)));
        } catch {
          // Skip malformed research file rather than fabricate data.
        }
      }
    }
  }
  return items.sort((a, b) => {
    const av = a.published_utc ?? "";
    const bv = b.published_utc ?? "";
    return bv.localeCompare(av);
  });
}

export function listResearchFiles(): Array<{ date: string; path: string; count: number; updated: string }> {
  const dir = path.join(REPO_ROOT, "data", "research");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^\d{4}-\d{2}-\d{2}$/.test(e.name))
    .map((e) => {
      const file = path.join(dir, e.name, "candidates.json");
      let count = 0;
      let updated: string | null = null;
      if (fs.existsSync(file)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
          count = Array.isArray(parsed?.candidates) ? parsed.candidates.length : 0;
        } catch {
          count = 0;
        }
        try {
          updated = fs.statSync(file).mtime.toISOString();
        } catch {
          updated = null;
        }
      }
      return {
        date: e.name,
        path: path.relative(REPO_ROOT, file),
        count,
        updated: updated ?? new Date(0).toISOString(),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function readResearch(date: string): Record<string, unknown> | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const file = path.join(REPO_ROOT, "data", "research", date, "candidates.json");
  if (!fs.existsSync(file)) return null;
  let raw: string;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    throw new NewsDataError(`Không đọc được hồ sơ nghiên cứu ${date}: ${(err as Error).message}`);
  }
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch (err) {
    throw new NewsDataError(`Hồ sơ nghiên cứu ${date} không phải JSON hợp lệ: ${(err as Error).message}`);
  }
}

export function listScripts(): Array<{ name: string; path: string; updated: string }> {
  const dir = path.join(REPO_ROOT, "data", "scripts");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const full = path.join(dir, f);
      return { name: f, path: path.relative(REPO_ROOT, full), updated: fs.statSync(full).mtime.toISOString() };
    })
    .sort((a, b) => b.updated.localeCompare(a.updated));
}

export function listStoryboards(): Array<{ name: string; path: string; updated: string }> {
  const dir = path.join(REPO_ROOT, "data", "storyboards");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const full = path.join(dir, f);
      return { name: f, path: path.relative(REPO_ROOT, full), updated: fs.statSync(full).mtime.toISOString() };
    })
    .sort((a, b) => b.updated.localeCompare(a.updated));
}

export function listVideos(): Array<{ name: string; path: string; size: number; updated: string }> {
  const root = path.join(REPO_ROOT, "output");
  const out: Array<{ name: string; path: string; size: number; updated: string }> = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".mp4")) {
        const stat = fs.statSync(full);
        out.push({
          name: entry.name,
          path: path.relative(REPO_ROOT, full),
          size: stat.size,
          updated: stat.mtime.toISOString(),
        });
      }
    }
  };
  walk(root);
  return out.sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 40);
}

export function listSafetyReports(): Array<{ name: string; path: string; date: string; updated: string }> {
  const root = path.join(REPO_ROOT, "reports", "youtube-safety");
  const out: Array<{ name: string; path: string; date: string; updated: string }> = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".md")) {
        out.push({
          name: entry.name,
          path: path.relative(REPO_ROOT, full),
          date: path.basename(path.dirname(full)),
          updated: fs.statSync(full).mtime.toISOString(),
        });
      }
    }
  };
  walk(root);
  return out.sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 40);
}
