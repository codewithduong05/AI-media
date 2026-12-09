#!/usr/bin/env python3
"""Tiny file cache for ticker provider responses.

TTLs respect provider terms: current weather 60 minutes, forecast 24 hours,
manual entries never expire on their own (editor controls validUntil). The cache
prevents repeated calls when generating several videos in one production day.
"""
import json
import os
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.path.join(ROOT, "data", "ticker", "_cache")


def _path(key: str) -> str:
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in key)
    return os.path.join(CACHE_DIR, safe + ".json")


def get(key: str, max_age_seconds: int):
    """Return cached payload if younger than max_age_seconds, else None."""
    p = _path(key)
    if not os.path.exists(p):
        return None
    try:
        with open(p, encoding="utf-8") as f:
            entry = json.load(f)
    except (OSError, ValueError):
        return None
    if time.time() - entry.get("cached_at", 0) > max_age_seconds:
        return None
    return entry.get("payload")


def put(key: str, payload) -> None:
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(_path(key), "w", encoding="utf-8") as f:
        json.dump({"cached_at": time.time(), "payload": payload}, f, ensure_ascii=False)
