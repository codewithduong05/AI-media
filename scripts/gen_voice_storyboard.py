#!/usr/bin/env python3
"""
gen_voice_storyboard.py — Voice + REAL word timings for a VIETNAM-NEWS storyboard.

Reuses the local-only components that actually exist in the reference project
`claude-faceless-shorts-creator-vietnam`:
  - tools/gen_voice_local.py : vi_norm_tokens(), align_words(), asr_words(), run(), probe_duration()
  - tools/voice_config.py    : VOICE_NAME "Hải Đăng", WHISPER_MODEL "base", ALIGN_LANGUAGE "vi"
  - /Users/duongdev/Desktop/2026/yt/a.py : VieNeu-TTS v3 Turbo (one fixed voice, speed 1.05)

No Claude API, no ElevenLabs, no paid service. Word times come from
faster-whisper forced alignment; they are NEVER evenly split by character.

Usage:
  python3 scripts/gen_voice_storyboard.py \
      --storyboard data/storyboards/rua-tien-373-ty-explainer.json \
      --date 2026-11-29 \
      --name rua-tien-373-ty-explainer \
      --adapter scripts/tts-nam.sh

Outputs (under output/audio/<date>/<name>/):
  voice.wav                 combined, loudness-normalised track (scene-timed)
  voice.json                {"segments":[{start,end,text,words:[{w,start,end}]}]}
  line-XX.wav               per-sentence WAV (the real duration decides the timing)
  line-XX.words.json        per-sentence word timings

Then pass `voice.json`'s `segments` as `subtitleSegments` and `voice.wav`
(as a staticFile URL) into the Remotion composition.
"""
import argparse
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_VOICE_TOOLS_DIR = "/Users/duongdev/Desktop/yt/claude-faceless-shorts-creator-vietnam/tools"
VOICE_TOOLS_DIR = os.path.abspath(os.path.expanduser(
    os.environ.get("VOICE_TOOLS_DIR", DEFAULT_VOICE_TOOLS_DIR)
))
_REQUIRED_VOICE_HELPERS = ("gen_voice_local.py", "voice_config.py")
_missing_helpers = [name for name in _REQUIRED_VOICE_HELPERS
                    if not os.path.isfile(os.path.join(VOICE_TOOLS_DIR, name))]
if _missing_helpers:
    raise SystemExit(
        "Local voice alignment tools are missing: " + ", ".join(_missing_helpers) +
        f"\nExpected tools directory: {VOICE_TOOLS_DIR}" +
        "\nSet VOICE_TOOLS_DIR to the tools/ directory from "
        "claude-faceless-shorts-creator-vietnam, or restore those local helper files."
    )
sys.path.insert(0, VOICE_TOOLS_DIR)

import gen_voice_local as local  # noqa: E402  (reference project, local alignment helpers)
import voice_config as cfg  # noqa: E402  (single source of truth for the voice)


def split_sentences(text: str) -> list[str]:
    """Split on real Vietnamese sentence/clause punctuation, never by equal length."""
    parts = re.split(r"(?<=[.!?])\s+|(?<=[,;])\s+", text.strip())
    # Very long comma-less clauses are split at the last conjunction so a
    # subtitle cue never becomes a paragraph on a phone screen.
    parts = [re.split(r"\s+(?=và |nhưng |còn |theo |của |trong |từ )", p) if len(p) > 70 else [p] for p in parts]
    parts = [item for group in parts for item in group]
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        # Merge very short tails into the previous sentence for natural pacing.
        if out and len(p) < 12:
            out[-1] = out[-1] + " " + p
        else:
            out.append(p)
    return out or [text.strip()]


