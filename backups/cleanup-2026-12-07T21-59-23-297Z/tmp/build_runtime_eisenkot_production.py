#!/usr/bin/env python3
"""Build RUNTIME PROPS for eisenkot-israel-2026-12-07 PRODUCTION (no watermark).

C-04 đã APPROVE + sự kiện confirmed (nguồn chính thức + 9 báo độc lập).
YELLOW safety chỉ do từ "Israel" (war_conflict, cố hữu của tin, không phải nội
dung vi phạm). Editor quyết định bỏ watermark REVIEW ONLY -> production render
không reviewLabel. Không TTS -> subtitleSegments rỗng (fallback whole-subtitle).
"""
import json
from pathlib import Path

ROOT = Path('/Users/duongdev/Desktop/yt/vietnam-news-starter')
SB = ROOT / 'data/storyboards/eisenkot-israel-2026-12-07.json'
OUT = ROOT / 'data/runtime/eisenkot-israel-2026-12-07-production.json'

sb = json.loads(SB.read_text(encoding='utf-8'))
scenes = sb['scenes']

props = {
    'tone': sb['tone'],
    'title': sb['title'],
    'kicker': sb['kicker'],
    'subtitle': sb['subtitle'],
    'source': sb['source'],
    'verificationStatus': sb.get('verificationStatus', ''),
    'totalDurationSeconds': sb['totalDurationSeconds'],
    'edition': 'world',
    'category': 'news',
    'scenes': scenes,
    'subtitleSegments': [],   # chưa TTS
    'audioSrc': None,
    # PRODUCTION: không reviewLabel -> không có watermark "REVIEW ONLY".
    'highlightColor': sb['palette']['accentAmber'],
    'tickerItems': [],
    'tickerMode': 'off',
    'sourceStoryboard': str(SB.relative_to(ROOT)),
    'safetyVerdict': sb.get('safetyVerdict', 'YELLOW'),
    'productionNote': 'Editor-approved production render (C-04 approved, confirmed). YELLOW do "Israel" (intrinsic), không phải nội dung vi phạm. Bỏ watermark theo yêu cầu. Không tự đăng YouTube.',
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(props, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'WROTE {OUT.name} | {len(scenes)} scenes | total {props["totalDurationSeconds"]}s | reviewLabel={"NONE (production)"}')
