#!/usr/bin/env python3
"""
gen_longform_audio.py — library-first SFX + procedural dark score + ducked final mix.

Zero-budget audio department for longform-studio:
  1. Reads beats.json + voice/voice.json and plans restrained SFX cues on real beat times.
  2. Reuses the existing shared library (media/library/sfx, media/library/music).
  3. Procedurally generates the missing dark-mythology palette with FFmpeg (CC0):
     low-boom, stone-grind, breath-riser, wind-gust, heartbeat-slow, dark-drone.
  4. Builds an SFX bus, then mixes voice + ducked music/drone + SFX, loudness-normalized.

Never calls a paid audio API. Outputs sfx-plan.json and audio/final-mix.wav.

Usage:
  python3 tools/gen_longform_audio.py --beats longform-studio/episodes/<id>/beats.json \
      --episode-dir longform-studio/episodes/<id> --voice longform-studio/episodes/<id>/voice/voice.json
"""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB_SFX = os.path.join(ROOT, "media", "library", "sfx", "catalog.json")
LIB_MUSIC = os.path.join(ROOT, "media", "library", "music", "catalog.json")


def run(cmd, quiet=False):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        sys.stderr.write("\nFFMPEG FAILED:\n  " + " ".join(cmd) + "\n" + r.stdout[-5000:] + "\n")
        raise SystemExit(1)
    if not quiet:
        return r.stdout
    return r.stdout


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=noprint_wrappers=1:nokey=1", path], quiet=True).strip()
    return float(out)


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def rp(p):
    return p if os.path.isabs(p) else os.path.join(ROOT, p)


