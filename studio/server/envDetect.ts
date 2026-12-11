import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

export interface DetectedEnvironment {
  detectedAt: string;
  node: { available: boolean; version?: string };
  python: { available: boolean; path?: string; version?: string };
  ttsPython: { available: boolean; path?: string; hasFasterWhisper: boolean };
  ttsScript: { available: boolean; path?: string; voiceName: string; speed: number };
  vieneuWrapper: { available: boolean; path?: string };
  ffmpeg: { available: boolean; path?: string; version?: string };
  ffprobe: { available: boolean; path?: string };
  remotion: { available: boolean; path?: string };
  ollama: { available: boolean; version?: string };
  opencode: { available: boolean; version?: string };
}

async function exists(filePath: string): Promise<boolean> {
  if (!filePath) return false;
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function checkCmd(cmd: string, args: string[] = ["--version"]): { available: boolean; version?: string; path?: string } {
  const res = spawnSync(cmd, args, { encoding: "utf8", timeout: 3000, windowsHide: true });
  if (res.error || (res.status !== 0 && res.status !== null)) return { available: false };
  const line = `${res.stdout ?? ""}${res.stderr ?? ""}`.split(/\r?\n/).map((l) => l.trim()).find(Boolean);
  const which = process.platform === "win32" ? undefined : spawnSync("which", [cmd], { encoding: "utf8", timeout: 1500 }).stdout?.trim();
  return { available: true, version: line?.slice(0, 120), path: which || cmd };
}

function checkPythonModule(pythonBin: string, mod: string): boolean {
  const res = spawnSync(pythonBin, ["-c", `import ${mod}`], { encoding: "utf8", timeout: 8000, windowsHide: true });
  return res.status === 0;
}

export async function detectLocalEnvironment(repoRoot: string): Promise<DetectedEnvironment> {
  const voiceCfgText = await fs.readFile(path.join(repoRoot, "tools", "voice_config.py"), "utf8").catch(() => "");
  const cfgPython = voiceCfgText.match(/TTS_PYTHON\s*=\s*os\.environ\.get\([^,]+,\s*["']([^"']+)["']/)?.[1];
  const cfgScript = voiceCfgText.match(/TTS_SCRIPT\s*=\s*os\.environ\.get\([^,]+,\s*["']([^"']+)["']/)?.[1];
  const voiceName = voiceCfgText.match(/VOICE_NAME\s*=\s*["']([^"']+)["']/)?.[1] ?? "Hải Đăng";
  const speed = Number(voiceCfgText.match(/DEFAULT_SPEED\s*=\s*([0-9.]+)/)?.[1] ?? "1.05");

  const node = checkCmd("node");
  const sysPython = checkCmd("python3");
  const ffmpeg = checkCmd("ffmpeg", ["-version"]);
  const ffprobe = checkCmd("ffprobe", ["-version"]);
  const ollama = checkCmd("ollama", ["--version"]);
  const opencode = checkCmd("opencode", ["--version"]);

  const pythonCandidates = [
    process.env.SHORTS_TTS_PYTHON,
    cfgPython,
    path.join(os.homedir(), ".pyenv", "versions", "tts-env", "bin", "python"),
    sysPython.path,
  ].filter((v): v is string => Boolean(v));

  let ttsPythonPath: string | undefined;
  let hasFasterWhisper = false;
  for (const cand of pythonCandidates) {
    if (await exists(cand)) {
      const fw = checkPythonModule(cand, "faster_whisper");
      if (!ttsPythonPath || fw) {
        ttsPythonPath = cand;
        hasFasterWhisper = fw;
        if (fw) break;
      }
    }
  }

  const scriptCandidates = [
    process.env.SHORTS_TTS_SCRIPT,
    cfgScript,
    path.join(os.homedir(), "Desktop", "2026", "yt", "a.py"),
  ].filter((v): v is string => Boolean(v));

  let ttsScriptPath: string | undefined;
  for (const cand of scriptCandidates) {
    if (await exists(cand)) {
      ttsScriptPath = cand;
      break;
    }
  }

  const wrapperPath = path.join(repoRoot, "tools", "gen_voice_vieneu.py");
  const wrapperOk = await exists(wrapperPath);
  const remotionBin = path.join(repoRoot, "remotion", "node_modules", ".bin", "remotion");
  const remotionOk = await exists(remotionBin);

  const detected: DetectedEnvironment = {
    detectedAt: new Date().toISOString(),
    node: { available: node.available, version: node.version },
    python: { available: sysPython.available, path: sysPython.path, version: sysPython.version },
    ttsPython: { available: Boolean(ttsPythonPath), path: ttsPythonPath, hasFasterWhisper },
    ttsScript: { available: Boolean(ttsScriptPath), path: ttsScriptPath, voiceName, speed },
    vieneuWrapper: { available: wrapperOk, path: wrapperOk ? wrapperPath : undefined },
    ffmpeg: { available: ffmpeg.available, path: ffmpeg.path, version: ffmpeg.version },
    ffprobe: { available: ffprobe.available, path: ffprobe.path },
    remotion: { available: remotionOk, path: remotionOk ? remotionBin : undefined },
    ollama: { available: ollama.available, version: ollama.version },
    opencode: { available: opencode.available, version: opencode.version },
  };

  const outFile = path.join(repoRoot, "studio", ".data", "env-detected.json");
  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(outFile, `${JSON.stringify(detected, null, 2)}\n`, "utf8").catch(() => {});
  return detected;
}
