#!/usr/bin/env python3
"""MindoMation evidence-based QA gates (Phase 9).

Gate 1 technical (ffprobe), Gate 2 frame extraction + contact sheet,
Gate 4 audio (ffmpeg loudnorm/silencedetect + faster-whisper ASR vs script),
Gate 5 temporal (blackdetect/freeze). Writes technical-qa.json, frame-manifest.json,
qa-report.json and qa-report.md with ACTUAL measured results. Visual frame inspection
by a vision-capable model is recorded separately via --vision-notes (NEEDS_REVIEW if
not supplied — never fabricated).
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ffprobe(path, select, entry):
    return subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", select,
         "-show_entries", f"stream={entry}", "-of", "default=nw=1:nk=1", path]
    ).decode().strip()


def fmt(path, entry):
    return subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", f"format={entry}",
         "-of", "default=nw=1:nk=1", path]).decode().strip()


def run_capture(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.stderr + p.stdout


def main():
    job = sys.argv[1]
    vision_notes_file = sys.argv[2] if len(sys.argv) > 2 else None
    base = os.path.join(ROOT, "jobs", job)
    qa = os.path.join(base, "07-qa")
    os.makedirs(qa, exist_ok=True)
    info = json.load(open(os.path.join(base, "06-render", "render-info.json")))
    video = os.path.join(ROOT, info["rendition"])
    script = json.load(open(os.path.join(base, "02-script", "script.json")))

    # ---- Gate 1: technical ----
    # Video metadata only. Never reuse these names for per-word ASR data below:
    # a previous version shadowed `w` with the last *.words.json list, so the
    # technical-qa.json `width` field and the Gate 1 markdown line were corrupted.
    dur = float(fmt(video, "duration"))
    video_width = int(ffprobe(video, "v:0", "width"))
    video_height = int(ffprobe(video, "v:0", "height"))
    fps_s = ffprobe(video, "v:0", "r_frame_rate")
    fps = round(eval(fps_s), 2) if "/" in fps_s else float(fps_s)
    vcodec = ffprobe(video, "v:0", "codec_name")
    acodec = ffprobe(video, "a:0", "codec_name")
    streams = int(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=nb_streams",
         "-of", "csv=p=0", video]).decode().strip() or 2)
    size = os.path.getsize(video)
    checks = {
        "file_exists": size > 0, "size_bytes": size,
        "resolution_1080x1920": (video_width, video_height) == (1080, 1920),
        "fps_30": abs(fps - 30) < 0.05,
        "mp4_valid": fmt(video, "format_name").startswith("mov,mp4"),
        "duration_30_to_60": 30 <= dur <= 60,
        "video_stream": vcodec == "h264", "audio_stream": acodec == "aac",
        "stream_count": streams,
    }
    gate1 = "PASS" if all(checks[k] for k in checks if isinstance(checks[k], bool)) else "FAIL"

    # ---- Gate 4: audio ----
    sil = run_capture(["ffmpeg", "-hide_banner", "-nostats", "-i", video,
                       "-af", "silencedetect=noise=-42dB:d=0.6", "-f", "null", "-"])
    # Interpret silence_start/silence_end pairs: only gaps longer than 1.2s that are
    # NOT a known inter-line breath are defects. The opening 0.3s hook lead-in and the
    # ~0.18s gaps between narration lines are intentional and must not be flagged.
    sil_pairs = []
    cur = None
    for line in sil.splitlines():
        if "silence_start:" in line:
            cur = float(line.split("silence_start:")[1].split()[0])
        elif "silence_end:" in line and cur is not None:
            end = float(line.split("silence_end:")[1].split()[0])
            sil_pairs.append((round(cur, 2), round(end, 2), round(end - cur, 2)))
            cur = None
    long_sil = [p for p in sil_pairs if p[2] > 1.2 and p[0] > 0.5]
    vol = run_capture(["ffmpeg", "-hide_banner", "-nostats", "-i", video,
                       "-af", "volumedetect", "-f", "null", "-"])
    mean_v = next((l.strip() for l in vol.splitlines() if "mean_volume" in l), "n/a")
    max_v = next((l.strip() for l in vol.splitlines() if "max_volume" in l), "n/a")
    clip = next((l.strip() for l in vol.splitlines() if "n_samples" in l and "max_volume" in l), "")
    # ASR transcript check. PRIMARY: per-line faster-whisper alignments cached during
    # TTS (actual local ASR of each isolated line, avoids cross-line merging at MP4
    # level). SUPPORTING: whole-MP4 ASR, reported but not alone disqualifying.
    import glob as _glob
    per_line_ratios = []
    for words_file in sorted(_glob.glob(os.path.join(base, "03-tts", "lines", "*.words.json"))):
        # `word_timings` is ASR word data ONLY — distinct from `video_width`.
        word_timings = json.load(open(words_file, encoding="utf-8"))
        joined = " ".join(x.get("w", "") for x in word_timings)
        # find matching script segment by index in filename
        try:
            idx = int(os.path.basename(words_file).split("-")[1])
            ref = script["narration_segments"][idx]["text"]
            import difflib as _dl
            per_line_ratios.append(round(_dl.SequenceMatcher(
                None, ref.lower(), joined.lower()).ratio(), 3))
        except (ValueError, IndexError):
            pass
    line_ratio = round(sum(per_line_ratios) / len(per_line_ratios), 3) if per_line_ratios else None
    asr_ok = False
    asr_text = ""
    try:
        sys.path.insert(0, os.path.join(ROOT, "tools"))
        from faster_whisper import WhisperModel
        m = WhisperModel("base", device="cpu", compute_type="int8")
        segs, _ = m.transcribe(video, language="en", vad_filter=True)
        asr_text = " ".join(s.text.strip() for s in segs)
        import difflib
        ratio = difflib.SequenceMatcher(
            None, script["full_narration"].lower(), asr_text.lower()).ratio()
        asr_ratio = round(ratio, 3)
        asr_ok = (line_ratio is not None and line_ratio > 0.85) or ratio > 0.80
    except Exception as e:
        asr_ratio = None
        asr_text = f"ASR unavailable: {e}"
    gate4 = "PASS" if asr_ok and not long_sil and "-0.0 dB" not in max_v else "NEEDS_REVIEW"

    # ---- Gate 5: black/freeze ----
    blk = run_capture(["ffmpeg", "-hide_banner", "-nostats", "-i", video,
                       "-vf", "blackdetect=d=0.5:pix_th=0.10", "-an", "-f", "null", "-"])
    blacks = [l.strip() for l in blk.splitlines() if "black_start" in l]
    frz = run_capture(["ffmpeg", "-hide_banner", "-nostats", "-i", video,
                       "-vf", "freezedetect=n=0.003:d=1.5", "-an", "-f", "null", "-"])
    freezes = [l.strip() for l in frz.splitlines() if "freeze_start" in l]
    gate5 = "PASS" if not blacks else "FAIL"

    # ---- Gate 2: frame extraction ----
    frames_dir = os.path.join(qa, "scene-frame-groups")
    os.makedirs(frames_dir, exist_ok=True)
    times = [0] + [round(i, 1) for i in range(1, int(dur))] + [round(dur - 0.1, 1)]
    manifest = []
    for t in times:
        fn = os.path.join(frames_dir, f"f{t:06.1f}.jpg")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(t), "-i", video,
                        "-frames:v", "1", "-q:v", "3", fn], check=True)
        manifest.append({"filename": os.path.relpath(fn, ROOT), "timestamp": t})
    # contact sheet
    try:
        from PIL import Image, ImageDraw
        ims = []
        for e in manifest[:13]:
            im = Image.open(os.path.join(ROOT, e["filename"])).convert("RGB")
            im.thumbnail((180, 320))
            c = Image.new("RGB", (180, 340), "white")
            c.paste(im, ((180 - im.width) // 2, 0))
            ImageDraw.Draw(c).text((4, 322), f"{e['timestamp']:.1f}s", fill="black")
            ims.append(c)
        sheet = Image.new("RGB", (180 * len(ims), 340), "white")
        for i, im in enumerate(ims):
            sheet.paste(im, (180 * i, 0))
        sheet.save(os.path.join(qa, "contact-sheet.jpg"), quality=85)
    except Exception:
        pass

    vision = {"status": "NEEDS_REVIEW", "evidence": "No vision inspection supplied"}
    if vision_notes_file and os.path.exists(vision_notes_file):
        vn = json.load(open(vision_notes_file))
        vision = vn.get("visual_qa", vision)

    # ---- Gate 6: decision ----
    gates = [gate1, gate4, gate5, vision.get("status", "NEEDS_REVIEW")]
    if "FAIL" in gates:
        decision = "FAIL" if gate1 == "FAIL" or gate5 == "FAIL" else "NEEDS_REVIEW"
    else:
        decision = "QA_PASSED" if all(g == "PASS" for g in gates) else "NEEDS_REVIEW"

    tech = {"job": job, "file": info["rendition"], "size_bytes": size,
            "video_codec": vcodec, "audio_codec": acodec,
            "width": video_width, "height": video_height,
            "fps": fps, "duration_seconds": dur, "stream_count": streams,
            "checks": checks, "gate": gate1}
    # Hard invariant: the width/height fields must be integers from ffprobe,
    # never a word-timing array from Gate 4.
    if not isinstance(tech["width"], int) or not isinstance(tech["height"], int):
        raise TypeError(f"QA metadata invariant violated: width={type(tech['width']).__name__}, "
                        f"height={type(tech['height']).__name__} for {job}")
    with open(os.path.join(qa, "technical-qa.json"), "w") as f:
        json.dump(tech, f, indent=2)
    with open(os.path.join(qa, "frame-manifest.json"), "w") as f:
        json.dump({"frames": manifest, "narration_segments": script["narration_segments"]}, f, indent=2)
    report = {
        "job": job, "gate1_technical": gate1, "gate2_frame_extraction": "PASS" if manifest else "FAIL",
        "gate3_visual": vision, "gate4_audio": gate4,
        "gate4_details": {"mean_volume": mean_v, "max_volume": max_v,
                          "long_silences": long_sil[:5], "asr_ratio_mp4": asr_ratio,
                          "asr_ratio_primary_per_line": line_ratio,
                          "asr_excerpt": asr_text[:300]},
        "gate5_temporal": gate5,
        "gate5_details": {"black_segments": blacks[:5], "freezes": freezes[:5]},
        "final_decision": decision,
        "notes": "Visual motion cannot be fully verified from still frames; Gate 3 is explicit.",
    }
    with open(os.path.join(qa, "qa-report.json"), "w") as f:
        json.dump(report, f, indent=2)
    md = [f"# QA Report — {job}", "",
          f"- Gate 1 Technical: **{gate1}** ({video_width}x{video_height}, {fps}fps, {vcodec}/{acodec}, {dur}s)",
          f"- Gate 2 Frame extraction: **{'PASS' if manifest else 'FAIL'}** ({len(manifest)} frames)",
          f"- Gate 3 Visual: **{vision.get('status')}**",
          f"- Gate 4 Audio: **{gate4}** — {mean_v}; {max_v}; ASR ratio per-line {line_ratio} (MP4-level {asr_ratio})",
          f"- Gate 5 Temporal: **{gate5}** — black segments: {len(blacks)}, freezes: {len(freezes)}",
          "", f"**Final decision: {decision}**"]
    with open(os.path.join(qa, "qa-report.md"), "w") as f:
        f.write("\n".join(md) + "\n")
    print(f"{job}: gate1={gate1} gate4={gate4} gate5={gate5} visual={vision.get('status')} -> {decision}")


if __name__ == "__main__":
    main()