def kid(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


# ---------------------------------------------------------------------------
# Procedural palette (FFmpeg only; deterministic, CC0)
# ---------------------------------------------------------------------------
def gen_sfx(outdir, force=False):
    os.makedirs(outdir, exist_ok=True)
    made = []

    def target(name):
        return os.path.join(outdir, f"{name}.mp3")

    specs = {
        "low-boom": (
            ["-f", "lavfi", "-i", "sine=frequency=54:duration=3.4",
             "-f", "lavfi", "-i", "anoisesrc=color=brown:duration=0.55:amplitude=0.7"],
            "[1:a]lowpass=f=120,afade=t=out:st=0:d=0.55,volume=0.8[n];"
            "[0:a]volume=0.9,afade=t=out:st=0:d=3.4:curve=exp,tremolo=f=2.2:d=0.25[s];"
            "[s][n]amix=inputs=2:normalize=0,lowpass=f=160,volume=1.4[a]",
        ),
        "stone-grind": (
            ["-f", "lavfi", "-i", "anoisesrc=color=pink:duration=3.1:amplitude=0.55"],
            "[0:a]highpass=f=55,lowpass=f=520,tremolo=f=7.5:d=0.85,"
            "afade=t=in:st=0:d=0.3,afade=t=out:st=2.3:d=0.8,volume=0.9[a]",
        ),
        "breath-riser": (
            ["-f", "lavfi", "-i", "anoisesrc=color=pink:duration=4.6:amplitude=0.45",
             "-f", "lavfi", "-i", "sine=frequency=90:duration=4.6"],
            "[0:a]highpass=f=180,lowpass=f=2600,afade=t=in:st=0:d=4.2:curve=exp,volume=0.8[n];"
            "[1:a]volume=0.35,tremolo=f=0.35:d=0.4[s];"
            "[n][s]amix=inputs=2:normalize=0,afade=t=out:st=4.1:d=0.5,volume=1.1[a]",
        ),
        "wind-gust": (
            ["-f", "lavfi", "-i", "anoisesrc=color=brown:duration=6.0:amplitude=0.5"],
            "[0:a]lowpass=f=780,highpass=f=45,tremolo=f=0.55:d=0.6,"
            "afade=t=in:st=0:d=1.4,afade=t=out:st=4.8:d=1.2,volume=1.0[a]",
        ),
        "heartbeat-slow": (
            ["-f", "lavfi", "-i", "sine=frequency=48:duration=4.4"],
            "[0:a]tremolo=f=1.85:d=0.92,lowpass=f=90,afade=t=out:st=3.8:d=0.6,volume=1.0[a]",
        ),
    }
    for name, (ins, graph) in specs.items():
        out = target(name)
        if os.path.exists(out) and not force:
            made.append(out)
            continue
        cmd = ["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", graph,
               "-map", "[a]", "-ac", "2", "-ar", "48000", "-b:a", "192k", out]
        run(cmd)
        print(f"[audio] generated sfx {name}")
        made.append(out)
    return made


def gen_drone(path, duration, force=False):
    if os.path.exists(path) and not force and abs(probe(path) - duration) < 2.0:
        return path
    d = max(30.0, duration + 1.0)
    out = ["ffmpeg", "-y", "-v", "error",
           "-f", "lavfi", "-i", f"sine=frequency=55:duration={d:.2f}",
           "-f", "lavfi", "-i", f"sine=frequency=82.41:duration={d:.2f}",
           "-f", "lavfi", "-i", f"sine=frequency=110:duration={d:.2f}",
           "-f", "lavfi", "-i", f"sine=frequency=164.81:duration={d:.2f}",
           "-f", "lavfi", "-i", f"anoisesrc=color=brown:duration={d:.2f}:amplitude=0.35",
           "-filter_complex",
           f"[0:a]volume=0.42,tremolo=f=0.10:d=0.5[a0];"
           f"[1:a]volume=0.24,tremolo=f=0.13:d=0.6[a1];"
           f"[2:a]volume=0.15,tremolo=f=0.11:d=0.5[a2];"
           f"[3:a]volume=0.09,tremolo=f=0.17:d=0.7[a3];"
           f"[4:a]lowpass=f=240,highpass=f=32,volume=0.33[a4];"
           f"[a0][a1][a2][a3][a4]amix=inputs=5:normalize=0,highpass=f=26,"
           f"afade=t=in:st=0:d=5,afade=t=out:st={max(0,d-7):.2f}:d=7,"
           f"volume=1.1[a]",
           "-map", "[a]", "-ac", "2", "-ar", "48000", "-b:a", "192k", path]
    run(out)
    print(f"[audio] generated dark drone {d:.0f}s -> {os.path.relpath(path, ROOT)}")
    return path


# ---------------------------------------------------------------------------
# Planning
# ---------------------------------------------------------------------------
KEYWORDS = [
    (("gate", "slope", "threshold", "door", "border", "crossing"), "whoosh-wind", -11, 34),
    (("run", "chase", "fled", "flee", "pursu", "hunt"), "breath-riser", -13, 40),
    (("boulder", "seal", "block", "shut", "barrier"), "stone-grind", -10, 42),
    (("dead", "death", "corpse", "maggot", "rot", "decay", "grave"), "low-boom", -12, 32),
    (("fire", "burn", "flame", "ember", "hell", "underworld", "dark"), "low-boom", -13, 26),
    (("sun", "light", "dawn", "shine", "bright"), "warm-shimmer", -14, 28),
    (("name", "word", "promise", "vow", "oath", "divorce"), "impact-soft", -12, 30),
    (("pollution", "cleanse", "purif", "water", "river", "wash"), "wind-gust", -15, 30),
    (("silence", "empty", "void", "nothing", "still"), "wind-soft", -17, 22),
]

SFX_LIB = {
    "whoosh-soft": -11, "whoosh-wind": -11, "riser-soft": -13, "impact-soft": -10,
    "impact-deep-soft": -9, "wind-soft": -17, "warm-shimmer": -14,
    "clock-tick-soft": -18,
}
CUSTOM = {"low-boom", "stone-grind", "breath-riser", "wind-gust", "heartbeat-slow"}


def score_beat(beat, is_chapter_open):
    text = (beat.get("narration") or "").lower()
    score = 60 if is_chapter_open else 0
    best = ("impact-deep-soft", -9) if is_chapter_open else (None, 0)
    for words, sfx, gain, points in KEYWORDS:
        if any(w in text for w in words):
            score += points
            if points >= best[1] and not is_chapter_open:
                best = (sfx, gain)
    return score, best


def plan_sfx(beats, chapters, duration, max_per_min):
    starts = {b.get("id"): float(b.get("start", 0)) for b in beats}
    chapter_open = set()
    for c in chapters:
        sb = c.get("startBeat")
        if sb:
            chapter_open.add(sb)
    candidates = []
    for b in beats:
        if (b.get("end") or 0) - (b.get("start") or 0) < 2.0:
            continue
        score, (sfx, gain) = score_beat(b, b.get("id") in chapter_open)
        if sfx and score >= 24:
            candidates.append({"beat": b, "score": score, "sfx": sfx, "gain": gain,
                              "at": float(b.get("start", 0)) + 0.12})
    candidates.sort(key=lambda c: (-c["score"], c["at"]))
    cap = max(6, int(duration / 60.0 * max_per_min))
    picked = []
    for c in candidates:
        if len(picked) >= cap:
            break
        if any(abs(c["at"] - p["at"]) < 9.0 for p in picked):
            continue
        picked.append(c)
    picked.sort(key=lambda c: c["at"])
    # Guarantee chapter opens get a hit even if the density cap dropped one.
    for c in chapters:
        sb = c.get("startBeat")
        if not sb or any(p["beat"].get("id") == sb for p in picked):
            continue
        at = starts.get(sb)
        if at is None:
            continue
        picked.append({"beat": {"id": sb, "start": at, "narration": ""}, "score": 99,
                       "sfx": "impact-deep-soft", "gain": -9, "at": at + 0.12})
    picked.sort(key=lambda c: c["at"])
    return picked


def build_sfx_bus(events, duration, out_path, sfx_files):
    if not events:
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
             f"anullsrc=r=48000:cl=stereo", "-t", f"{duration:.3f}",
             "-c:a", "pcm_s16le", out_path])
        return
    cmd = ["ffmpeg", "-y", "-v", "error"]
    for e in events:
        cmd += ["-i", e["file"]]
    parts = []
    labels = []
    for i, e in enumerate(events):
        delay = max(0, int(round(e["at"] * 1000)))
        parts.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                     f"volume={e['gainDb']:.2f}dB,adelay={delay}|{delay}[s{i}]")
        labels.append(f"[s{i}]")
    parts.append("".join(labels) + f"amix=inputs={len(events)}:normalize=0,"
                 f"alimiter=limit=0.85,apad,atrim=0:{duration:.3f}[out]")
    cmd += ["-filter_complex", ";".join(parts), "-map", "[out]",
            "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", out_path]
    run(cmd)


