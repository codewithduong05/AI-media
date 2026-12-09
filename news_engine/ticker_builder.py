#!/usr/bin/env python3
"""Assemble a frozen ticker snapshot for one story.

Usage:
  python3 news_engine/ticker_builder.py --date 2026-11-30 --story-id <slug> \
      --edition vietnam --category kinh-te [--gold --fuel --weather] [--provider-json <file>]

Writes data/ticker/YYYY-MM-DD/<story-id>.json using create-new semantics: an
existing file is never overwritten; a numeric suffix is appended instead.
No network call happens in Remotion — everything here runs before render.
"""
import argparse
import json
import os
import sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from weather_provider import fetch_weather
from fuel_price_provider import fetch_fuel
from gold_price_provider import fetch_gold


def _iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--date", required=True, help="YYYY-MM-DD (production day)")
    ap.add_argument("--story-id", required=True)
    ap.add_argument("--edition", choices=["vietnam", "world", "mixed"], required=True)
    ap.add_argument("--category", default="", help="story category for topic selection")
    ap.add_argument("--weather", action="store_true")
    ap.add_argument("--fuel", action="store_true")
    ap.add_argument("--gold", action="store_true")
    ap.add_argument("--provider-json", default=None, help="optional reviewed items JSON")
    ap.add_argument("--max-items", type=int, default=3)
    args = ap.parse_args()

    items = []
    if args.weather:
        items += fetch_weather()
    if args.fuel:
        items += fetch_fuel()
    if args.gold:
        items += fetch_gold()
    if args.provider_json:
        with open(os.path.join(ROOT, args.provider_json), encoding="utf-8") as f:
            extra = json.load(f)
        if isinstance(extra, dict):
            extra = extra.get("items", [])
        items += extra if isinstance(extra, list) else []

    # Only verified, non-expired items reach the snapshot.
    now = datetime.now(timezone.utc)
    snapshot_time = _iso(now)
    fresh = []
    for it in items:
        if not isinstance(it, dict) or it.get("status") != "verified":
            continue
        try:
            if datetime.fromisoformat(it["validUntil"].replace("Z", "+00:00")) < now:
                continue
        except (KeyError, ValueError):
            continue
        fresh.append(it)
    fresh = fresh[: args.max_items]

    mode = "off" if not fresh else ("static" if len(fresh) == 1 else "marquee")
    credits = []
    seen = set()
    for it in fresh:
        key = (it.get("sourceName"), it.get("sourceUrl"))
        if key in seen or not key[1]:
            continue
        seen.add(key)
        credits.append({
            "name": key[0],
            "url": key[1],
            "fetchedAt": it.get("fetchedAt", snapshot_time),
            "observedAt": it.get("observedAt"),
            "licenseNote": it.get("attribution", ""),
        })

    snapshot = {
        "storyId": args.story_id,
        "edition": args.edition,
        "generatedAt": snapshot_time,
        "tickerMode": mode,
        "items": fresh,
        "sourceCredits": credits,
        "disclaimer": "Ticker là thông tin tham khảo, có thời hạn; không phải dữ liệu thời gian thực trừ khi nguồn ghi rõ. Số liệu được đóng băng lúc sản xuất.",
    }

    out_dir = os.path.join(ROOT, "data", "ticker", args.date)
    os.makedirs(out_dir, exist_ok=True)
    base = os.path.join(out_dir, args.story_id + ".json")
    out = base
    n = 2
    while os.path.exists(out):  # never overwrite an existing snapshot
        out = os.path.join(out_dir, f"{args.story_id}-{n}.json")
        n += 1
    with open(out, "w", encoding="utf-8") as f:
        json.dump(snapshot, f, ensure_ascii=False, indent=2)
    print(f"snapshot -> {os.path.relpath(out, ROOT)}")
    print(f"items={len(fresh)} mode={mode} credits={len(credits)}")


if __name__ == "__main__":
    main()
