#!/usr/bin/env python3
"""Deterministic technical QA for videos produced by Local Studio.

This tool intentionally does not make semantic claims about the story or visual
quality. It produces machine-readable evidence and sampled frames for a later
review stage. Requires FFprobe; FFmpeg checks are reported as NEEDS_REVIEW when
FFmpeg is unavailable.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]

try:
    PIPELINE_CONFIG = json.loads((ROOT / "config" / "pipeline.json").read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError):
    PIPELINE_CONFIG = {}
PROFILE = PIPELINE_CONFIG.get("profiles", {}).get("shorts-9x16", {})
TARGET_WIDTH = int(PROFILE.get("width", 1080))
TARGET_HEIGHT = int(PROFILE.get("height", 1920))
TARGET_FPS = float(PROFILE.get("fps", 30))
MIN_RUNTIME = float(PROFILE.get("minimumRuntimeSeconds", 30))
MAX_RUNTIME = float(PROFILE.get("maximumRuntimeSeconds", 60))
TRUE_PEAK_LIMIT = float(PIPELINE_CONFIG.get("quality", {}).get("audioTruePeakLimitDbtp", -1.0))


def run(command: list[str], timeout: int = 180) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, capture_output=True, text=True, timeout=timeout, check=False)


def fraction(value: str | None) -> float | None:
    if not value or value in {"N/A", "0/0"}:
        return None
    try:
        if "/" in value:
            numerator, denominator = value.split("/", 1)
            denominator_value = float(denominator)
            return float(numerator) / denominator_value if denominator_value else None
        return float(value)
    except (TypeError, ValueError, ZeroDivisionError):
        return None


def check(check_id: str, result: str, evidence: str, *, severity: str = "info", fix: str = "") -> dict[str, str]:
    item = {"check_id": check_id, "result": result, "severity": severity, "evidence": evidence}
    if fix:
        item["recommended_fix"] = fix
    item["automatic_repair"] = "possible" if check_id in {"video_decode", "duration", "frame_rate", "resolution"} else "not_safe_to_automate"
    return item


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def sample_frames(video: Path, evidence_dir: Path, duration: float) -> list[str]:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg was not found on PATH")
    evidence_dir.mkdir(parents=True, exist_ok=True)
    points = sorted({max(0.1, duration * ratio) for ratio in (0.05, 0.25, 0.5, 0.75, 0.95)})
    files: list[str] = []
    for index, point in enumerate(points, start=1):
        target = evidence_dir / f"frame-{index:02d}-{point:.2f}s.jpg"
        result = run([ffmpeg, "-hide_banner", "-loglevel", "error", "-ss", f"{point:.3f}", "-i", str(video), "-frames:v", "1", "-q:v", "3", str(target)], timeout=90)
        if result.returncode != 0 or not target.exists() or target.stat().st_size == 0:
            raise RuntimeError((result.stderr or "frame extraction failed").strip()[:400])
        files.append(target.relative_to(ROOT).as_posix() if target.is_relative_to(ROOT) else str(target))
    return files


def inspect_video(video: Path, target_runtime: float, report_dir: Path, sample: bool = True) -> dict[str, Any]:
    checks: list[dict[str, str]] = []
    metrics: dict[str, Any] = {}
    evidence_files: list[str] = []
    ffprobe = shutil.which("ffprobe")
    ffmpeg = shutil.which("ffmpeg")

    if not video.is_file() or video.stat().st_size == 0:
        checks.append(check("video_file", "FAIL", f"Missing or empty video: {video}", severity="critical", fix="Render the video again and confirm the output path."))
        return {"checks": checks, "metrics": metrics, "evidence_files": evidence_files, "video_sha256": None}
    checks.append(check("video_file", "PASS", f"File exists; {video.stat().st_size} bytes."))
    video_hash = sha256(video)
    metrics["video_sha256"] = video_hash

    if not ffprobe:
        checks.append(check("ffprobe_available", "FAIL", "ffprobe was not found on PATH.", severity="critical", fix="Install FFmpeg, which provides ffprobe."))
        return {"checks": checks, "metrics": metrics, "evidence_files": evidence_files, "video_sha256": video_hash}

    probe = run([ffprobe, "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)], timeout=60)
    if probe.returncode != 0:
        checks.append(check("ffprobe_parse", "FAIL", (probe.stderr or "ffprobe could not parse the file").strip()[:500], severity="critical", fix="Render a new MP4 and check for incomplete output."))
        return {"checks": checks, "metrics": metrics, "evidence_files": evidence_files, "video_sha256": video_hash}
    try:
        metadata = json.loads(probe.stdout)
    except json.JSONDecodeError as error:
        checks.append(check("ffprobe_parse", "FAIL", f"Invalid ffprobe JSON: {error}", severity="critical"))
        return {"checks": checks, "metrics": metrics, "evidence_files": evidence_files, "video_sha256": video_hash}

    streams = metadata.get("streams", [])
    video_stream = next((stream for stream in streams if stream.get("codec_type") == "video"), None)
    audio_stream = next((stream for stream in streams if stream.get("codec_type") == "audio"), None)
    duration = fraction(str(metadata.get("format", {}).get("duration", "")))
    metrics.update({
        "duration_seconds": duration,
        "video_codec": video_stream.get("codec_name") if video_stream else None,
        "width": video_stream.get("width") if video_stream else None,
        "height": video_stream.get("height") if video_stream else None,
        "frame_rate": video_stream.get("avg_frame_rate") if video_stream else None,
        "audio_codec": audio_stream.get("codec_name") if audio_stream else None,
        "audio_channels": audio_stream.get("channels") if audio_stream else None,
    })

    if not video_stream:
        checks.append(check("video_stream", "FAIL", "No video stream was found.", severity="critical", fix="Render the composition as an MP4 with a video track."))
    else:
        video_codec = video_stream.get("codec_name")
        checks.append(check("video_codec", "PASS" if video_codec == "h264" else "FAIL", f"Observed {video_codec or 'unknown'}; MP4 delivery target is H.264.", severity="critical" if video_codec != "h264" else "info", fix="Render or transcode the final MP4 video stream as H.264." if video_codec != "h264" else ""))
        width, height = video_stream.get("width"), video_stream.get("height")
        checks.append(check("resolution", "PASS" if (width, height) == (TARGET_WIDTH, TARGET_HEIGHT) else "FAIL", f"Observed {width}x{height}; target is {TARGET_WIDTH}x{TARGET_HEIGHT}.", severity="critical" if (width, height) != (TARGET_WIDTH, TARGET_HEIGHT) else "info", fix="Render with the configured vertical Shorts composition profile." if (width, height) != (TARGET_WIDTH, TARGET_HEIGHT) else ""))
        fps = fraction(video_stream.get("avg_frame_rate") or video_stream.get("r_frame_rate"))
        checks.append(check("frame_rate", "PASS" if fps is not None and abs(fps - TARGET_FPS) < 0.01 else "FAIL", f"Observed {fps if fps is not None else 'unknown'} fps; target is {TARGET_FPS:g} fps.", severity="critical" if fps is None or abs(fps - TARGET_FPS) >= 0.01 else "info", fix=f"Render at {TARGET_FPS:g} FPS." if fps is None or abs(fps - TARGET_FPS) >= 0.01 else ""))

    if duration is None:
        checks.append(check("duration", "FAIL", "The container duration is missing or invalid.", severity="critical"))
    else:
        within_range = MIN_RUNTIME <= duration <= MAX_RUNTIME
        target_delta = abs(duration - target_runtime)
        checks.append(check("duration", "PASS" if within_range else "FAIL", f"Measured {duration:.3f}s; target {target_runtime:.1f}s; allowed range {MIN_RUNTIME:g}–{MAX_RUNTIME:g}s.", severity="critical" if not within_range else "info", fix=f"Align narration and timeline to a {MIN_RUNTIME:g}–{MAX_RUNTIME:g} second runtime." if not within_range else ""))
        if target_delta > 10 and within_range:
            checks.append(check("target_runtime_deviation", "NEEDS_REVIEW", f"Render differs from requested runtime by {target_delta:.1f}s."))

    checks.append(check("audio_stream", "PASS" if audio_stream else "FAIL", "Audio stream present." if audio_stream else "No audio stream was found.", severity="critical" if not audio_stream else "info", fix="Add the measured narration track and rerender." if not audio_stream else ""))
    if audio_stream:
        audio_codec = audio_stream.get("codec_name")
        checks.append(check("audio_codec", "PASS" if audio_codec == "aac" else "FAIL", f"Observed {audio_codec or 'unknown'}; MP4 delivery target is AAC.", severity="critical" if audio_codec != "aac" else "info", fix="Encode the final MP4 audio stream as AAC." if audio_codec != "aac" else ""))

    if ffmpeg:
        decoded = run([ffmpeg, "-hide_banner", "-v", "error", "-xerror", "-i", str(video), "-f", "null", "-"], timeout=300)
        decode_evidence = "Full-file decode completed without FFmpeg errors." if decoded.returncode == 0 else (decoded.stderr or "FFmpeg decode returned an error.").strip()[:600]
        checks.append(check("video_decode", "PASS" if decoded.returncode == 0 else "FAIL", decode_evidence, severity="critical" if decoded.returncode else "info", fix="Rerender; inspect the first FFmpeg decode error." if decoded.returncode else ""))

        if audio_stream:
            loudness = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(video), "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"], timeout=180)
            loudness_json = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", loudness.stderr, flags=re.DOTALL)
            if loudness.returncode == 0 and loudness_json:
                try:
                    measured = json.loads(loudness_json[-1])
                    integrated = float(measured["input_i"])
                    true_peak = float(measured["input_tp"])
                    metrics["integrated_loudness_lufs"] = integrated
                    metrics["true_peak_dbtp"] = true_peak
                    peak_ok = true_peak <= TRUE_PEAK_LIMIT
                    loudness_ok = -24.0 <= integrated <= -13.0
                    checks.append(check("audio_true_peak", "PASS" if peak_ok else "FAIL", f"Measured {true_peak:.2f} dBTP; ceiling is {TRUE_PEAK_LIMIT:.2f} dBTP.", severity="critical" if not peak_ok else "info", fix="Reduce gain or adjust the mix and rerun loudness QA." if not peak_ok else ""))
                    checks.append(check("audio_loudness", "PASS" if loudness_ok else "NEEDS_REVIEW", f"Measured {integrated:.2f} LUFS integrated; typical spoken target is near -16 LUFS."))
                except (KeyError, TypeError, ValueError, json.JSONDecodeError):
                    checks.append(check("audio_loudness", "NEEDS_REVIEW", "FFmpeg returned loudness output that could not be parsed."))
            else:
                checks.append(check("audio_loudness", "NEEDS_REVIEW", (loudness.stderr or "Loudness measurement is unavailable.").strip()[-500:]))

            silence = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(video), "-vn", "-af", "silencedetect=noise=-42dB:d=1", "-f", "null", "-"], timeout=180)
            silence_text = silence.stderr or ""
            starts = [float(value) for value in re.findall(r"silence_start:\s*([\d.]+)", silence_text)]
            ends = [float(value) for value in re.findall(r"silence_end:\s*([\d.]+)", silence_text)]
            durations = [float(value) for value in re.findall(r"silence_duration:\s*([\d.]+)", silence_text)]
            if silence.returncode != 0:
                checks.append(check("silence_gaps", "NEEDS_REVIEW", (silence_text or "FFmpeg silence detection failed.").strip()[-500:]))
            else:
                leading = ends[0] if starts and ends and starts[0] <= 0.05 else 0.0
                trailing = max(0.0, duration - starts[-1]) if duration and len(starts) > len(ends) else 0.0
                long_gaps = [gap for gap in durations if gap >= 3.5]
                silence_result = "NEEDS_REVIEW" if leading > 0.5 or trailing > 0.5 or long_gaps else "PASS"
                evidence = f"Detected {len(durations)} silence segment(s); leading {leading:.2f}s, trailing {trailing:.2f}s, longest {max(durations, default=0.0):.2f}s. Thresholds: lead/tail >0.50s or internal gap >=3.50s need review."
                metrics["silence_segments_seconds"] = durations
                metrics["leading_silence_seconds"] = round(leading, 3)
                metrics["trailing_silence_seconds"] = round(trailing, 3)
                checks.append(check("silence_gaps", silence_result, evidence))

        black = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(video), "-vf", "blackdetect=d=0.1:pix_th=0.10", "-an", "-f", "null", "-"], timeout=300)
        black_text = black.stderr or ""
        black_durations = [float(value) for value in re.findall(r"black_duration:\s*([\d.]+)", black_text)]
        if black.returncode != 0:
            checks.append(check("black_frames", "NEEDS_REVIEW", (black_text or "FFmpeg black-frame detection failed.").strip()[-500:]))
        else:
            longest_black = max(black_durations, default=0.0)
            black_result = "FAIL" if longest_black >= 1.0 else "NEEDS_REVIEW" if longest_black >= 0.1 else "PASS"
            checks.append(check("black_frames", black_result, f"Detected {len(black_durations)} black interval(s); longest {longest_black:.2f}s. Intervals >=1.00s fail; shorter intervals require visual review." if black_durations else "No black intervals of at least 0.1s were detected.", severity="critical" if black_result == "FAIL" else "info", fix="Inspect the timeline and restore missing scene frames." if black_result == "FAIL" else ""))

        freeze = run([ffmpeg, "-hide_banner", "-nostats", "-i", str(video), "-vf", "freezedetect=n=-50dB:d=2", "-an", "-f", "null", "-"], timeout=300)
        freeze_text = freeze.stderr or ""
        freeze_starts = re.findall(r"freeze_start:\s*([\d.]+)", freeze_text)
        if freeze.returncode != 0:
            checks.append(check("freeze_candidates", "NEEDS_REVIEW", (freeze_text or "FFmpeg freeze detection failed.").strip()[-500:]))
        elif freeze_starts:
            checks.append(check("freeze_candidates", "NEEDS_REVIEW", f"FFmpeg flagged {len(freeze_starts)} static interval(s) of at least 2 seconds at {', '.join(freeze_starts[:8])}s; verify they are intentional holds."))
        else:
            checks.append(check("freeze_candidates", "PASS", "No static interval of at least 2 seconds was detected."))

        if duration and sample:
            try:
                evidence_files = sample_frames(video, report_dir / "qa-evidence", duration)
                checks.append(check("frame_sampling", "PASS", f"Saved {len(evidence_files)} timeline samples: {', '.join(evidence_files)}"))
            except (OSError, RuntimeError, subprocess.TimeoutExpired) as error:
                checks.append(check("frame_sampling", "NEEDS_REVIEW", str(error)[:500]))
        elif sample:
            checks.append(check("frame_sampling", "NEEDS_REVIEW", "Cannot sample frames because duration is unavailable."))
    else:
        checks.append(check("ffmpeg_available", "NEEDS_REVIEW", "ffmpeg was not found on PATH; decode, loudness, and frame checks did not run."))

    # Static inspection cannot prove motion quality, speech intelligibility, or
    # factual/semantic alignment. The later review stage must close these checks.
    checks.extend([
        check("motion_review", "NEEDS_REVIEW", "Automated technical checks do not prove smooth motion; inspect playback or adjacent frame sequences."),
        check("semantic_review", "NEEDS_REVIEW", "Narration, factual claims, and visual meaning require semantic review."),
        check("voice_review", "NEEDS_REVIEW", "Loudness metrics do not prove intelligibility, naturalness, or pronunciation."),
    ])
    return {"checks": checks, "metrics": metrics, "evidence_files": evidence_files, "video_sha256": video_hash}


def write_report(report_dir: Path, slug: str, video: Path, result: dict[str, Any]) -> tuple[Path, Path]:
    checks = result["checks"]
    technical_failures = [item for item in checks if item["result"] == "FAIL"]
    technical_reviews = [item for item in checks if item["result"] == "NEEDS_REVIEW"]
    status = "FAIL" if technical_failures else "NEEDS_REVIEW" if technical_reviews else "PASS"
    payload = {
        "schema_version": 1,
        "episode_slug": slug,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "video_file": str(video),
        "video_sha256": result.get("video_sha256"),
        "status": status,
        "technical_status": "FAIL" if technical_failures else "PASS",
        "semantic_review_status": "NEEDS_REVIEW",
        "metrics": result["metrics"],
        "checks": checks,
        "evidence_files": result["evidence_files"],
    }
    report_dir.mkdir(parents=True, exist_ok=True)
    json_path = report_dir / "qa-report.json"
    markdown_path = report_dir / "qa-report.md"
    json_tmp = json_path.with_suffix(".json.tmp")
    json_tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    json_tmp.replace(json_path)
    lines = [
        f"# Quality Assurance: {slug}",
        "",
        f"- **Status:** {status}",
        f"- **Technical status:** {payload['technical_status']}",
        f"- **Video:** `{video}`",
        f"- **SHA-256:** `{payload['video_sha256'] or 'unavailable'}`",
        f"- **Generated:** {payload['generated_at']}",
        "",
        "## Evidence checks",
        "",
        "| Check | Result | Evidence |",
        "|---|---|---|",
    ]
    for item in checks:
        evidence = item["evidence"].replace("|", "\\|").replace("\n", " ")
        lines.append(f"| {item['check_id']} | {item['result']} | {evidence} |")
    lines.extend(["", "## Human/semantic review", "", "Motion, spoken voice quality, factual accuracy, and narration-to-visual alignment remain NEEDS_REVIEW until a reviewer inspects the actual media.", ""])
    md_tmp = markdown_path.with_suffix(".md.tmp")
    md_tmp.write_text("\n".join(lines), encoding="utf-8")
    md_tmp.replace(markdown_path)
    return json_path, markdown_path


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slug", required=True, help="Episode slug")
    parser.add_argument("--video", required=True, help="Rendered video path")
    parser.add_argument("--target-runtime", type=float, default=40.0)
    parser.add_argument("--report-dir", help="Report directory (defaults to episodes/<slug>)")
    parser.add_argument("--skip-frame-sampling", action="store_true")
    args = parser.parse_args()

    video = Path(args.video).expanduser().resolve()
    report_dir = Path(args.report_dir).expanduser().resolve() if args.report_dir else ROOT / "episodes" / args.slug
    try:
        result = inspect_video(video, args.target_runtime, report_dir, sample=not args.skip_frame_sampling)
        json_path, md_path = write_report(report_dir, args.slug, video, result)
        payload = json.loads(json_path.read_text(encoding="utf-8"))
        print(json.dumps({"status": payload["status"], "technical_status": payload["technical_status"], "report": str(json_path), "markdown": str(md_path), "video_sha256": payload["video_sha256"]}, ensure_ascii=False))
        return 2 if payload["technical_status"] == "FAIL" else 0
    except (OSError, ValueError, subprocess.TimeoutExpired) as error:
        print(json.dumps({"status": "FAIL", "error": str(error)}, ensure_ascii=False), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
