#!/usr/bin/env python3
"""Write script.json + beats-derived narration from the 5 existing vo.gen.ts contracts.

The 5 TSX compositions already carry narration + word times. This tool extracts them
into per-job script.json artifacts (Phase 3), applying only research-approved accuracy
fixes. It never rewrites the composition source.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# job -> (shot id, title, SEO title, tone, narration text overrides by line index,
#         on-screen text beats, source refs)
JOBS = {
    "electrical-plug-holes": {
        "shot": "short-33",
        "title": "Why Do Electrical Plug Prongs Have Holes?",
        "seo_title": "The Real Reason Plug Prongs Have Holes (It's Not Electricity)",
        "tone": "curious, matter-of-fact, lightly surprised",
        "overrides": {
            3: "That detent is mostly gone. Modern outlets grip the blades on their own. Yet most plugs still have the holes.",
            5: "A century-old grip fix, still stamped into most plugs. Not for current. Just a really good idea that stuck.",
        },
        "research": "jobs/electrical-plug-holes/01-research/research.json",
    },
    "charging-cable-bead": {
        "shot": "short-35",
        "title": "What's That Cylinder on Your Charging Cable?",
        "seo_title": "The Bump on Your Charging Cable Explained (It's Not a Magnet)",
        "tone": "curious, technical but plain",
        "overrides": {},
        "research": "jobs/charging-cable-bead/01-research/research.json",
    },
    "soda-bottle-base": {
        "shot": "short-36",
        "title": "Why Do Soda Bottles Have Flower-Shaped Bottoms?",
        "seo_title": "Why Soda Bottles Have Five Feet (The Petaloid Base)",
        "tone": "curious, appreciative of everyday engineering",
        "overrides": {
            5: "Pressure in, strength out. Five little feet holding two liters of fizz. That's the whole trick.",
        },
        "research": "jobs/soda-bottle-base/01-research/research.json",
    },
    "car-mirrors": {
        "shot": "short-32",
        "title": "Why Car Mirrors Say Objects Are Closer Than They Appear",
        "seo_title": "The Real Reason Your Passenger mirror Says Objects Are Closer",
        "tone": "confident, explanatory",
        "overrides": {},
        "research": "jobs/car-mirrors/01-research/research.json",
    },
    "toothpaste-square": {
        "shot": "short-34",
        "title": "What Does the Colored Square on Toothpaste Tubes Mean?",
        "seo_title": "The Toothpaste Square Color Code Is a Myth — Here's the Truth",
        "tone": "myth-busting, playful, certain",
        "overrides": {},
        "research": "jobs/toothpaste-square/01-research/research.json",
    },
}

LINE_RE = re.compile(r"\{ text: '((?:\\.|[^'])*)', start: ([\d.]+), end: ([\d.]+)")


def unescape(s):
    return s.replace("\\'", "'").replace('\\"', '"').replace("\\\\", "\\")


def parse_vo(path):
    out = []
    for m in LINE_RE.finditer(open(path, encoding="utf-8").read()):
        out.append({"text": unescape(m.group(1)),
                    "start": float(m.group(2)), "end": float(m.group(3))})
    return out


def main():
    for job, cfg in JOBS.items():
        vo = parse_vo(os.path.join(ROOT, "remotion", "src", "shots", cfg["shot"], "vo.gen.ts"))
        segments = []
        for i, line in enumerate(vo):
            txt = cfg["overrides"].get(i, line["text"])
            segments.append({
                "id": f"scene-{i+1:02d}",
                "text": txt,
                "start": line["start"],
                "end": line["end"],
                "on_screen_text": [],  # scene titles live in the TSX; see composition
            })
        narration = " ".join(s["text"] for s in segments)
        doc = {
            "video_title": cfg["title"],
            "seo_working_title": cfg["seo_title"],
            "platform": "YouTube Shorts",
            "language": "American English",
            "target_duration_seconds": 44,
            "duration_limits_seconds": [30, 60],
            "format": "9:16 vertical, 1080x1920, 30fps",
            "full_narration": narration,
            "word_count": len(narration.split()),
            "narration_segments": segments,
            "pronunciation_notes": [],
            "intended_emotional_tone": cfg["tone"],
            "estimated_duration": 44.0,
            "source_references": cfg["research"],
            "composition": f"remotion/src/shots/{cfg['shot']}/",
            "accuracy_edits_applied": list(cfg["overrides"].keys()),
        }
        out = os.path.join(ROOT, "jobs", job, "02-script", "script.json")
        with open(out, "w", encoding="utf-8") as f:
            json.dump(doc, f, ensure_ascii=False, indent=2)
        print(f"{job}: {len(narration.split())} words -> {os.path.relpath(out, ROOT)}")


if __name__ == "__main__":
    main()
