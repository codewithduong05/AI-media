#!/usr/bin/env python3
"""Thin driver: generate narration for a job from its script.json using gen_voice_mindo.

Bridges the research-approved script.json (which contains accuracy edits) into the
Kokoro TTS studio. Writes a temporary vo file in the job dir, calls gen_voice_mindo,
then stores retimed vo lines in the job's 03-tts folder for timeline generation.
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    job = sys.argv[1]
    voice = sys.argv[2] if len(sys.argv) > 2 else "am_michael"
    speed = 0.82  # matches the 44s beat plan of the existing compositions (~42s speech)
    for a in sys.argv[3:]:
        if a.startswith("--speed="):
            speed = float(a.split("=", 1)[1])
    force = "--force" in sys.argv
    base = os.path.join(ROOT, "jobs", job)
    script = json.load(open(os.path.join(base, "02-script", "script.json"), encoding="utf-8"))
    vo_path = os.path.join(base, "03-tts", "vo-source.ts")
    lines = ["import type { VoLine } from '../../lib/shorts';", "export const VO: VoLine[] = ["]
    for i, seg in enumerate(script["narration_segments"]):
        txt = seg["text"].replace("\\", "\\\\").replace("'", "\\'")
        lines.append(f"  {{ text: '{txt}', start: {seg['start']}, end: {seg['end']}, words: [] }},")
    lines.append("];")
    os.makedirs(os.path.dirname(vo_path), exist_ok=True)
    open(vo_path, "w", encoding="utf-8").write("\n".join(lines))

    py = sys.executable
    cmd = [py, os.path.join(ROOT, "tools", "gen_voice_mindo.py"),
           "--vo", vo_path, "--out", os.path.join(base, "03-tts"),
           "--voice", voice, "--speed", str(speed),
           "--emit-ts", os.path.join(base, "03-tts", "vo-retimed.ts")]
    if force:
        cmd.append("--force")
    subprocess.run(cmd, check=True)

    meta = json.load(open(os.path.join(base, "03-tts", "tts-metadata.json"), encoding="utf-8"))
    print(f"DONE {job}: {meta['duration_seconds']}s, voice={voice}, engine={meta['engine']}")


if __name__ == "__main__":
    main()