def mix_final(voice, bed, drone, sfx_bus, out_path, duration, music_gain, drone_gain,
              duck_db, target_lufs, true_peak, lra):
    fade = min(3.0, max(1.0, duration / 40.0))
    graph = (
        f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,"
        f"atrim=0:{duration:.3f},volume={music_gain:.2f}dB,"
        f"afade=t=in:st=0:d={fade:.2f},afade=t=out:st={max(0, duration - fade):.3f}:d={fade:.2f}[bed];"
        f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,"
        f"atrim=0:{duration:.3f},volume={drone_gain:.2f}dB[drone];"
        f"[bed][drone]amix=inputs=2:normalize=0[music];"
        f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[voice][key];"
        f"[music][key]sidechaincompress=threshold=0.035:ratio=5:attack=25:release=420:makeup=1[duck];"
        f"[3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-4dB[sfx];"
        f"[voice][duck][sfx]amix=inputs=3:duration=first:normalize=0,"
        f"alimiter=limit=0.95,loudnorm=I={target_lufs}:TP={true_peak}:LRA={lra}[a]"
    )
    run(["ffmpeg", "-y", "-v", "error",
         "-stream_loop", "-1", "-i", bed,
         "-i", drone,
         "-i", voice,
         "-i", sfx_bus,
         "-filter_complex", graph, "-map", "[a]",
         "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le",
         "-t", f"{duration:.3f}", out_path])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--beats", required=True)
    ap.add_argument("--episode-dir", required=True)
    ap.add_argument("--voice", default=None)
    ap.add_argument("--music-bed", default="cinematic-min")
    ap.add_argument("--music-gain-db", type=float, default=-26.0)
    ap.add_argument("--drone-gain-db", type=float, default=-19.0)
    ap.add_argument("--duck-db", type=float, default=8.0)
    ap.add_argument("--sfx-gain-db", type=float, default=-4.0)
    ap.add_argument("--target-lufs", type=float, default=-16.0)
    ap.add_argument("--true-peak", type=float, default=-1.5)
    ap.add_argument("--lra", type=float, default=11.0)
    ap.add_argument("--max-sfx-per-minute", type=float, default=3.6)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    doc = load(args.beats)
    beats = doc.get("beats") if isinstance(doc, dict) else doc
    chapters = doc.get("chapters", []) if isinstance(doc, dict) else []
    epdir = os.path.abspath(args.episode_dir)
    audio_dir = os.path.join(epdir, "audio")
    sfx_dir = os.path.join(audio_dir, "sfx")
    os.makedirs(audio_dir, exist_ok=True)
    voice_path = args.voice or os.path.join(epdir, "voice", "voice.json")
    voice = load(voice_path) if os.path.exists(voice_path) else None
    if voice:
        by_id = {l["beatId"]: l for l in voice.get("lines", [])}
        for b in beats:
            l = by_id.get(b.get("id"))
            if l:
                b["start"], b["end"] = l["start"], l["end"]
        duration = float(voice.get("duration") or 0)
    else:
        duration = max([float(b.get("end", 0)) for b in beats] + [0]) + 3.0
    if duration <= 0:
        sys.exit("No duration available; run the voice stage first.")

    sfx_catalog = load(LIB_SFX) if os.path.exists(LIB_SFX) else {"clips": []}
    music_catalog = load(LIB_MUSIC) if os.path.exists(LIB_MUSIC) else {"clips": []}
    sfx_lib = {c["id"]: c for c in sfx_catalog.get("clips", [])}
    music = next((c for c in music_catalog.get("clips", []) if c["id"] == args.music_bed), None)
    if not music:
        music = next((c for c in music_catalog.get("clips", []) if c.get("category") == "ambient"), None)
    if not music:
        sys.exit("No usable local music bed found.")

    picked = plan_sfx(beats, chapters, duration, args.max_sfx_per_minute)
    print(f"[audio] planned {len(picked)} SFX cues over {duration/60:.1f} min")

    if args.dry_run:
        for p in picked:
            print(f"  {p['at']:7.2f}s  {p['sfx']:<18} {p['gain']:>5.1f}dB  {p['beat'].get('id')}")
        return

    gen_sfx(sfx_dir, force=args.force)
    drone = gen_drone(os.path.join(audio_dir, "dark-drone.mp3"), duration,
                      force=args.force)

    events = []
    generated = []
    for p in picked:
        name = p["sfx"]
        if name in CUSTOM:
            f = os.path.join(sfx_dir, f"{name}.mp3")
            source = "longform-studio:procedural"
            license_txt = "CC0 (procedurally generated with FFmpeg for this repo)"
            generated.append({"id": name, "file": os.path.relpath(f, ROOT), "license": license_txt,
                              "reason": "dark mythology palette"})
        else:
            c = sfx_lib.get(name)
            if not c:
                continue
            f = os.path.join(ROOT, "media", "library", "sfx", c["file"])
            source = "media/library/sfx"
            license_txt = c.get("license", "see media/library/sfx/catalog.json")
        if not os.path.exists(f):
            print(f"[audio] missing sfx {name}; skipping")
            continue
        events.append({
            "id": kid(f"{p['beat'].get('id')}-{name}"),
            "at": round(p["at"], 3),
            "gainDb": round(p["gain"] + args.sfx_gain_db, 2),
            "source": source,
            "file": os.path.relpath(f, ROOT),
            "license": license_txt,
            "beatId": p["beat"].get("id"),
            "reason": "chapter open" if p["score"] >= 60 else "narration keyword",
        })

    bus = os.path.join(audio_dir, "sfx-bus.wav")
    build_sfx_bus([{**e, "file": rp(e["file"])} for e in events], duration, bus,
                  {e["id"]: e["file"] for e in events})

    final_mix = os.path.join(audio_dir, "final-mix.wav")
    mix_final(rp(voice["voiceFile"]) if voice else os.path.join(epdir, "voice", "voice.wav"),
              os.path.join(ROOT, "media", "library", "music", music["file"]),
              drone, bus, final_mix, duration,
              args.music_gain_db, args.drone_gain_db, args.duck_db,
              args.target_lufs, args.true_peak, args.lra)

    plan = {
        "episodeId": doc.get("id") if isinstance(doc, dict) else None,
        "catalog": "media/library/sfx/catalog.json",
        "render": {
            "preview": os.path.relpath(final_mix, ROOT),
            "out": "final.mp4",
            "end_s": round(duration, 3),
            "duck": True,
        },
        "events": events,
        "music": {
            "id": music["id"],
            "file": os.path.join("media/library/music", music["file"]),
            "gainDb": args.music_gain_db,
            "license": music.get("license", ""),
        },
        "generated": generated,
        "drone": {"file": os.path.relpath(drone, ROOT), "gainDb": args.drone_gain_db,
                  "license": "CC0 (procedurally generated with FFmpeg for this repo)"},
        "mix": {"targetLufs": args.target_lufs, "truePeak": args.true_peak,
                "sfxGainDb": args.sfx_gain_db, "duckDb": args.duck_db},
    }
    with open(os.path.join(epdir, "sfx-plan.json"), "w", encoding="utf-8") as f:
        json.dump(plan, f, ensure_ascii=False, indent=2)
    print(f"[audio] mix -> {os.path.relpath(final_mix, ROOT)}")
    print(f"[audio] plan -> {os.path.relpath(os.path.join(epdir, 'sfx-plan.json'), ROOT)}")


if __name__ == "__main__":
    main()
