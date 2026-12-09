#!/usr/bin/env python3
"""
gen_voice_longform.py — free Edge-TTS narration for long-form episodes.

Zero-budget voice path for longform-studio. Reads beats.json, synthesizes each beat with
en-US-AndrewMultilingualNeural (Microsoft Edge TTS), captures REAL WordBoundary timings,
assembles one continuous voice.wav with lead-in / inter-beat gaps / tail, writes word-exact
SRT + VTT, and writes actual timings back into beats.json + voice/voice.json.

No API key. No paid fallback. Cache is keyed by (voice, rate, pitch, text).

Usage:
  python3 tools/gen_voice_longform.py --beats longform-studio/episodes/<id>/beats.json \
      --out-dir longform-studio/episodes/<id>/voice --rate -8%
  python3 tools/gen_voice_longform.py ... --dry-run
  python3 tools/gen_voice_longform.py ... --force

ffmpeg/ffprobe on PATH; edge-tts installed. faster-whisper is used only as an alignment
fallback when the voice returns no WordBoundary events.
"""
import argparse
import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_VOICE = "en-US-AndrewMultilingualNeural"
TICKS = 10_000_000  # edge-tts offsets are in 100-nanosecond ticks


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"command failed: {' '.join(cmd)}\n{r.stdout[-4000:]}")
    return r.stdout


def probe_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=noprint_wrappers=1:nokey=1", path]).strip()
    return float(out)


def sha(*parts):
    h = hashlib.sha256()
    for p in parts:
        h.update(str(p).encode("utf-8"))
        h.update(b"\x00")
    return h.hexdigest()[:24]


async def synth_async(text, voice, rate, pitch, out_mp3):
    import edge_tts
    tts = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    audio = bytearray()
    boundaries = []
    async for chunk in tts.stream():
        ctype = chunk.get("type")
        if ctype == "audio":
            audio.extend(chunk["data"])
        elif ctype == "WordBoundary":
            boundaries.append({
                "w": str(chunk.get("text", "")),
                "start": float(chunk.get("offset", 0)) / TICKS,
                "end": (float(chunk.get("offset", 0)) + float(chunk.get("duration", 0))) / TICKS,
            })
    if not audio:
        raise RuntimeError("edge-tts returned no audio")
    with open(out_mp3, "wb") as f:
        f.write(audio)
    return boundaries


def synth(text, voice, rate, pitch, out_mp3, retries=6):
    last = None
    time.sleep(1.2)
    for attempt in range(min(retries, 3)):
        try:
            bounds = asyncio.run(synth_async(text, voice, rate, pitch, out_mp3))
            if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 1000:
                return bounds
            last = RuntimeError("empty mp3")
        except Exception as e:  # noqa: BLE001 - network / NoAudioReceived
            last = e
        time.sleep(3.0 + 1.5 * attempt)
    raise RuntimeError(f"edge-tts failed after {retries} tries: {last}")


_whisper = None


def whisper_words(mp3, language="en"):
    """Fallback alignment only. Returns [{w,start,end}] relative to the clip."""
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        _whisper = WhisperModel("base", device="cpu", compute_type="int8")
    segments, _ = _whisper.transcribe(mp3, word_timestamps=True, language=language, vad_filter=False)
    out = []
    for seg in segments:
        for w in seg.words or []:
            out.append({"w": w.word.strip(), "start": float(w.start), "end": float(w.end)})
    return [w for w in out if w["w"]]


def norm_token(t):
    return re.sub(r"^[^\w']+|[^\w']+$", "", t.lower())


def align_display(display_text, bounds):
    """Swap spoken boundary strings for the script's own tokens when the counts agree."""
    tokens = [t for t in display_text.split() if t]
    if len(tokens) == len(bounds) and all(norm_token(t) == norm_token(b["w"]) for t, b in zip(tokens, bounds)):
        return [{"w": t, "start": b["start"], "end": b["end"]} for t, b in zip(tokens, bounds)]
    if len(tokens) == len(bounds):
        return [{"w": t, "start": b["start"], "end": b["end"]} for t, b in zip(tokens, bounds)]
    # Counts differ (number expansion, hyphenation): use spoken words, but restore the
    # display token's trailing punctuation where positions line up.
    out = []
    for i, b in enumerate(bounds):
        w = b["w"]
        if i < len(tokens) and norm_token(tokens[i]) == norm_token(w):
            w = tokens[i]
        out.append({"w": w, "start": b["start"], "end": b["end"]})
    return out


def to_wav(src, dst):
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ar", "48000", "-ac", "2",
         "-c:a", "pcm_s16le", dst])


