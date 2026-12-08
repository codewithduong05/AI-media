#!/usr/bin/env python3
"""
auto_sfx.py — title-driven SFX plan for a short. Only a title is required.

Reads a short's beats.json (title + beats[] + vo[] word times), picks a topic
profile from the TITLE, then authors a library-first sfx-plan.json entirely from
REAL word/beat times (never guessed frames). Optional --mix renders the audition
preview through tools/mix_sfx.py.

    python3 tools/auto_sfx.py --beats shorts/short-16-billion-seconds/beats.json --mix
    python3 tools/auto_sfx.py --beats ... --title "Coding trong 60 giây" --mix
    python3 tools/auto_sfx.py --beats ... --print-only

Rules (brand.md §7): calm/premium, felt-not-heard, under the voice. Four
foundational jobs do the work — motion (whoosh) on scene changes, tension (riser)
+ emphasis (pop/impact) on 2 hero reveals, snap (click) on one gesture sequence.
Topic keywords only add 0-2 optional textures. No new clips are generated; every
sfx_id must already exist in media/library/sfx/catalog.json.
"""
import argparse
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TOPICS = [
    ("numbers", (
        "giây|năm|tháng|tuổi|tỷ|triệu|ngàn|nghìn|số|giờ|ngày|thời gian|"
        "đếm|second|billion|million|time|count|age|scale|clock|percent|phần trăm"
    ), {"transition": "whoosh-wind", "hero": "pop-reveal", "texture": "clock-tick-soft",
        "snap": "ui-click-soft", "snap_gain": 7, "texture_gain": -14}),
    ("tech", (
        "code|git|algorithm|phishing|lỗi|debug|terminal|hack|password|mật khẩu|"
        "computer|máy tính|phần mềm|app|web|data|dữ liệu"
    ), {"transition": "whoosh-soft", "hero": "pop-reveal", "texture": "keys-typing-soft",
        "snap": "ui-click-soft", "snap_gain": 7, "texture_gain": -12}),
    ("chess", "cờ|chess|vua|quân|bàn cờ|thủ|checkmate",
     {"transition": "whoosh-soft", "hero": "impact-soft", "texture": "clock-tick-soft",
      "snap": "chess-piece-thock", "snap_gain": 4, "texture_gain": -14}),
    ("space", "vũ trụ|quỹ đạo|space|orbit|rocket|tên lửa|satellite|hành tinh|mặt trăng|star",
     {"transition": "whoosh-wind", "hero": "launch-thump", "texture": "whoosh-wind",
      "snap": "ui-click-soft", "snap_gain": 7, "texture_gain": -12}),
    ("story", "truyện|story|đêm|night|rừng|forest|cô bé|owl|cười|kể|fable|bedtime",
     {"transition": "whoosh-soft", "hero": "chime-magic", "texture": "wind-soft",
      "snap": "sparkle-soft", "snap_gain": 2, "texture_gain": -14}),
    ("music", "nhạc|piano|chord|hợp âm|giai điệu|bài hát|music|guitar|nốt",
     {"transition": "whoosh-soft", "hero": "chime-reward", "texture": None,
      "snap": "ui-click-soft", "snap_gain": 7, "texture_gain": -12}),
]

DEFAULT = {"transition": "whoosh-soft", "hero": "pop-reveal", "texture": None,
           "snap": "ui-click-soft", "snap_gain": 7, "texture_gain": -14}
LOOP_IDS = ("loop", "end", "kết", "outro", "payoff")
# SHORTS calibration (brand.md §7): the per-cue gain is measured AFTER a gentle
# sidechain duck under near-continuous narration, so the conservative table runs
# 4-8 dB too quiet. These values were tuned by RMS-diffing the mixed preview
# against the voice-only track at each cue window (hero >= +4 dB).
GAIN = {"pop-reveal": 1, "impact-soft": 1, "impact-deep-soft": 1, "chime-reward": 1,
        "chime-magic": 0, "launch-thump": 1, "riser-soft": 2, "whoosh-soft": 0,
        "whoosh-wind": -1, "whoosh-reverse": 2, "warm-shimmer": -2, "ui-click-soft": 7}


def load_catalog_ids():
    with open(os.path.join(ROOT, "media/library/sfx/catalog.json"), encoding="utf-8") as f:
        catalog = json.load(f)
    return {c["id"] for c in catalog.get("clips", [])}


