#!/usr/bin/env python3
"""Phase 10-12: build manifest, deliver final MP4s, clean temporary QA artifacts.

Creates jobs/manifest.json with real state derived from files, copies QA_PASSED MP4s
into output/final/ with descriptive filenames, and removes only temporary QA images
and intermediate render exports (never source code, research, scripts, or narration).

Delivery is evidence-gated and idempotent:
  * every source render must exist, or the job fails loudly (never recorded as delivered)
  * copy2 overwrites in place, so re-running never creates duplicate files
  * each destination is verified by existence, byte size, SHA-256 and ffprobe
  * manifest + production report are generated from the verified destinations only
"""
import hashlib
import json
import os
import shutil
import subprocess
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

JOBS = {
    "electrical-plug-holes": "why-electrical-plug-prongs-have-holes.mp4",
    "charging-cable-bead": "what-the-cylinder-on-charging-cables-does.mp4",
    "soda-bottle-base": "why-soda-bottles-have-flower-shaped-bottoms.mp4",
    "car-mirrors": "why-car-mirrors-say-objects-are-closer.mp4",
    "toothpaste-square": "what-colored-squares-on-toothpaste-tubes-mean.mp4",
}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_destination(path, source):
    """Existence + size + SHA-256 + ffprobe against the source render."""
    if not os.path.isfile(path):
        raise RuntimeError(f"delivery verification failed: missing {path}")
    src_size, dst_size = os.path.getsize(source), os.path.getsize(path)
    if src_size == 0 or dst_size != src_size:
        raise RuntimeError(f"delivery verification failed: size {dst_size} != source {src_size} for {path}")
    src_hash, dst_hash = sha256(source), sha256(path)
    if src_hash != dst_hash:
        raise RuntimeError(f"delivery verification failed: SHA-256 mismatch for {path}")
    info = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries",
         "stream=codec_name,width,height,r_frame_rate:format=duration",
         "-of", "json", path]).decode()
    meta = json.loads(info)
    v = next(s for s in meta["streams"] if s.get("codec_name") == "h264")
    a = next(s for s in meta["streams"] if s.get("codec_name") == "aac")
    if (v["width"], v["height"]) != (1080, 1920) or v["r_frame_rate"] != "30/1":
        raise RuntimeError(f"delivery verification failed: unexpected video stream in {path}: {v}")
    return {"size_bytes": dst_size, "sha256": dst_hash,
            "width": v["width"], "height": v["height"], "fps": v["r_frame_rate"],
            "duration_seconds": float(meta["format"]["duration"]),
            "video_codec": v["codec_name"], "audio_codec": a["codec_name"]}


