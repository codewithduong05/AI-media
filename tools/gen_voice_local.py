#!/usr/bin/env python3
"""
gen_voice_local.py — LEGACY edge-tts voice track. For VIETNAMESE shorts use
tools/gen_voice_vieneu.py (VieNeu "Hải Đăng" @1.05 + whisper-vi) instead; the
edge-tts vi-VN-HoaiMyNeural female voice was auditioned and rejected. Keep this
only as the English/fallback edge-tts path.

Local/free voice track for a TSX short, driven by its beats.json.

Drop-in replacement for tools/gen_voice.py for machines without an ELEVENLABS_API_KEY:
same contract in, same artifacts out (voice/line-XX-*.wav + words.json, voice/voice.wav,
actual line timings written back into beats.json, optional vo.gen.ts + -voiced.mp4) —
but the audio comes from edge-tts (free Microsoft neural voices) and the WORD TIMES come
from a whisper forced-ish alignment instead of an API alignment.

Pipeline per line:
  1. edge-tts synth (cached by voice|rate|text) at a rate chosen so the clip fits its
     window; a gentle ffmpeg atempo (cap 1.30) mops up any residual.
  2. faster-whisper transcribes the FITTED clip with word_timestamps=True.
  3. whisper tokens are mapped back onto the DISPLAY tokens of the line (digits expanded
     to words on both sides, so "117" matches "one hundred seventeen"); unmatched display
     tokens interpolate between their neighbours. Captions therefore show the script's
     own text on the real spoken times.
  4. lines are delayed onto the global timeline and summed into voice/voice.wav.

Usage:
  python tools/gen_voice_local.py --beats shorts/short-13-bodycount/beats.json \
      --emit-ts remotion/src/shots/short-13/vo.gen.ts
  python tools/gen_voice_local.py --beats ... --mux remotion/out/Short13Bodycount.mp4
  python tools/gen_voice_local.py --beats ... --dry-run

Needs: edge-tts + faster-whisper (both free), ffmpeg/ffprobe on PATH.
Run it with the interpreter that has those two packages installed.
"""
import argparse
import asyncio
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_VOICE = "en-US-ChristopherNeural"
MAX_ATEMPO = 1.3
WHISPER_MODEL = "base"
MAX_TTS_RETRIES = 6


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        sys.exit(f"command failed: {' '.join(cmd)}\n{r.stdout}")
    return r.stdout


def probe_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=noprint_wrappers=1:nokey=1", path])
    return float(out.strip())


# -----------------------------------------------------------------------------
# TTS
# -----------------------------------------------------------------------------
def synth(text, voice, rate_pct, out_path):
    import edge_tts

    async def go():
        tts = edge_tts.Communicate(text, voice, rate=f"{rate_pct:+d}%")
        await tts.save(out_path)

    # edge-tts is intermittently rate-limited (NoAudioReceived). Retry with a backoff so a
    # flaky network doesn't abort the whole line; the clip is cached by hash so a later
    # --force run skips it.
    last = None
    for attempt in range(MAX_TTS_RETRIES):
        try:
            asyncio.run(go())
            if os.path.exists(out_path) and os.path.getsize(out_path) > 0:
                return
            last = RuntimeError(f"{out_path} is empty")
        except Exception as e:  # noqa: BLEPT001 - edge-tts raises NoAudioReceived
            last = e
        time.sleep(2.0 + 2.0 * attempt)
    sys.exit(f"edge-tts failed after {MAX_TTS_RETRIES} tries for voice={voice}: {last}\nText: {text}")


