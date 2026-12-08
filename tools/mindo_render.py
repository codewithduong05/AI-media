#!/usr/bin/env python3
"""Render a job's composition and mux its local narration into one MP4.

Uses the installed Remotion renderer via scripts/render-all.mjs (no version change),
then FFmpeg to mux narration.wav (AAC 192k) as the single continuous audio track.
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(cmd, cwd=None):
    subprocess.run(cmd, check=True, cwd=cwd)


def probe(path, entries):
    return subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", entries,
         "-of", "default=nw=1:nk=1", path]).decode().strip()


def main():
    job = sys.argv[1]
    base = os.path.join(ROOT, "jobs", job)
    tl = json.load(open(os.path.join(base, "05-timeline", "timeline.json"), encoding="utf-8"))
    cid = tl["composition_id"]
    rem = os.path.join(ROOT, "remotion")
    silent = os.path.join(rem, "out", f"{cid}.mp4")
    narration = os.path.join(base, "03-tts", "narration.wav")
    final_dir = os.path.join(base, "06-render")
    os.makedirs(final_dir, exist_ok=True)
    final = os.path.join(final_dir, f"{cid}.mp4")

    if os.path.exists(final) and os.path.getsize(final) > 100000:
        print(f"using existing render {os.path.relpath(final, ROOT)}", flush=True)
    else:
        print(f"rendering {cid} ...", flush=True)
        run(["node", "scripts/render-all.mjs", cid, "--scale=1"], cwd=rem)
        print(f"muxing narration -> {os.path.relpath(final, ROOT)}", flush=True)
        run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", narration,
             "-map", "0:v:0", "-map", "1:a:0",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-shortest", "-movflags", "+faststart", final])

    def stream_probe(select, entry):
        return subprocess.check_output(
            ["ffprobe", "-v", "error", "-select_streams", select,
             "-show_entries", f"stream={entry}", "-of", "default=nw=1:nk=1", final]
        ).decode().strip()

    vdur = probe(final, "format=duration")
    vcodec = stream_probe("v:0", "codec_name")
    acodec = stream_probe("a:0", "codec_name")
    info = {"composition_id": cid, "rendition": os.path.relpath(final, ROOT),
            "duration_seconds": float(vdur), "video_codec": vcodec,
            "audio_codec": acodec, "resolution": "1080x1920", "fps": 30,
            "narration": os.path.relpath(narration, ROOT),
            "render_status": "rendered"}
    with open(os.path.join(base, "06-render", "render-info.json"), "w", encoding="utf-8") as f:
        json.dump(info, f, indent=2)
    print(json.dumps(info), flush=True)


if __name__ == "__main__":
    main()
