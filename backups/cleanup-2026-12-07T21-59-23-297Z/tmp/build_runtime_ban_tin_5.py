#!/usr/bin/env python3
"""Build runtime props for the 2026-12-04 five-story bulletin.
Uses real sceneTimings from voice.json. No network, no model calls.
"""
import json
from pathlib import Path

ROOT = Path('/Users/duongdev/Desktop/yt/vietnam-news-starter')
SB = ROOT / 'data/storyboards/ban-tin-5-tin-2026-12-04.json'
VOICE = ROOT / 'output/audio/2026-12-04/ban-tin-5-tin-2026-12-04/voice.json'
OUT = ROOT / 'data/runtime/ban-tin-5-tin-2026-12-04-preview-review-only.json'

sb = json.loads(SB.read_text(encoding='utf-8'))
voice = json.loads(VOICE.read_text(encoding='utf-8'))

# sceneTimings: [{scene: 1..7, start, end, durationSeconds}], 1-based matching scene index
timings = {t['scene']: t for t in voice['sceneTimings']}
scenes = []
for s in sb['scenes']:
    t = timings.get(s['scene'])
    dur = round(t['durationSeconds'], 2) if t else float(s['durationSeconds'])
    scenes.append({**s, 'durationSeconds': dur})

total = round(voice['durationSeconds'], 2)

subtitle_segments = []
for s in voice['segments']:
    subtitle_segments.append({
        'start': float(s['start']),
        'end': float(s['end']),
        'text': s.get('text', ''),
        'words': s.get('words', []),
    })

props = {
    'tone': sb['tone'],
    'title': sb['title'],
    'kicker': sb['kicker'],
    'subtitle': sb['subtitle'],
    'source': sb['source'],
    'totalDurationSeconds': total,
    'edition': 'mixed',
    'category': 'news',
    'scenes': scenes,
    'subtitleSegments': subtitle_segments,
    'audioSrc': 'audio/2026-12-04/ban-tin-5-tin-2026-12-04/voice.wav',
    'reviewLabel': 'REVIEW ONLY',
    'tickerItems': [],
    'tickerMode': 'off',
    'tickerSnapshotAt': '2026-12-04T00:00:00Z',
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(props, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'WROTE {OUT.name} | {len(scenes)} scenes | total {total}s | {len(subtitle_segments)} cues')
for s in scenes:
    print(f"  scene {s['scene']}: {s['durationSeconds']}s  ({s['visualType']})")