# -----------------------------------------------------------------------------
# WORD ALIGNMENT — whisper -> the line's own tokens
# -----------------------------------------------------------------------------
ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
        "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
        "seventeen", "eighteen", "nineteen"]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def int_words(n):
    if n < 0:
        return ["minus"] + int_words(-n)
    if n < 20:
        return [ONES[n]]
    if n < 100:
        return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        out = [ONES[n // 100], "hundred"]
        if n % 100:
            out += int_words(n % 100)
        return out
    for scale, name in ((1_000_000_000_000, "trillion"), (1_000_000_000, "million"),
                        (1_000, "thousand")):
        if n >= scale:
            out = int_words(n // scale) + [name]
            if n % scale:
                out += int_words(n % scale)
            return out
    return [ONES[0]]


# ---- Vietnamese number expansion — used to map a digit token ("1000000000") onto the
# words the Vietnamese TTS actually spoke ("một tỷ"), so the captions highlight the right
# Vietnamese display token at the right time.
VI_ONES = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín",
           "mười", "mười một", "mười hai", "mười ba", "mười bốn", "mười lăm",
           "mười sáu", "mười bảy", "mười tám", "mười chín"]
VI_TENS = ["", "mười", "hai mươi", "ba mươi", "bốn mươi", "năm mươi", "sáu mươi",
           "bảy mươi", "tám mươi", "chín mươi"]


def vi_int_words(n):
    if n < 0:
        return ["âm"] + vi_int_words(-n)
    if n < 20:
        return [VI_ONES[n]]
    if n < 100:
        return [VI_TENS[n // 10]] + ([VI_ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        out = [VI_ONES[n // 100], "trăm"]
        if n % 100:
            out += vi_int_words(n % 100)
        return out
    for scale, name in ((1_000_000_000_000, "nghìn tỷ"), (1_000_000_000, "tỷ"),
                        (1_000_000, "triệu"), (1_000, "nghìn")):
        if n >= scale:
            out = vi_int_words(n // scale) + [name]
            if n % scale:
                out += vi_int_words(n % scale)
            return out
    return [VI_ONES[0]]


def vi_norm_tokens(text):
    """Whitespace tokens -> comparable word list + the index each word came from
    (Vietnamese variant of norm_tokens)."""
    words, src = [], []
    for i, raw in enumerate(text.split()):
        t = raw.strip().strip(".,!?;:…“”\"'()[]").lower()
        t = t.replace("’", "'")
        if not t:
            continue
        parts = []
        if re.fullmatch(r"\d[\d.]*(\.\d+)?", t):
            # Vietnamese uses '.' as thousands separator and ',' as decimal; strip the
            # thousands dots before parsing.
            num = t.replace(".", "").replace(",", ".")
            if re.fullmatch(r"\d+", num):
                parts = vi_int_words(int(num))
            else:
                a, b = num.split(".")
                parts = vi_int_words(int(a)) + ["phẩy"] + [VI_ONES[int(d)] for d in b]
        elif re.fullmatch(r"\d+(st|nd|rd|th)", t):
            parts = vi_int_words(int(t[:-2])) + ["thứ"]
        else:
            parts = [t]
        for p in parts:
            words.append(p)
            src.append(i)
    return words, src


def norm_tokens(text):
    """Whitespace tokens -> comparable word list + the index each word came from."""
    words, src = [], []
    for i, raw in enumerate(text.split()):
        t = raw.strip().strip(".,!?;:…“”\"'()[]").lower()
        t = t.replace("’", "'").replace("’", "'")
        if not t:
            continue
        parts = []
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


def align_words(display_text, asr_words, clip_dur, language="en"):
    """Map whisper's word list onto display_text's tokens. Returns [{w,start,end}] in
    clip time. Digits are expanded to words on both sides, so counts match; anything
    the two disagree on is interpolated between its neighbours. `language` selects the
    digit-expansion (Vietnamese expands 1000000000 -> 'một tỷ')."""
    tok = vi_norm_tokens if language.startswith("vi") else norm_tokens
    disp = display_text.split()
    disp_w, disp_src = tok(display_text)
    # asr_words are faster-whisper Word objects (word/start/end). Expand each one the
    # same way the display side is expanded, repeating its timing across the expansion,
    # so the two sequences stay index-compatible.
    asr_pairs = []
    for w in asr_words:
        s, e = getattr(w, "start", None), getattr(w, "end", None)
        if s is None or e is None:
            continue
        for part, _ in zip(*tok(getattr(w, "word", str(w)))):
            asr_pairs.append((part, s, e))
    pairs = asr_pairs
    if not pairs:
        return proportional(display_text, 0.0, clip_dur)
    asr_clean = [p[0] for p in pairs]

    sm = difflib.SequenceMatcher(None, disp_w, asr_clean, autojunk=False)
    # expanded-source-index -> (start, end) in clip time
    got = {}
    for b in sm.get_matching_blocks():
        for k in range(b.size):
            gi = b.a + k
            _, s, e = pairs[b.b + k]
            got[gi] = (s, e)

    # expanded index -> display token index (last writer wins; a token that expanded to
    # several words is fully covered as soon as any of them matched)
    exp_of = {}
    for gi, di in enumerate(disp_src):
        exp_of.setdefault(di, []).append(gi)

    out = []
    for di, tok in enumerate(disp):
        idxs = exp_of[di]
        hits = [got[i] for i in idxs if i in got]
        if hits:
            s = min(h[0] for h in hits)
            e = max(h[1] for h in hits)
        else:
            s = e = None
        out.append({"w": tok, "start": s, "end": e})

    # interpolate / extrapolate the gaps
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
            span = max(1, a - b)
            frac = (i - b) / span
            o["start"] = be + (as_ - be) * frac
        elif after:
            # leading unmatched token: hang it just before the first known word
            o["start"] = max(0.0, after[0][1] - 0.3)
        else:
            o["start"] = known[-1][2]
        o["end"] = o["start"]
    # an interpolated token is a POINT until it is given a span: run it up to the next
    # word (what a caption highlight actually needs) — never leave start == end.
    for i, o in enumerate(out):
        if o["end"] - o["start"] >= 0.04:
            continue
        if i + 1 < len(out) and out[i + 1]["start"] > o["start"]:
            o["end"] = out[i + 1]["start"]
        else:
            o["end"] = min(clip_dur, o["start"] + 0.3)
    # monotonic + in-clip
    prev = 0.0
    for o in out:
        s = max(prev, min(clip_dur, o["start"]))
        e = max(s, min(clip_dur, o["end"]))
        o["start"], o["end"] = round(s, 3), round(e, 3)
        prev = e
    return out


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


_whisper = None


def asr_words(path, language="en"):
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        print(f"  loading whisper '{WHISPER_MODEL}' for alignment ...")
        _whisper = WhisperModel(WHISPER_MODEL, device="cpu", compute_type="int8")
    segs, _info = _whisper.transcribe(path, language=language, word_timestamps=True,
                                      beam_size=5, condition_on_previous_text=False,
                                      vad_filter=False)
    out = []
    for seg in segs:
        for w in seg.words or []:
            out.append(w)
    return out


# -----------------------------------------------------------------------------
# per-line synthesis + fit + align
# -----------------------------------------------------------------------------
def build_line(i, line, window, voice, vdir, force, language="en"):
    tts_text = line.get("tts", line["text"])
    h0 = hashlib.sha1(f"{voice}|{tts_text}".encode()).hexdigest()[:8]
    raw0 = os.path.join(vdir, f"line-{i:02d}-{h0}.mp3")

    if force or not os.path.exists(raw0):
        synth(tts_text, voice, 0, raw0)
    dur = probe_duration(raw0)

    raw, rate = raw0, 0
    if dur > window:
        pct = int(round((dur / window - 1) * 100))
        pct = max(-20, min(50, pct))
        if pct > 0:
            h = hashlib.sha1(f"{voice}|{pct}|{tts_text}".encode()).hexdigest()[:8]
            cand = os.path.join(vdir, f"line-{i:02d}-{h}.mp3")
            if force or not os.path.exists(cand):
                synth(tts_text, voice, pct, cand)
            d2 = probe_duration(cand)
            if d2 < dur:
                raw, dur, rate = cand, d2, pct

    tempo = 1.0
    if dur > window:
        tempo = min(MAX_ATEMPO, dur / window)
    fit = os.path.join(vdir, f"{os.path.splitext(os.path.basename(raw))[0]}-fit.wav")
    if force or not os.path.exists(fit):
        run(["ffmpeg", "-y", "-v", "error", "-i", raw,
             "-filter:a", f"atempo={tempo:.4f}", "-ar", "44100", "-ac", "2", fit])
    fdur = probe_duration(fit)

    words = align_words(line["text"], asr_words(fit, language), fdur, language)
    with open(fit + ".words.json", "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False)
    return fit, fdur, tempo, rate


# -----------------------------------------------------------------------------
def emit_ts(vo, path):
    lines = ["// AUTO-GENERATED by tools/gen_voice_local.py — do not edit.",
             "// Word times come from a whisper alignment of the local edge-tts track.",
             "import type { VoLine } from '../../lib/shorts';", "",
             "export const VO: VoLine[] = ["]
    for line in vo:
        esc = line["text"].replace("\\", "\\\\").replace("'", "\\'")
        ws = ", ".join(
            "{ w: '%s', start: %s, end: %s }"
            % (w["w"].replace("\\", "\\\\").replace("'", "\\'"), w["start"], w["end"])
            for w in line.get("words", []))
        lines.append(f"  {{ text: '{esc}', start: {line['start']}, end: {line['end']}, words: [{ws}] }},")
    lines += ["];", ""]
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--beats", required=True)
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--emit-ts")
    ap.add_argument("--mux", help="rendered mp4 to mux the voice onto -> *-voiced.mp4")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--language", default="en",
                    help="TTS/ASR language code (default en). Use 'vi' for Vietnamese: "
                         "edge-tts vi-* voices + whisper language=vi + Vietnamese digit expansion.")
    args = ap.parse_args()

    beats_path = os.path.abspath(args.beats)
    beats = json.load(open(beats_path, encoding="utf-8"))
    vo = beats["vo"]
    total = float(beats["format"]["durationSec"])
    vdir = os.path.join(os.path.dirname(beats_path), "voice")
    os.makedirs(vdir, exist_ok=True)

    fitted = []
    print(f"{'line':4s} {'start':>6s} {'window':>6s} {'clip':>6s} {'tempo':>5s} {'rate':>5s}  text")
    for i, line in enumerate(vo):
        start = float(line["start"])
        next_start = float(vo[i + 1]["start"]) if i + 1 < len(vo) else total - 0.3
        window = next_start - start - 0.05
        if args.dry_run:
            print(f"{i:4d} {start:6.2f} {window:6.2f}")
            continue
        fit, fdur, tempo, rate = build_line(i, line, window, args.voice, vdir, args.force, args.language)
        overflow = " OVERFLOW" if fdur > window + 0.05 else ""
        print(f"{i:4d} {start:6.2f} {window:6.2f} {fdur:6.2f} {tempo:5.2f} {rate:+4d}%  {line['text']}{overflow}")
        line["end"] = round(start + fdur, 2)
        raw_words = json.load(open(fit + ".words.json", encoding="utf-8"))
        line["words"] = [{"w": w["w"],
                          "start": round(start + w["start"], 3),
                          "end": round(start + w["end"], 3)} for w in raw_words]
        fitted.append((fit, start, fdur))

    if args.dry_run:
        return

    voice_wav = os.path.join(vdir, "voice.wav")
    inputs, parts = [], []
    for j, (path, start, _d) in enumerate(fitted):
        inputs += ["-i", path]
        ms = int(round(start * 1000))
        parts.append(f"[{j}:a]adelay={ms}|{ms}[a{j}]")
    chain = "".join(f"[a{j}]" for j in range(len(fitted)))
    fc = ";".join(parts) + f";{chain}amix=inputs={len(fitted)}:normalize=0,apad,atrim=0:{total}," \
         f"loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", fc,
         "-map", "[out]", "-ar", "44100", "-ac", "2", voice_wav])
    print(f"voice track -> {os.path.relpath(voice_wav, ROOT)}")

    beats["voiceStatus"] = f"local:edge-tts:{args.voice}+whisper-{args.language}-align"
    json.dump(beats, open(beats_path, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
    print(f"actual line timings + word maps written back -> {os.path.relpath(beats_path, ROOT)}")

    if args.emit_ts:
        emit_ts(vo, os.path.abspath(args.emit_ts))
        print(f"VO TS module -> {os.path.relpath(os.path.abspath(args.emit_ts), ROOT)}")

    if args.mux:
        out = os.path.splitext(args.mux)[0] + "-voiced.mp4"
        run(["ffmpeg", "-y", "-v", "error", "-i", args.mux, "-i", voice_wav,
             "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
             "-t", str(total), out])
        print(f"voiced preview -> {os.path.relpath(out, ROOT)}")


if __name__ == "__main__":
    main()
