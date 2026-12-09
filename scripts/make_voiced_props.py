#!/usr/bin/env python3
"""Build a Remotion props JSON from a storyboard + real voice timings.

The scene timeline is rebuilt from the *audio*, not the written estimate, so
subtitles stay in sync when the narration is longer/shorter than expected.
Original storyboard files are never modified.
"""
import argparse
import copy
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ap = argparse.ArgumentParser()
ap.add_argument("--storyboard", required=True)
ap.add_argument("--voice-json", required=True)
ap.add_argument("--audio-src", required=True, help="path inside remotion/public")
ap.add_argument("--out", required=True)
ap.add_argument("--ticker-snapshot", default=None,
                help="optional data/ticker/YYYY-MM-DD/<story>.json snapshot; attached, never fetched during render")
args = ap.parse_args()

with open(os.path.join(ROOT, args.storyboard), encoding="utf-8") as f:
    props = copy.deepcopy(json.load(f))
with open(os.path.join(ROOT, args.voice_json), encoding="utf-8") as f:
    voice = json.load(f)

by_scene = {t["scene"]: t for t in voice["sceneTimings"]}
for scene in props["scenes"]:
    t = by_scene[scene["scene"]]
    scene["durationSeconds"] = t["durationSeconds"]
    start, end = t["start"], t["end"]
    scene["timeRange"] = f"{start:.2f}-{end:.2f}"

props["totalDurationSeconds"] = voice["durationSeconds"]
props["subtitleSegments"] = voice["segments"]
props["audioSrc"] = args.audio_src

# Attach a frozen ticker snapshot when supplied. Frames read only these values;
# no API/MCP/network call ever happens during Remotion rendering.
if args.ticker_snapshot:
    with open(os.path.join(ROOT, args.ticker_snapshot), encoding="utf-8") as f:
        snap = json.load(f)
    props["tickerItems"] = snap.get("items", [])
    props["tickerMode"] = snap.get("tickerMode")
    props["tickerSnapshotAt"] = snap.get("generatedAt")
    if snap.get("edition") and not props.get("edition"):
        props["edition"] = snap["edition"]

out_path = os.path.join(ROOT, args.out)
os.makedirs(os.path.dirname(out_path), exist_ok=True)
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(props, f, ensure_ascii=False, indent=2)
print(f"props -> {os.path.relpath(out_path, ROOT)}")
print(f"duration={props['totalDurationSeconds']}s scenes={len(props['scenes'])} segments={len(props['subtitleSegments'])}")
