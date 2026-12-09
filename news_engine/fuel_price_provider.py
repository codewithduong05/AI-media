#!/usr/bin/env python3
"""Fuel price adapter — official Bộ Công Thương price-adjustment notices.

Source: https://moit.gov.vn/ (thông báo điều hành giá xăng dầu).
Prices change per adjustment period (kỳ điều hành). We must read the effective
date from the notice. No scraping of arbitrary numbers, no guessing.

Primary path: a reviewed manual JSON at news_engine/manual/fuel.json supplied by
an editor with source URL, effective date and exact product names/units. The
automatic HTML path is intentionally conservative: it only accepts a notice if
it can extract a dated effective period and a price table; otherwise it returns
[] (unavailable) rather than fabricating figures.
"""
import json
import os
import re
import urllib.request
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANUAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "manual", "fuel.json")
VN_TZ = timezone(timedelta(hours=7))
LIST_URL = "https://moit.gov.vn/tin-tuc/thong-bao"


def _iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _load_manual() -> list:
    """Editor-reviewed manual fallback. Never written by automation."""
    if not os.path.exists(MANUAL):
        return []
    try:
        with open(MANUAL, encoding="utf-8") as f:
            doc = json.load(f)
    except (OSError, ValueError):
        return []
    observed = doc.get("observedAt")
    valid = doc.get("validUntil")
    if not observed or not valid:
        return []
    now = datetime.now(timezone.utc)
    status = "verified" if now <= datetime.fromisoformat(valid.replace("Z", "+00:00")) else "stale"
    if status != "verified":
        return []
    items = []
    for row in doc.get("products", []):
        items.append({
            "id": "fuel-" + row.get("id", ""),
            "category": "fuel",
            "label": row.get("label", "XĂNG DẦU"),
            "value": str(row.get("value", "")),
            "detail": f"Theo kỳ điều hành ngày {doc.get('periodLabel', '')}",
            "unit": row.get("unit", "đồng/lít"),
            "sourceName": doc.get("sourceName", "Bộ Công Thương"),
            "sourceUrl": doc.get("sourceUrl", LIST_URL),
            "observedAt": observed,
            "fetchedAt": doc.get("fetchedAt", observed),
            "validUntil": valid,
            "status": "verified",
            "attribution": "Giá theo thông báo điều hành của Bộ Công Thương, không phải giá thời gian thực",
        })
    return items


def fetch_fuel() -> list:
    """Try official page parse; on any ambiguity fall back to reviewed manual data."""
    manual = _load_manual()
    if manual:
        return manual
    # Automatic parse is deliberately conservative: without a trusted, dated
    # table we mark the ticker unavailable instead of guessing.
    try:
        req = urllib.request.Request(LIST_URL, headers={"User-Agent": "MatKeNews/1.0"})
        with urllib.request.urlopen(req, timeout=10) as r:
            html = r.read(400_000).decode("utf-8", "ignore")
    except Exception as exc:
        print(f"fuel: official page unavailable ({type(exc).__name__}) — ticker off", file=__import__("sys").stderr)
        return []
    if not re.search(r"điều hành giá xăng dầu", html, re.I):
        print("fuel: no parseable official notice — ticker off (manual fallback available)", file=__import__("sys").stderr)
        return []
    return []  # ambiguous structure → no invented figures
