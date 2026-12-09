#!/usr/bin/env python3
"""Build RUNTIME PROPS for eisenkot-israel-2026-12-07 PREVIEW (REVIEW ONLY).

YELLOW safety verdict -> preview with watermark 'REVIEW ONLY'.
Uses storyboard durationSeconds (no TTS yet). QA B1: runtime MUST carry
'reviewLabel' (not storyboard's 'reviewWatermark'), else preview loses the
watermark. tickerMode off (no verified snapshot for an international story).
"""
import json
from pathlib import Path

ROOT = Path('/Users/duongdev/Desktop/yt/vietnam-news-starter')
SB = ROOT / 'data/storyboards/eisenkot-israel-2026-12-07.json'
OUT = ROOT / 'data/runtime/eisenkot-israel-2026-12-07-preview-review-only.json'

sb = json.loads(SB.read_text(encoding='utf-8'))

# Keep storyboard scenes; drop nothing, but ensure no TTS-dependent fields.
scenes = sb['scenes']

props = {
    'tone': sb['tone'],
    'title': sb['title'],
    'kicker': sb['kicker'],
    'subtitle': sb['subtitle'],
    'source': sb['source'],
    'verificationStatus': sb.get('verificationStatus', ''),
    'totalDurationSeconds': sb['totalDurationSeconds'],
    'edition': 'mixed',
    'category': 'news',
    'scenes': scenes,
    # No TTS yet -> no per-word karaoke; renderer falls back to whole-subtitle.
    'subtitleSegments': [],
    'audioSrc': None,
    # QA B1 fix: watermark is 'reviewLabel' in runtime, not 'reviewWatermark'.
    'reviewLabel': sb.get('reviewWatermark', 'REVIEW ONLY'),
    # N3 fix: keep amber highlight consistent with palette (#F59E0B).
    'highlightColor': sb['palette']['accentAmber'],
    # International explainer: no verified ticker snapshot -> ticker off.
    'tickerItems': [],
    'tickerMode': 'off',
    'sourceStoryboard': str(SB.relative_to(ROOT)),
    'safetyVerdict': sb.get('safetyVerdict', 'YELLOW'),
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(props, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'WROTE {OUT.name} | {len(scenes)} scenes | total {props["totalDurationSeconds"]}s | reviewLabel={props["reviewLabel"]!r}')
for s in scenes:
    print(f'  scene {s["scene"]}: {s["durationSeconds"]}s  ({s["visualType"]})')
