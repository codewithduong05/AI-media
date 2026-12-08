#!/usr/bin/env python3
"""Derive timeline.json from the ACTUAL generated narration (Phase 6).

Reads the job's retimed vo.gen.ts (word times aligned to the Kokoro narration) and
produces an explicit frame timeline for the audio-driven Remotion composition.
Scene boundaries fall between narration lines (never cutting a spoken phrase).
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30


def parse_vo(path):
    lines = []
    pat = re.compile(r"\{ text: '((?:\\.|[^'])*)', start: ([\d.]+), end: ([\d.]+)")
    for m in pat.finditer(open(path, encoding="utf-8").read()):
        txt = m.group(1).replace("\\'", "'").replace("\\\\", "\\")
        lines.append({"text": txt, "start": float(m.group(2)), "end": float(m.group(3))})
    return lines


def main():
    job = sys.argv[1]
    base = os.path.join(ROOT, "jobs", job)
    vo = parse_vo(os.path.join(base, "03-tts", "vo-retimed.ts"))
    config_path = os.path.join(ROOT, "remotion", "src", "shots", f"minddo-{job}")
    tsx = [f for f in os.listdir(config_path) if f.endswith(".tsx")][0]
    code = open(os.path.join(config_path, tsx), encoding="utf-8").read()
    comp_id = re.search(r"id: '([^']+)'", code).group(1)
    secs = int(re.search(r"durationInSeconds: (\d+)", code).group(1))

    scenes = []
    for i, line in enumerate(vo):
        s = int(line["start"] * FPS)
        e = int((line["end"] + (0.06 if i < len(vo) - 1 else 0.5)) * FPS)
        scenes.append({
            "id": f"scene-{i+1:02d}",
            "startFrame": s,
            "durationFrames": max(1, e - s),
            "component": "ObjectReveal" if i in (0, 5) else "ScienceDiagram",
            "narration": line["text"],
            "narration_segment": f"vo[{i}]",
            "startSeconds": round(line["start"], 3),
            "endSeconds": round(line["end"], 3),
        })
    doc = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "composition_id": comp_id,
        "duration_seconds": secs,
        "duration_frames": secs * FPS,
        "audio_source": os.path.relpath(os.path.join(base, "03-tts", "narration.wav"), ROOT),
        "audio_duration_seconds": round(vo[-1]["end"], 3),
        "timing_source": "faster-whisper word alignment of locally generated Kokoro-82M narration",
        "scenes": scenes,
    }
    out = os.path.join(base, "05-timeline", "timeline.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=2)
    print(f"{job}: {len(scenes)} scenes, {secs}s, {secs*FPS} frames -> {os.path.relpath(out, ROOT)}")


if __name__ == "__main__":
    main()