def make_silence(path, seconds):
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
         "anullsrc=r=48000:cl=stereo", "-t", f"{seconds:.3f}", "-c:a", "pcm_s16le", path])


def group_cues(words, max_words=9, max_chars=76, max_dur=7.0):
    cues = []
    cur = []
    for w in words:
        if not cur:
            cur = [w]
            continue
        dur = w["end"] - cur[0]["start"]
        text = " ".join(x["w"] for x in cur + [w])
        gap = w["start"] - cur[-1]["end"]
        ends_sentence = re.search(r"[.!?][\"')\]]?$", cur[-1]["w"]) is not None
        if len(cur) >= max_words or len(text) > max_chars or dur > max_dur or gap > 0.62 or ends_sentence:
            cues.append(cur)
            cur = [w]
        else:
            cur.append(w)
    if cur:
        cues.append(cur)
    return cues


def write_subtitles(words, path_srt, path_vtt):
    cues = group_cues(words)
    srt = []
    vtt = ["WEBVTT", ""]
    for i, cue in enumerate(cues, 1):
        start = cue[0]["start"]
        end = max(cue[-1]["end"], start + 0.45)
        text = " ".join(w["w"] for w in cue)
        text = re.sub(r"\s+([,.;:!?])", r"\1", text)
        srt += [str(i), f"{srt_ts(start)} --> {srt_ts(end)}", text, ""]
        vtt += [f"{vtt_ts(start)} --> {vtt_ts(end)}", text, ""]
    with open(path_srt, "w", encoding="utf-8") as f:
        f.write("\n".join(srt))
    with open(path_vtt, "w", encoding="utf-8") as f:
        f.write("\n".join(vtt))
    return cues


