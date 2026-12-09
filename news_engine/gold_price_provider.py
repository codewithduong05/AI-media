#!/usr/bin/env python3
"""Gold price adapter — SJC / DOJI published price boards.

Sources:
  SJC  https://www.sjc.com.vn/bieu-do-gia-vang
  DOJI https://banggia.doji.vn/

Rules: keep the brand separate, take both buy and sell, read the board's own
timestamp, and never call a periodically-updated board "realtime". If no
trustworthy timestamp can be determined, return [] (unavailable). A reviewed
manual JSON is supported via news_engine/manual/gold.json.
"""
import json
import os
import re
import urllib.request
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANUAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "manual", "gold.json")
VN_TZ = timezone(timedelta(hours=7))
BOARDS = {
    "SJC": "https://www.sjc.com.vn/bieu-do-gia-vang",
    "DOJI": "https://banggia.doji.vn/",
}


def _iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _load_manual() -> list:
    if not os.path.exists(MANUAL):
        return []
    try:
        with open(MANUAL, encoding="utf-8") as f:
            doc = json.load(f)
    except (OSError, ValueError):
        return []
    observed, valid = doc.get("observedAt"), doc.get("validUntil")
    if not observed or not valid:
        return []
    if datetime.now(timezone.utc) > datetime.fromisoformat(valid.replace("Z", "+00:00")):
        return []  # stale → hide
    out = []
    for row in doc.get("boards", []):
        out.append({
            "id": "gold-" + row.get("id", ""),
            "category": "gold",
            "label": f"GIÁ VÀNG {row.get('brand', 'SJC')}",
            "value": f"MUA {row.get('buy', '')} · BÁN {row.get('sell', '')}",
            "detail": f"theo bảng giá {row.get('brand', 'SJC')}",
            "unit": row.get("unit", "đồng/lượng"),
            "sourceName": row.get("sourceName", "SJC"),
            "sourceUrl": row.get("sourceUrl", BOARDS.get(row.get("brand", "SJC"), "")),
            "observedAt": observed,
            "fetchedAt": doc.get("fetchedAt", observed),
            "validUntil": valid,
            "status": "verified",
            "attribution": "Giá cập nhật theo đợt của thương hiệu, không phải giá realtime",
        })
    return out


def fetch_gold() -> list:
    manual = _load_manual()
    if manual:
        return manual
    # Automatic board scraping is skipped unless a trustworthy timestamp is
    # present in the fetched HTML. We do not bypass bot/paywall protections.
    out = []
    now = datetime.now(timezone.utc)
    for brand, url in BOARDS.items():
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "MatKeNews/1.0"})
            with urllib.request.urlopen(req, timeout=10) as r:
                html = r.read(500_000).decode("utf-8", "ignore")
        except Exception as exc:
            print(f"gold: {brand} fetch failed ({type(exc).__name__}) — skipping", file=__import__("sys").stderr)
            continue
        # Require an explicit timestamp-looking string before using any board.
        stamp = re.search(r"(?<![0-9])([0-9]{1,2}[/:][0-9]{1,2}[/:][0-9]{2,4})", html)
        if not stamp:
            print(f"gold: {brand} has no reliable timestamp — ticker off", file=__import__("sys").stderr)
            continue
        # Without a structured, parseable price table we still refuse to guess.
        print(f"gold: {brand} needs editor-reviewed manual table — ticker off", file=__import__("sys").stderr)
    return out