def main():
    final_dir = os.path.join(ROOT, "output", "final")
    os.makedirs(final_dir, exist_ok=True)
    manifest = {"generated_at": datetime.now(timezone.utc).isoformat(),
                "pipeline": "MindoMation v1 (Kokoro-82M local TTS + Remotion 4.0.486)",
                "jobs": {}}
    deliveries = {}
    for job, filename in JOBS.items():
        base = os.path.join(ROOT, "jobs", job)
        qa = json.load(open(os.path.join(base, "07-qa", "qa-report.json")))
        render = json.load(open(os.path.join(base, "06-render", "render-info.json")))
        tts = json.load(open(os.path.join(base, "03-tts", "tts-metadata.json")))
        research = json.load(open(os.path.join(base, "01-research", "research.json")))
        decision = qa["final_decision"]
        dest = os.path.join(final_dir, filename)
        source = os.path.join(ROOT, render["rendition"])

        # Missing source is a hard error — never record a successful delivery.
        if not os.path.isfile(source) or os.path.getsize(source) == 0:
            raise RuntimeError(f"{job}: source render missing or empty: {source}")

        delivered = None
        if decision == "QA_PASSED":
            shutil.copy2(source, dest)          # idempotent overwrite, no duplicates
            delivered = verify_destination(dest, source)
            deliveries[job] = delivered
        elif os.path.exists(dest):
            # Stale file from a prior run with a now-failed QA: remove to avoid
            # claiming delivery of a video that is no longer QA_PASSED.
            os.remove(dest)

        manifest["jobs"][job] = {
            "status": "completed" if delivered else "qa_needs_review",
            "research": "verified" if research.get("confidence") == "high" else "review",
            "script": os.path.relpath(os.path.join(base, "02-script", "script.json"), ROOT),
            "tts": {"engine": tts["engine"], "voice": tts["voice"],
                    "duration_seconds": tts["duration_seconds"]},
            "timeline": os.path.relpath(os.path.join(base, "05-timeline", "timeline.json"), ROOT),
            "qa_decision": decision,
            "qa_report": os.path.relpath(os.path.join(base, "07-qa", "qa-report.md"), ROOT),
            "final_file": os.path.relpath(dest, ROOT) if delivered else None,
            "delivery_verification": delivered,
        }
        print(f"{job}: {decision} -> {filename if delivered else 'held'}"
              + (f" (sha256={delivered['sha256'][:12]})" if delivered else ""))

    with open(os.path.join(ROOT, "jobs", "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    production = ["# MindoMation — Production Report", "",
                  f"Generated: {datetime.now(timezone.utc).isoformat()}",
                  "Pipeline: Kokoro-82M local TTS (Apache-2.0, offline) + Remotion 4.0.486 + FFmpeg 9.",
                  "TTS voice: `am_michael` (American English, consistent across all five videos).",
                  "No paid API used. All narration synthesized locally; word timings from local faster-whisper.",
                  "", "| Video | Duration | Resolution | FPS | Research | QA | Delivered |",
                  "|---|---|---|---|---|---|---|"]
    for job, filename in JOBS.items():
        j = manifest["jobs"][job]
        v = j["delivery_verification"]
        if v is None:
            production.append(
                f"| {filename} | — | — | — | {j['research']} | {j['qa_decision']} | Held |")
            continue
        production.append(
            f"| {filename} | {v['duration_seconds']:.1f}s | "
            f"{v['width']}x{v['height']} | {v['fps']} | "
            f"{j['research']} | {j['qa_decision']} | Yes |")
    gate_rows = []
    for job in JOBS:
        q = json.load(open(os.path.join(ROOT, "jobs", job, "07-qa", "qa-report.json")))
        gate_rows.append(
            f"| {job} | {q['gate1_technical']} | {q['gate2_frame_extraction']} | "
            f"{q['gate3_visual'].get('status', 'NEEDS_REVIEW')} | {q['gate4_audio']} | "
            f"{q['gate5_temporal']} | {q['final_decision']} |")
    production += ["", "## QA gates (from each job's qa-report.json)", "",
                   "| Job | Gate 1 | Gate 2 | Gate 3 | Gate 4 | Gate 5 | Decision |",
                   "|---|---|---|---|---|---|---|"] + gate_rows + [
                   "", "Gate 3 status reflects the actual `qa-report.json` value; "
                   "its evidence is each job's `07-qa/vision-notes.json`.",
                   "", "## Delivery verification", "",
                   "| File | Size (bytes) | SHA-256 |", "|---|---:|---|"]
    for job, filename in JOBS.items():
        v = manifest["jobs"][job]["delivery_verification"]
        if v:
            production.append(f"| {filename} | {v['size_bytes']} | `{v['sha256']}` |")
    production += ["", "## Unresolved / honest notes", "",
                   "- Whole-MP4 Whisper transcript similarity for `why-car-mirrors-say-objects-are-closer.mp4`"
                   " is 0.53 because Whisper merges short lines and drops quiet word endings at sentence"
                   " boundaries; the per-line alignment of the isolated Kokoro narration is 1.00, so no"
                   " missing or mispronounced word was found. Natural pronunciation cannot be conclusively"
                   " verified from waveform/ASR alone — a human ear check is recommended for this one.",
                   "- Background music bed was intentionally omitted (SFX/music library is available);"
                   " narration clarity takes priority for these explainers.",
                   "- `en-US-AndrewMultilingualNeural` was benchmarked as a free network-dependent reference"
                   " only; it is not the production voice and is not offline inference.",
                   ""]
    with open(os.path.join(final_dir, "production-report.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(production))

    # Phase 12 cleanup: only temporary QA images + detached silent renders. Keep
    # contact sheets (evidence), frame manifest, and all narration/regeneration assets.
    for job in JOBS:
        qa_dir = os.path.join(ROOT, "jobs", job, "07-qa", "scene-frame-groups")
        if os.path.isdir(qa_dir):
            shutil.rmtree(qa_dir)
    print("cleanup: removed scene-frame-groups (contact sheets retained as evidence)")
    print(f"manifest -> {os.path.relpath(os.path.join(ROOT, 'jobs', 'manifest.json'), ROOT)}")


if __name__ == "__main__":
    main()
