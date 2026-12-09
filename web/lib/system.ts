import "server-only";

import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { REPO_ROOT } from "./allowlist";
import type { SystemSnapshot } from "./types";

const USER_SNAPSHOT: Record<string, "connected" | "error" | "disabled"> = {
  context7: "connected",
  "ddg-search": "connected",
  duckduckgo: "connected",
  exa: "connected",
  fetch: "connected",
  firecrawl: "connected",
  "free-search": "connected",
  "news-images": "connected",
  "rss-vietnam": "connected",
  tinyfish: "connected",
  openverse: "error",
  playwright: "disabled",
  youtube: "disabled",
};

function parseConfiguredMcp(): Array<{ name: string; transport: "local" | "remote"; enabled: boolean }> {
  const configPath = path.join(REPO_ROOT, "opencode.jsonc");
  try {
    const raw = fs.readFileSync(configPath, "utf8");
    // Strip JSONC comments only; never log or expose values.
    const json = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ""));
    const servers = json?.mcp?.servers ?? {};
    return Object.entries(servers).map(([name, value]) => {
      const v = value as { type?: string; disabled?: boolean; enabled?: boolean };
      return {
        name,
        transport: v.type === "remote" ? "remote" : "local",
        enabled: !(v.disabled === true) && !(v.enabled === false),
      };
    });
  } catch {
    return [];
  }
}

function groupOf(name: string): string {
  if (name.includes("rss") || name.includes("news")) return "Tin tức";
  if (name.includes("search") || name.includes("duck") || name.includes("exa") || name.includes("firecrawl"))
    return "Tìm kiếm & thu thập";
  if (name.includes("fetch") || name.includes("tinyfish")) return "Trích xuất";
  if (name.includes("context7")) return "Tài liệu";
  if (name.includes("openverse") || name.includes("image")) return "Hình ảnh";
  if (name.includes("playwright")) return "Browser";
  if (name.includes("youtube")) return "YouTube";
  return "Khác";
}

function probePort(port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (ok: boolean) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(1200);
    socket.on("connect", () => done(true));
    socket.on("timeout", () => done(false));
    socket.on("error", () => done(false));
  });
}

export async function systemSnapshot(): Promise<SystemSnapshot> {
  const configured = parseConfiguredMcp();
  const known = new Set(configured.map((s) => s.name));
  const allNames = Array.from(new Set([...known, ...Object.keys(USER_SNAPSHOT)])).sort();
  const checkedAt = new Date().toISOString();
  const port = Number(process.env.OPENCODE_PORT ?? 49374);
  const opencodeUp = await probePort(port, "127.0.0.1");

  return {
    checked_at: checkedAt,
    runner: "online",
    opencode: {
      status: opencodeUp ? "online" : "offline",
      port: opencodeUp ? port : null,
      auth_required: true,
    },
    mcp: allNames.map((name) => {
      const cfg = configured.find((s) => s.name === name);
      const snap = USER_SNAPSHOT[name];
      const status: SystemSnapshot["mcp"][number]["status"] =
        snap === "disabled" || (cfg && !cfg.enabled)
          ? "disabled"
          : snap === "error"
            ? "error"
            : cfg
              ? "unknown"
              : snap === "connected"
                ? "unknown"
                : "unknown";
      return {
        name,
        group: groupOf(name),
        transport: cfg?.transport ?? "local",
        configured: Boolean(cfg),
        enabled: cfg ? cfg.enabled : snap !== "disabled",
        status,
        user_snapshot_status: snap ?? "connected",
        last_checked: null,
        last_error: null,
        health_endpoint: false,
      };
    }),
    resources: {
      memory_pressure: null,
      heavy_processes: 0,
      note: "Chưa kiểm tra realtime. Không tự kill process hoặc purge RAM.",
    },
    flags: {
      youtube_enabled: process.env.YOUTUBE_ENABLED === "true",
      render_concurrency: 1,
    },
  };
}
