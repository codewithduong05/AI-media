#!/usr/bin/env python3
"""MindoMation local TTS studio — Kokoro-82M offline inference, whisper word alignment.

Reads the narration lines from a shot's vo.gen.ts (the canonical beat/narration contract),
synthesizes each line locally with Kokoro (Apache-2.0 weights, no paid API), aligns words
with faster-whisper, and assembles ONE narration.wav on the composition timeline.

No network is used for synthesis. Kokoro weights are downloaded from the verified
`hexgrad/Kokoro-82M` repo ONCE and cached by HuggingFace; after that inference is local.
The legacy edge-tts path (tools/gen_voice_local.py) remains available as a free,
network-dependent reference benchmark only.

Usage (from repo root):
  python3 tools/gen_voice_mindo.py --shot short-33 \
      --vo remotion/src/shots/short-33/vo.gen.ts \
      --out jobs/electrical-plug-holes/03-tts \
      --emit-ts remotion/src/shots/short-33/vo.gen.ts

Optional: --voice (default af_heart), --speed (default 1.0), --force, --no-align.
Runs under the tts-env interpreter (Kokoro lives there): invoke via
  "$SHORTS_KOKORO_PYTHON" tools/gen_voice_mindo.py ...
"""
import argparse
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PY = sys.executable

# ----------------------------------------------------------------------------
# vo.gen.ts parser — the narration contract already in the repo.
# ----------------------------------------------------------------------------
_LINE_RE = re.compile(r"\{ text: '((?:\\.|[^'])*)', start: ([\d.]+), end: ([\d.]+)")


def unescape(s):
    return s.replace("\\'", "'").replace('\\"', '"').replace("\\\\", "\\")


def parse_vo(path):
    text = open(path, encoding="utf-8").read()
    lines = []
    for m in _LINE_RE.finditer(text):
        lines.append({
            "text": unescape(m.group(1)),
            "start": float(m.group(2)),
            "end": float(m.group(3)),
        })
    if not lines:
        sys.exit(f"no VO lines parsed from {path}")
    return lines