def srt_ts(sec):
    ms = max(0, round(sec * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def vtt_ts(sec):
    return srt_ts(sec).replace(",", ".")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--beats", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--rate", default="-8%")
    ap.add_argument("--pitch", default="+0Hz")
    ap.add_argument("--lead-in", type=float, default=1.2)
    ap.add_argument("--gap", type=float, default=0.32)
    ap.add_argument("--tail", type=float, default=2.6)
    ap.add_argument("--language", default="en")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--no-write-back", action="store_true")
    args = ap.parse_args()

    with open(args.beats, encoding="utf-8") as f:
        doc = json.load(f)
    beats = doc.get("beats") if isinstance(doc, dict) else doc
    if not isinstance(beats, list) or not beats:
        sys.exit("beats.json has no beats[]")

    os.makedirs(args.out_dir, exist_ok=True)
    cache_dir = os.path.join(args.out_dir, "cache")
    tmp_dir = os.path.join(args.out_dir, "tmp")
    os.makedirs(cache_dir, exist_ok=True)
    os.makedirs(tmp_dir, exist_ok=True)
    subs_dir = os.path.dirname(os.path.abspath(args.out_dir))
    subs_dir = os.path.join(subs_dir, "subtitles")
    os.makedirs(subs_dir, exist_ok=True)

    entries = []
    total_words = 0
    for i, b in enumerate(beats):
        text = " ".join(str(b.get("narration", "")).split())
        if not text:
            sys.exit(f"beat {b.get('id', i)} has empty narration")
        total_words += len(text.split())
        key = sha(args.voice, args.rate, args.pitch, text)
        mp3 = os.path.join(cache_dir, f"{str(b.get('id', i))}-{key}.mp3")
        jpath = mp3 + ".words.json"
        bounds = None
        if os.path.exists(mp3) and os.path.getsize(mp3) > 1000 and os.path.exists(jpath) and not args.force:
            with open(jpath, encoding="utf-8") as f:
                bounds = json.load(f)
            print(f"[voice] cache {b.get('id')} ({probe_duration(mp3):.2f}s)")
        elif args.dry_run:
            print(f"[voice] would synthesize {b.get('id')}: {text[:70]}...")
            continue
        else:
            print(f"[voice] synth {b.get('id')} ({len(text.split())} words)")
            bounds = synth(text, args.voice, args.rate, args.pitch, mp3, retries=6)
            with open(jpath, "w", encoding="utf-8") as f:
                json.dump(bounds, f, ensure_ascii=False)
        if args.dry_run:
            continue
        dur = probe_duration(mp3)
        if len(bounds) < 3:
            print(f"[voice] no WordBoundary for {b.get('id')}; falling back to faster-whisper")
            bounds = whisper_words(mp3, args.language)
        words = align_display(text, bounds or [])
        # clamp + guarantee monotonic times within the clip
        prev = 0.0
        for w in words:
            w["start"] = max(prev, min(float(w["start"]), dur))
            w["end"] = max(w["start"] + 0.02, min(float(w["end"]), dur + 0.05))
            prev = w["start"]
        entries.append({"beatId": b.get("id", f"b{i+1}"), "text": text, "mp3": mp3, "wav": None,
                        "duration": dur, "words": words, "hash": key, "index": i})

    if args.dry_run:
        print(f"[voice] dry-run: {len(beats)} beats, {total_words} words")
        return

    # Convert clips to a uniform wav format.
    for e in entries:
        wav = os.path.join(tmp_dir, os.path.basename(e["mp3"]) + ".wav")
        to_wav(e["mp3"], wav)
        e["wav"] = wav

    lead = os.path.join(tmp_dir, "silence-lead.wav")
    gap = os.path.join(tmp_dir, "silence-gap.wav")
    tail = os.path.join(tmp_dir, "silence-tail.wav")
    make_silence(lead, args.lead_in)
    make_silence(gap, args.gap)
    make_silence(tail, args.tail)

    concat = os.path.join(tmp_dir, "concat.txt")
    with open(concat, "w", encoding="utf-8") as f:
        f.write(f"file '{os.path.abspath(lead)}'\n")
        for i, e in enumerate(entries):
            f.write(f"file '{os.path.abspath(e['wav'])}'\n")
            f.write(f"file '{os.path.abspath(gap if i < len(entries) - 1 else tail)}'\n")
    voice_wav = os.path.join(args.out_dir, "voice.wav")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", concat,
         "-c", "copy", voice_wav])
    total_duration = probe_duration(voice_wav)

    # Global times: lead-in + cumulative clips + gaps.
    t = args.lead_in
    all_words = []
    lines = []
    for i, e in enumerate(entries):
        line_start = t
        line_words = []
        for w in e["words"]:
            ww = {"w": w["w"], "start": round(line_start + w["start"], 3),
                  "end": round(line_start + w["end"], 3)}
            line_words.append(ww)
            all_words.append(ww)
        line_end = round(line_start + e["duration"], 3)
        lines.append({
            "beatId": e["beatId"], "text": e["text"], "file": os.path.relpath(e["mp3"], ROOT),
            "rawStart": 0.0, "rawEnd": round(e["duration"], 3),
            "start": round(line_start, 3), "end": line_end, "words": line_words, "hash": e["hash"],
        })
        t = line_end + args.gap

    voice_doc = {
        "episodeId": doc.get("id") if isinstance(doc, dict) else None,
        "voice": args.voice, "rate": args.rate, "pitch": args.pitch,
        "duration": round(total_duration, 3), "leadIn": args.lead_in, "gap": args.gap,
        "tail": args.tail, "lines": lines, "voiceFile": os.path.relpath(voice_wav, ROOT),
        "wordCount": total_words,
    }
    with open(os.path.join(args.out_dir, "voice.json"), "w", encoding="utf-8") as f:
        json.dump(voice_doc, f, ensure_ascii=False, indent=2)
    with open(os.path.join(args.out_dir, "lines.json"), "w", encoding="utf-8") as f:
        json.dump(lines, f, ensure_ascii=False, indent=2)

    cues = write_subtitles(all_words, os.path.join(subs_dir, "en.srt"),
                           os.path.join(subs_dir, "en.vtt"))

    if not args.no_write_back:
        by_id = {l["beatId"]: l for l in lines}
        for b in beats:
            l = by_id.get(b.get("id"))
            if not l:
                continue
            b["start"] = l["start"]
            b["end"] = l["end"]
            b["words"] = l["words"]
            b["duration"] = round(l["end"] - l["start"], 3)
        doc["vo"] = [{"beat": l["beatId"], "beatId": l["beatId"], "text": l["text"],
                      "start": l["start"], "end": l["end"], "words": l["words"]} for l in lines]
        if isinstance(doc, dict):
            doc["voiceStatus"] = f"edge-tts:{args.voice}@{args.rate}"
            doc["voice"] = {k: voice_doc[k] for k in ("voice", "rate", "duration", "leadIn", "gap", "tail", "wordCount")}
        with open(args.beats, "w", encoding="utf-8") as f:
            json.dump(doc, f, ensure_ascii=False, indent=2)

    print(f"[voice] {len(lines)} lines, {total_words} words, {len(cues)} cues")
    print(f"[voice] duration {total_duration:.2f}s -> {os.path.relpath(voice_wav, ROOT)}")
    print(f"[voice] subtitles -> {os.path.relpath(os.path.join(subs_dir, 'en.srt'), ROOT)}")


if __name__ == "__main__":
    main()
