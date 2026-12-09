#!/usr/bin/env python3
"""Build RUNTIME PROPS for ban-tin-5-tin-vn-2026-12-07 PREVIEW (REVIEW ONLY).

YELLOW safety (hook_0_5s) -> preview with watermark 'REVIEW ONLY'.
Uses storyboard durationSeconds (no TTS yet). runtime MUST carry 'reviewLabel'
(not storyboard's 'reviewWatermark'). tickerMode off (no verified snapshot).
"""
import json
from pathlib import Path

ROOT = Path('/Users/duongdev/Desktop/yt/vietnam-news-starter')
SB = ROOT / 'data/storyboards/ban-tin-5-tin-vn-2026-12-07.json'
OUT = ROOT / 'data/runtime/ban-tin-5-tin-vn-2026-12-07-preview-review-only.json'

sb = json.loads(SB.read_text(encoding='utf-8'))
scenes = sb['scenes']

props = {
    'tone': sb['tone'],
    'title': sb['title'],
    'kicker': sb.get('kicker', ''),
    'subtitle': sb.get('subtitle', ''),
    'source': sb.get('source', ''),
    'verificationStatus': sb.get('verificationStatus', ''),
    'totalDurationSeconds': sb['totalDurationSeconds'],
    'edition': 'vietnam',
    'category': 'news',
    'scenes': scenes,
    'subtitleSegments': [],   # chưa TTS
    'audioSrc': None,
    'reviewLabel': sb.get('reviewWatermark', 'REVIEW ONLY'),
    'highlightColor': sb['palette']['accentAmber'],
    'tickerItems': [],
    'tickerMode': 'off',
    'sourceStoryboard': str(SB.relative_to(ROOT)),
    'safetyVerdict': sb.get('safetyVerdict', 'YELLOW'),
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(props, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'WROTE {OUT.name} | {len(scenes)} scenes | total {props["totalDurationSeconds"]}s | reviewLabel={props["reviewLabel"]!r}')