# ----------------------------------------------------------------------------
# word alignment (reuse the proven logic from tools/gen_voice_local.py verbatim)
# ----------------------------------------------------------------------------
ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
        "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
        "seventeen", "eighteen", "nineteen"]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def int_words(n):
    if n < 20:
        return [ONES[n]]
    if n < 100:
        return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        return [ONES[n // 100], "hundred"] + (int_words(n % 100) if n % 100 else [])
    for scale, name in ((1_000_000_000_000, "trillion"), (1_000_000_000, "million"), (1_000, "thousand")):
        if n >= scale:
            return int_words(n // scale) + [name] + (int_words(n % scale) if n % scale else [])
    return [ONES[0]]


def norm_tokens(text):
    words, src = [], []
    for i, raw in enumerate(text.split()):
        t = raw.strip(".,!?;:…“”\"'()[]").lower().replace("’", "'")
        if not t:
            continue
        if re.fullmatch(r"\d[\d,]*", t):
            parts = int_words(int(t.replace(",", "")))
        elif re.fullmatch(r"\d+\.\d+", t):
            a, b = t.split(".")
            parts = int_words(int(a)) + ["point"] + [ONES[int(d)] for d in b]
        elif re.fullmatch(r"\d+(st|nd|rd|th)", t):
            parts = int_words(int(t[:-2])) + ["th"]
        else:
            parts = [t]
        for p in parts:
            words.append(p)
            src.append(i)
    return words, src


def proportional(text, a, b):
    toks = text.split()
    w = [max(2, len(re.sub(r"[^a-zA-Z0-9]", "", t)) + 1.6) for t in toks]
    tot = sum(w) or 1
    t, out = a, []
    for tok, wi in zip(toks, w):
        d = wi / tot * (b - a)
        out.append({"w": tok, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def align_words(display_text, asr_words, clip_dur):
    import difflib
    disp = display_text.split()
    disp_w, disp_src = norm_tokens(display_text)
    pairs = []
    for w in asr_words:
        s, e = getattr(w, "start", None), getattr(w, "end", None)
        if s is None or e is None:
            continue
        for part, _ in zip(*norm_tokens(getattr(w, "word", str(w)))):
            pairs.append((part, s, e))
    if not pairs:
        return proportional(display_text, 0.0, clip_dur)
    sm = difflib.SequenceMatcher(None, disp_w, [p[0] for p in pairs], autojunk=False)
    got = {}
    for b in sm.get_matching_blocks():
        for k in range(b.size):
            got[b.a + k] = pairs[b.b + k][1:]
    exp_of = {}
    for gi, di in enumerate(disp_src):
        exp_of.setdefault(di, []).append(gi)
    out = []
    for di, tok in enumerate(disp):
        hits = [got[i] for i in exp_of.get(di, []) if i in got]
        out.append({"w": tok, "start": min(h[0] for h in hits) if hits else None,
                    "end": max(h[1] for h in hits) if hits else None})
    known = [(i, o["start"], o["end"]) for i, o in enumerate(out) if o["start"] is not None]
    if not known:
        return proportional(display_text, 0.0, clip_dur)
    for i, o in enumerate(out):
        if o["start"] is not None:
            continue
        before = [k for k in known if k[0] < i]
        after = [k for k in known if k[0] > i]
        if before and after:
            b, _, be = before[-1]
            a, as_, _ = after[0]
            frac = (i - b) / max(1, a - b)
            o["start"] = be + (as_ - be) * frac
        elif after:
            o["start"] = max(0.0, after[0][1] - 0.3)
        else:
            o["start"] = known[-1][2]
        o["end"] = o["start"]
    for i, o in enumerate(out):
        if o["end"] - o["start"] >= 0.04:
            continue
        if i + 1 < len(out) and out[i + 1]["start"] > o["start"]:
            o["end"] = out[i + 1]["start"]
        else:
            o["end"] = min(clip_dur, o["start"] + 0.3)
    prev = 0.0
    for o in out:
        s = max(prev, min(clip_dur, o["start"]))
        e = max(s, min(clip_dur, o["end"]))
        o["start"], o["end"] = round(s, 3), round(e, 3)
        prev = e
    return out


_whisper = None


def asr_words(path):
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        print("  loading faster-whisper base for word alignment ...", flush=True)
        _whisper = WhisperModel("base", device="cpu", compute_type="int8")
    segs, _ = _whisper.transcribe(path, language="en", word_timestamps=True,
                                  beam_size=5, condition_on_previous_text=False)
    return [w for seg in segs for w in (seg.words or [])]


# ----------------------------------------------------------------------------
# synthesis
# ----------------------------------------------------------------------------
def run(cmd):
    import subprocess
    subprocess.run(cmd, check=True)


def probe_duration(path):
    import subprocess
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path]).decode().strip())


_pipeline = None


def synth(text, out_path, voice, speed):
    """Kokoro local inference. No network after weights are cached."""
    global _pipeline
    if _pipeline is None:
        from kokoro import KPipeline
        print("  loading Kokoro-82M pipeline (local weights, lang_code='a') ...", flush=True)
        _pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    import numpy as np
    import soundfile as sf
    chunks = []
    for _i, (_gs, _ps, audio) in enumerate(_pipeline(text, voice=voice, speed=speed)):
        chunks.append(audio.numpy() if hasattr(audio, "numpy") else audio)
    audio = np.concatenate(chunks)
    sf.write(out_path, audio, 24000)


def emit_ts(lines, path):
    out = ["// AUTO-GENERATED by tools/gen_voice_mindo.py — do not edit.",
           "// Word times from faster-whisper alignment of the local Kokoro-82M narration.",
           "import type { VoLine } from '../../lib/shorts';", "",
           "export const VO: VoLine[] = ["]
    for line in lines:
        esc = line["text"].replace("\\", "\\\\").replace("'", "\\'")
        ws = ", ".join("{ w: '%s', start: %s, end: %s }" %
                       (w["w"].replace("\\", "\\\\").replace("'", "\\'"), w["start"], w["end"])
                       for w in line.get("words", []))
        out.append(f"  {{ text: '{esc}', start: {line['start']}, end: {line['end']}, words: [{ws}] }},")
    out += ["];", ""]
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(out))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vo", required=True, help="path to existing vo.gen.ts")
    ap.add_argument("--out", required=True, help="job 03-tts directory")
    ap.add_argument("--emit-ts", help="optional: write retimed vo.gen.ts here")
    ap.add_argument("--emit-alignment", help="optional: write measured word/line timing JSON here")
    ap.add_argument("--voice", default="af_heart", help="Kokoro voice (default af_heart, American English)")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-align", action="store_true", help="skip whisper (use proportional timings)")
    args = ap.parse_args()

    lines = parse_vo(args.vo)
    os.makedirs(args.out, exist_ok=True)
    voice_dir = os.path.join(args.out, "lines")
    os.makedirs(voice_dir, exist_ok=True)

    # Audio-driven timeline: actual synthesized durations define the track. Compute
    # them first, then shift each line to start after the previous one ends (with a
    # small breath gap) while never pulling the opening hook later than its anchor.
    # Synthesize + trim silence + resample in one pass. Kokoro emits ~0.4s leading
    # and ~0.7s trailing silence per line; trimming it is critical so the assembled
    # track has only the intentional breath between phrases.
    fits = []
    for i, line in enumerate(lines):
        text = line["text"]
        h = hashlib.sha1(f"kokoro|{args.voice}|{args.speed}|{text}".encode()).hexdigest()[:10]
        wav = os.path.join(voice_dir, f"line-{i:02d}-{h}.wav")
        if args.force or not os.path.exists(wav):
            print(f"  synthesizing line {i+1}/{len(lines)} ({len(text.split())} words) ...", flush=True)
            synth(text, wav, args.voice, args.speed)
        fit = os.path.join(voice_dir, f"line-{i:02d}-{h}-fit.wav")
        if args.force or not os.path.exists(fit):
            run(["ffmpeg", "-y", "-v", "error", "-i", wav,
                 "-af", "aresample=44100,areverse,silenceremove=start_periods=1:start_duration=0.1:start_threshold=-45dB:stop_periods=-1:stop_silence=0.45:stop_threshold=-45dB,areverse,"
                       "silenceremove=start_periods=1:start_duration=0.1:start_threshold=-45dB",
                 "-ac", "2", fit])
        fits.append((fit, probe_duration(fit)))

    # Retention-first pacing: one continuous narration track with short 0.3s breath
    # gaps between phrases, packed from ACTUAL (silence-trimmed) audio durations.
    # A 0.15s lead-in before the first word protects the opening consonant from
    # being clipped by down-stream VAD/ASR on the muxed MP4.
    timeline_starts = []
    prev_end = -1.0
    for i, line in enumerate(lines):
        start = line["start"] if i == 0 else prev_end + 0.3
        timeline_starts.append(round(start, 3))
        prev_end = start + fits[i][1]

    segments = []
    for i, line in enumerate(lines):
        text = line["text"]
        fit, dur = fits[i]
        words = (proportional(text, 0.0, dur) if args.no_align
                 else align_words(text, asr_words(fit), dur))
        with open(fit + ".words.json", "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False)
        segments.append({"index": i, "text": text, "file": fit,
                         "duration": dur, "words": words})
        print(f"    line {i+1}: {dur:.2f}s, {len(words)} words", flush=True)

    # assemble ONE narration track on the composition timeline, using the original
    # vo.gen.ts start times as anchors (they are the approved beat windows).
    # Naive ffmpeg amix with many delayed inputs is fragile; mix deterministically
    # with numpy (sample-accurate, no ffmpeg filtergraph edge cases).
    narration = os.path.join(args.out, "narration.wav")
    if args.force or not os.path.exists(narration) or os.path.getsize(narration) < 1000:
        import numpy as np
        import soundfile as sf
        sr = 44100
        total = max(int((timeline_starts[s["index"]] + s["duration"]) * sr) + sr
                    for s in segments)
        buf = np.zeros(total, dtype=np.float64)
        for s in segments:
            audio, r = sf.read(s["file"], dtype="float64")
            if audio.ndim > 1:
                audio = audio.mean(axis=1)
            if r != sr:
                audio = np.interp(np.arange(len(audio) * sr / r), np.arange(len(audio)), audio)
            at = int(max(0.0, timeline_starts[s["index"]]) * sr)
            end = min(total, at + len(audio))
            buf[at:end] += audio[:end - at]
        peak = float(np.max(np.abs(buf))) or 1.0
        if peak > 1.0:
            buf = buf / peak
        sf.write(narration, buf.astype(np.float32), sr)
    ndur = probe_duration(narration)

    for s in segments:
        s["global_start"] = timeline_starts[s["index"]]
        s["global_end"] = s["global_start"] + s["duration"]

    meta = {
        "engine": "kokoro-82m",
        "engine_version": "kokoro>=0.9.4",
        "weights": "hexgrad/Kokoro-82M (Apache-2.0, cached locally)",
        "voice": args.voice,
        "speed": args.speed,
        "language": "en-US",
        "network_used_for_synthesis": False,
        "alignment": "proportional" if args.no_align else "faster-whisper-base word timestamps",
        "format": "WAV 44100Hz stereo",
        "narration_wav": os.path.relpath(narration, ROOT),
        "duration_seconds": round(ndur, 3),
        "segments": [{"index": s["index"], "text": s["text"],
                      "start": s["global_start"], "end": s["global_end"],
                      "duration": s["duration"], "words": s["words"]} for s in segments],
    }
    with open(os.path.join(args.out, "tts-metadata.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    if args.emit_alignment:
        alignment = {
            "schema_version": 1,
            "engine": meta["engine"],
            "engine_version": meta["engine_version"],
            "voice": meta["voice"],
            "speed": meta["speed"],
            "duration_seconds": meta["duration_seconds"],
            "alignment": meta["alignment"],
            "network_used_for_synthesis": False,
            "lines": meta["segments"],
        }
        os.makedirs(os.path.dirname(os.path.abspath(args.emit_alignment)), exist_ok=True)
        with open(args.emit_alignment, "w", encoding="utf-8") as f:
            json.dump(alignment, f, ensure_ascii=False, indent=2)

    if args.emit_ts:
        for s in segments:
            line = lines[s["index"]]
            line["start"] = round(s["global_start"], 3)
            line["end"] = round(s["global_end"], 3)
            line["words"] = [{"w": w["w"],
                              "start": round(s["global_start"] + w["start"], 3),
                              "end": round(s["global_start"] + w["end"], 3)} for w in s["words"]]
        emit_ts(lines, args.emit_ts)
        print(f"vo.gen.ts -> {args.emit_ts}", flush=True)

    print(f"narration -> {os.path.relpath(narration, ROOT)} ({ndur:.2f}s)", flush=True)


if __name__ == "__main__":
    main()