def synth(adapter: str, text: str, out_wav: str) -> None:
    if not os.path.isfile(adapter):
        raise SystemExit(f"TTS adapter not found: {adapter}. Set --adapter or restore scripts/tts-nam.sh")
    txt = os.path.splitext(out_wav)[0] + ".txt"
    with open(txt, "w", encoding="utf-8") as f:
        f.write(text)
    r = subprocess.run([adapter, txt, out_wav], stdout=subprocess.PIPE,
                       stderr=subprocess.STDOUT, text=True)
    if os.path.exists(txt):
        os.remove(txt)
    if r.returncode != 0 or not os.path.exists(out_wav) or os.path.getsize(out_wav) == 0:
        sys.exit(f"TTS failed ({r.returncode}): {r.stdout}\nText: {text}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--date", required=True, help="YYYY-MM-DD")
    ap.add_argument("--name", required=True, help="video slug")
    ap.add_argument("--adapter", default=os.path.join(ROOT, "scripts", "tts-nam.sh"))
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    sb_path = os.path.abspath(args.storyboard)
    with open(sb_path, encoding="utf-8") as f:
        sb = json.load(f)
    scenes = sb["scenes"]
    total = float(sb["totalDurationSeconds"])

    outdir = os.path.join(ROOT, "output", "audio", args.date, args.name)
    os.makedirs(outdir, exist_ok=True)

    segments = []
    # Accumulate real audio durations; each scene's words are offset by its audio start.
    t = 0.0
    for i, scene in enumerate(scenes):
        sentences = split_sentences(scene["voiceover"])
        for j, sentence in enumerate(sentences):
            wav = os.path.join(outdir, f"line-{i:02d}-{j:02d}.wav")
            if args.force or not os.path.exists(wav):
                synth(args.adapter, sentence, wav)
            dur = local.probe_duration(wav)
            words_json = wav + ".words.json"
            if args.force or not os.path.exists(words_json):
                words = local.align_words(
                    sentence,
                    local.asr_words(wav, cfg.ALIGN_LANGUAGE),
                    dur,
                    cfg.ALIGN_LANGUAGE,
                )
                with open(words_json, "w", encoding="utf-8") as f:
                    json.dump(words, f, ensure_ascii=False)
            else:
                with open(words_json, encoding="utf-8") as f:
                    words = json.load(f)
            timed = [{"w": w["w"], "start": round(t + w["start"], 3),
                      "end": round(t + w["end"], 3)} for w in words]
            segments.append({"start": round(t, 3), "end": round(t + dur, 3),
                             "text": sentence, "words": timed, "_wav": wav,
                             "_scene": i})
            print(f"line {i:02d}-{j:02d}: {t:6.2f}–{t + dur:6.2f}s  {sentence}")
            t += dur

    # Mix all segments onto one continuous track (each clip starts at its own time).
    inputs, parts = [], []
    for k, seg in enumerate(segments):
        wav = seg["_wav"]
        inputs += ["-i", wav]
        ms = int(round(seg["start"] * 1000))
        parts.append(f"[{k}:a]adelay={ms}|{ms}[a{k}]")
    chain = "".join(f"[a{k}]" for k in range(len(segments)))
    voice_wav = os.path.join(outdir, "voice.wav")
    # The REAL audio length wins: never cut off the last spoken sentence just
    # because the written storyboard estimated a shorter duration.
    actual = max(total, t) + 0.3
    fc = ";".join(parts) + (
        f";{chain}amix=inputs={len(segments)}:normalize=0,apad,"
        f"atrim=0:{actual:.3f},loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    )
    local.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", fc,
               "-map", "[out]", "-ar", "44100", "-ac", "2", voice_wav])

    # Per-scene real timings so Remotion can rebuild its scene timeline from audio.
    scene_timings = []
    for i in range(len(scenes)):
        own = [s for s in segments if s["_scene"] == i]
        if own:
            scene_timings.append({"scene": i + 1,
                                  "start": round(own[0]["start"], 3),
                                  "end": round(own[-1]["end"], 3),
                                  "durationSeconds": round(own[-1]["end"] - own[0]["start"], 3)})
    for seg in segments:
        seg.pop("_wav", None)
        seg.pop("_scene", None)

    voice_json = os.path.join(outdir, "voice.json")
    with open(voice_json, "w", encoding="utf-8") as f:
        json.dump({"voice": cfg.VOICE_NAME, "speed": cfg.DEFAULT_SPEED,
                   "alignment": f"faster-whisper-{cfg.WHISPER_MODEL}/{cfg.ALIGN_LANGUAGE}",
                   "durationSeconds": round(actual, 3),
                   "sceneTimings": scene_timings,
                   "segments": segments}, f, ensure_ascii=False, indent=2)
    print(f"voice -> {os.path.relpath(voice_wav, ROOT)}")
    print(f"word timings -> {os.path.relpath(voice_json, ROOT)}")
    print(f"total speech {t:.2f}s / storyboard {total:.2f}s / audio track {actual:.2f}s")


if __name__ == "__main__":
    main()