def detect_topic(title, beats):
    hay = " ".join([title, beats.get("title", ""),
                    " ".join(str(x.get("text", "")) for x in beats.get("vo", []))]).lower()
    for name, pattern, profile in TOPICS:
        if re.search(pattern, hay, re.I):
            return name, profile
    return "general", dict(DEFAULT)


def first_word(line):
    words = line.get("words") or []
    return round(float(words[0]["start"]), 2) if words else round(float(line["start"]), 2)


def nearest_line(lines, target):
    return min(range(len(lines)), key=lambda i: abs(float(lines[i]["start"]) - target)) if lines else 0


def digit_words(line):
    out = []
    for w in line.get("words") or []:
        m = re.search(r"\d[\d.,]*", w["w"])
        if m:
            value = int(re.sub(r"\D", "", m.group(0)) or 0)
            out.append((round(float(w["start"]), 2), value, w["w"]))
    return out


def ev(at_s, sfx_id, gain, shot, cue, optional=False):
    e = {"at_s": at_s, "sfx_id": sfx_id, "gain_db": gain, "shot": shot, "cue": cue}
    if optional:
        e["optional"] = True
    return e


def build_events(beats, title, available):
    lines = beats.get("vo", [])
    scenes = beats.get("beats", [])
    topic, p = detect_topic(title, beats)

    def use(sid, fallback):
        return sid if sid in available else fallback

    if not lines:
        return [], topic

    hook_gain = max(GAIN["pop-reveal"], 3)  # no sidechain history at t=0 — lift the title reveal
    events = [ev(first_word(lines[0]), "pop-reveal" if "pop-reveal" in available else "ui-click-soft",
                 hook_gain, "hook", "mở đầu — tiêu đề / con số chính hiện lên")]

    # Motion on every scene change; reverse whoosh bridges the loop back to frame 0.
    # Anchor in the SILENCE just before the cut, not on the first spoken word —
    # that gap is where a short sounds empty, and an unmasked whoosh can be heard.
    # A scale/expansion beat earns the topic's longer whoosh even in a long short.
    scale_re = r"phóng|thành|tỷ|triệu|billion|million|scale|expand|grow|→|tiến tới"
    for scene in scenes[1:]:
        sid = scene.get("id", "scene")
        idx = nearest_line(lines, float(scene["start"]))
        is_loop = any(k in str(sid).lower() for k in LOOP_IDS)
        is_scale = bool(re.search(scale_re, str(scene.get("visual", "")), re.I))
        sound = ("whoosh-reverse" if is_loop else
                 p["transition"] if is_scale or len(scenes) < 5 else "whoosh-soft")
        sound = use(sound, "whoosh-soft")
        cut = min(float(scene["start"]), float(lines[idx]["start"]))
        prev_end = float(lines[idx - 1]["end"]) if idx > 0 else 0.0
        at = round(max(prev_end + 0.05, cut - 0.25), 2)
        events.append(ev(at, sound, GAIN[sound], sid,
                         f"chuyển cảnh {sid} (trước cắt {cut:.2f}s) — {str(scene.get('visual', ''))[:48]}"))

    # Fill the 2 longest speech gaps with a very quiet topic texture. Silence is
    # still the default; this only stops a 7-10 s stretch from sounding dead.
    if p.get("texture"):
        gaps = []
        for i in range(len(lines) - 1):
            gap = float(lines[i + 1]["start"]) - float(lines[i]["end"])
            if gap > 5:
                gaps.append((gap, round(float(lines[i]["end"]) + 0.4, 2)))
        for _gap, at in sorted(gaps, reverse=True)[:2]:
            events.append(ev(at, use(p["texture"], "clock-tick-soft"), p["texture_gain"],
                             "texture", "nền nhẹ trong khoảng lặng giữa hai câu thoại",
                             optional=True))

    # Two hero reveals: middle line (build-and-drop) and the payoff line before the loop.
    heroes = []
    if len(lines) >= 3:
        heroes.append((max(1, len(lines) // 2 - 1), "first"))
    heroes.append((max(0, len(lines) - 2), "last"))
    seen = set()
    for li, which in heroes:
        if li in seen or li >= len(lines):
            continue
        seen.add(li)
        line = lines[li]
        digits = digit_words(line)
        at = (digits[0][0] if which == "first" else digits[-1][0]) if digits else first_word(line)
        if any(abs(e["at_s"] - at) < 0.25 for e in events):
            continue
        label = "số liệu" if digits else "câu chốt"
        events.append(ev(round(max(0.1, at - 0.9), 2), "riser-soft", GAIN["riser-soft"],
                         "hero", f"HERO (build) — trước {label} ở {at:.2f}s"))
        drop = use(p["hero"], "pop-reveal")
        events.append(ev(at, drop, GAIN.get(drop, 1), "hero",
                         f"HERO (drop) — {label} rơi đúng từ nói tại {at:.2f}s"))

    # Topic texture: one quiet optional bed, plus a capped click gesture on the
    # number-dense line (milestones landing one after another).
    if p.get("texture"):
        tidx = next((i for i, l in enumerate(lines) if digit_words(l)), 1)
        events.append(ev(round(first_word(lines[tidx]) + 0.3, 2),
                         use(p["texture"], "clock-tick-soft"), p["texture_gain"], "texture",
                         f"nền {topic} — texture nhẹ dưới lời kể", optional=True))
    snap_id = use(p["snap"], "ui-click-soft")
    dense = max(range(len(lines)), key=lambda i: len(digit_words(lines[i]))) if lines else 0
    for at, _val, _w in digit_words(lines[dense])[:3]:
        if not any(abs(e["at_s"] - at) < 0.2 for e in events):
            events.append(ev(at, snap_id, p["snap_gain"], "snap",
                             f"mốc số {_w} tại {at:.2f}s — một cú click", optional=True))

    events.sort(key=lambda e: e["at_s"])
    return events, topic


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--beats", required=True)
    ap.add_argument("--title", help="mặc định lấy beats.json title — chỉ cần truyền khi đổi tiêu đề")
    ap.add_argument("--out", help="đường dẫn sfx-plan.json (mặc định: <project>/sfx-plan.json)")
    ap.add_argument("--print-only", action="store_true", help="chỉ xem cue sheet, không ghi file")
    ap.add_argument("--mix", action="store_true", help="render luôn preview qua tools/mix_sfx.py")
    args = ap.parse_args()

    beats_path = os.path.abspath(args.beats)
    with open(beats_path, encoding="utf-8") as f:
        beats = json.load(f)
    title = args.title or beats.get("title", "")
    composition = beats.get("composition") or "".join(
        w.capitalize() for w in beats.get("id", "").split("-") if w.isascii())
    project_rel = os.path.relpath(os.path.dirname(beats_path), ROOT)
    end_s = float(beats.get("format", {}).get("durationSec", 60))
    available = load_catalog_ids()

    events, topic = build_events(beats, title, available)
    plan = {
        "master": f"remotion/out/{composition}-voiced.mp4",
        "master_fps": int(beats.get("format", {}).get("fps", 30)),
        "catalog": "media/library/sfx/catalog.json",
        "render": {
            "preview": f"remotion/out/{composition}-voiced.mp4",
            "out": f"{project_rel}/output/{beats.get('id', 'short')}-sfx.mp4",
            "end_s": end_s,
            "duck": True,
        },
        "generated_by": f"tools/auto_sfx.py (title={title!r}, topic={topic})",
        "note": ("Tự động từ TIÊU ĐỀ + beats.json: transitions theo beats[], mọi at_s lấy từ "
                 "word time thật của whisper-vi trong vo[]. Library-first, không tạo clip mới. "
                 "Chỉnh gain_db / optional / at_s trong file này nếu cần."),
        "events": events,
    }

    out_path = os.path.abspath(args.out) if args.out else os.path.join(os.path.dirname(beats_path), "sfx-plan.json")
    print(f"topic={topic}  title={title!r}  events={len(events)}")
    print(f"  {'at_s':>7}  {'sfx_id':<16} {'gain':>5}  cue")
    for e in events:
        opt = " (opt)" if e.get("optional") else ""
        print(f"  {e['at_s']:>7.2f}  {e['sfx_id']:<16} {e['gain_db']:>4}dB  {e['cue'][:58]}{opt}")
    if args.print_only:
        return
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(plan, f, indent=2, ensure_ascii=False)
    print(f"plan -> {os.path.relpath(out_path, ROOT)}")

    if args.mix:
        subprocess.run([sys.executable, os.path.join(ROOT, "tools/mix_sfx.py"),
                        os.path.relpath(out_path, ROOT)], cwd=ROOT, check=True)


if __name__ == "__main__":
    main()
