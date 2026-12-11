import { spawn, spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Express } from "express";

export interface ManifestComposition {
  id: string;
  durationInSeconds: number;
  fps: number;
  width: number;
  height: number;
  transparent?: boolean;
}

export async function readRemotionManifest(repoRoot: string): Promise<ManifestComposition[]> {
  const manifestPath = path.join(repoRoot, "remotion", "src", "shots.manifest.json");
  try {
    const raw = await fs.readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ManifestComposition[]) : [];
  } catch {
    return [];
  }
}

export function refreshRemotionRegistry(repoRoot: string): { ok: boolean; error?: string } {
  const res = spawnSync("node", ["scripts/gen-registry.mjs"], {
    cwd: path.join(repoRoot, "remotion"),
    encoding: "utf8",
    timeout: 30_000,
  });
  return { ok: res.status === 0, error: res.status !== 0 ? (res.stderr || res.stdout || "gen-registry failed") : undefined };
}

export function probeMediaFile(filePath: string): { ok: boolean; width?: number; height?: number; fps?: string; durationSec?: number; videoCodec?: string; audioCodec?: string; sizeBytes?: number; error?: string } {
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", filePath], {
    encoding: "utf8",
    timeout: 15_000,
  });
  if (probe.status !== 0) {
    return { ok: false, error: probe.stderr?.trim() || "ffprobe failed" };
  }
  try {
    const json = JSON.parse(probe.stdout) as { format?: { size?: string; duration?: string }; streams?: Array<Record<string, any>> };
    const streams = json.streams ?? [];
    const video = streams.find((s) => s.codec_type === "video");
    const audio = streams.find((s) => s.codec_type === "audio");
    return {
      ok: !!video,
      width: typeof video?.width === "number" ? video.width : undefined,
      height: typeof video?.height === "number" ? video.height : undefined,
      fps: typeof video?.r_frame_rate === "string" ? video.r_frame_rate : undefined,
      durationSec: json.format?.duration ? Number(json.format.duration) : undefined,
      videoCodec: typeof video?.codec_name === "string" ? video.codec_name : undefined,
      audioCodec: typeof audio?.codec_name === "string" ? audio.codec_name : undefined,
      sizeBytes: json.format?.size ? Number(json.format.size) : undefined,
    };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

export function spawnRemotionSingleRender(params: {
  repoRoot: string;
  compositionId: string;
  outputPath: string;
  scale?: number;
  audioPath?: string;
}) {
  const args = [
    "scripts/render-one.mjs",
    `--id=${params.compositionId}`,
    `--out=${params.outputPath}`,
    `--scale=${params.scale ?? 1}`,
  ];
  if (params.audioPath) args.push(`--audio=${params.audioPath}`);
  return spawn("node", args, {
    cwd: path.join(params.repoRoot, "remotion"),
    env: { ...process.env },
    stdio: ["ignore", "pipe", "pipe"],
    detached: process.platform !== "win32",
  });
}

export function registerRemotionRoutes(app: Express, repoRoot: string) {
  app.get("/api/remotion/compositions", async (_req, res, next) => {
    try {
      const compositions = await readRemotionManifest(repoRoot);
      res.json({ compositions, source: "remotion/src/shots.manifest.json" });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/remotion/registry/refresh", async (_req, res, next) => {
    try {
      const result = refreshRemotionRegistry(repoRoot);
      if (!result.ok) {
        res.status(500).json({ error: result.error });
        return;
      }
      const compositions = await readRemotionManifest(repoRoot);
      res.json({ ok: true, count: compositions.length, compositions });
    } catch (error) {
      next(error);
    }
  });
}
