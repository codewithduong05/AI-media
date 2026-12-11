"""International news helpers for the VIETNAM-NEWS RSS MCP.

Pure-stdlib + feedparser. Kept separate from server.py so the existing
Vietnamese news tools remain untouched. No network side effects on import.
"""
from __future__ import annotations

import json
import re
import unicodedata
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import feedparser

REGISTRY_PATH = Path(__file__).resolve().parents[2] / "data" / "international" / "source-registry.json"
VN_TZ = timezone(timedelta(hours=7))
USER_AGENT = "VIETNAM-NEWS-RSS-MCP/0.2 (+international desk)"

# Keyword routing used to label international items into the three desks.
POLITICS_KW = (
    "trump", "biden", "congress", "senate", "white house", "president", "prime minister",
    "election", "sanction", "war", "ukraine", "gaza", "israel", "iran", "china", "russia",
    "nato", "diplomacy", "summit", "ceasefire", "military", "defense", "foreign ministry",
    "politics", "government", "parliament", "apec", "asean",
)
TECH_KW = (
    "ai", "artificial intelligence", "openai", "google", "anthropic", "meta", "nvidia",
    "chip", "semiconductor", "robot", "cyber", "hacker", "data breach", "social media",
    "startup", "space", "tesla", "apple", "microsoft", "quantum", "biotech", "model",
)
SOCIETY_KW = (
    "climate", "flood", "earthquake", "wildfire", "disaster", "health", "disease", "who",
    "education", "migration", "refugee", "human rights", "poverty", "inequality", "crime",
    "humanitarian", "hunger", "population", "un ", "united nations", "child", "food",
)
VIETNAM_KW = (
    "vietnam", "viet nam", "hanoi", "ho chi minh", "vietnamese",
)


def load_registry() -> dict[str, Any]:
    return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))


def enabled_sources(category: str | None = None) -> list[dict[str, Any]]:
    registry = load_registry()
    return [
        s for s in registry["sources"]
        if s.get("enabled") and (category is None or s.get("category") == category)
    ]


def normalize_dt(iso: str) -> str:
    """Return UTC ISO-8601 string; empty string when unparseable."""
    if not iso:
        return ""
    try:
        dt = datetime.fromisoformat(iso.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    except ValueError:
        return ""


def vn_time(utc_iso: str) -> str:
    """UTC ISO -> Asia/Ho_Chi_Minh (UTC+7) display string."""
    u = normalize_dt(utc_iso)
    if not u:
        return ""
    dt = datetime.fromisoformat(u.replace("Z", "+00:00")).astimezone(VN_TZ)
    return dt.isoformat()


def fetch_feed(source: dict[str, Any], timeout: int = 15) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Fetch and parse one registry source. Returns (rows, health)."""
    url = source["rss_url"]
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        payload = response.read(3_000_000)
        status = getattr(response, "status", 200)
    parsed = feedparser.parse(payload)
    rows: list[dict[str, Any]] = []
    for entry in parsed.entries:
        published = ""
        if entry.get("published_parsed"):
            try:
                dt = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)
                published = dt.isoformat().replace("+00:00", "Z")
            except (TypeError, ValueError):
                pass
        updated = ""
        if entry.get("updated_parsed"):
            try:
                dt = datetime(*entry.updated_parsed[:6], tzinfo=timezone.utc)
                updated = dt.isoformat().replace("+00:00", "Z")
            except (TypeError, ValueError):
                pass
        link = entry.get("link", "")
        rows.append({
            "headline_original": entry.get("title", "").strip(),
            "headline_vi": "",  # filled by editor/agent, never machine-invented
            "publisher": source["publisher"],
            "source_id": source["source_id"],
            "country": source["country"],
            "source_type": source["source_type"],
            "source_tier": source["source_tier"],
            "published": published,
            "published_utc": normalize_dt(published),
            "published_vn": vn_time(published),
            "updated": updated,
            "updated_utc": normalize_dt(updated),
            "url": link,
            "summary": (entry.get("summary", "") or "")[:800],
            "category_hint": source["category"],
        })
    health = {
        "source_id": source["source_id"],
        "http_status": status,
        "entry_count": len(rows),
        "newest_utc": max((r["published_utc"] for r in rows if r["published_utc"]), default=""),
        "has_dates": any(r["published_utc"] for r in rows),
    }
    return rows, health


def within_hours(item: dict[str, Any], hours: int) -> bool:
    # B-03: item không có ngày không được coi là "mới" khi đang lọc theo cửa sổ thời gian.
    if hours <= 0:
        return True
    published = item.get("published_utc")
    if not published:
        return False
    try:
        dt = datetime.fromisoformat(published.replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return False
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt >= datetime.now(timezone.utc) - timedelta(hours=hours)


ALL_HOUR_OPTIONS = {"6": 6, "24": 24, "48": 48, "168": 168}
# B-04: các cách gõ phổ biến cho 7 ngày.
_HOUR_ALIASES = {
    "7 ngày": 168, "7 ngay": 168, "7d": 168, "7 ngày qua": 168,
    "1 tuần": 168, "1 tuan": 168, "1w": 168, "tuan": 168, "tuần": 168,
    "latest_7d": 168, "6h": 6, "24h": 24, "48h": 48, "168h": 168,
}


def hours_to_int(hours_back: Any, default: int = 24) -> int:
    """Accept 6/24/48/168, 'latest_6h' style strings and '7 ngày' aliases."""
    if hours_back is None:
        return default
    text = str(hours_back).strip().lower()
    if text in _HOUR_ALIASES:
        return _HOUR_ALIASES[text]
    m = re.search(r"(\d+)", text)
    if m:
        value = int(m.group(1))
        # "7 ngày"/"1 tuần" đã nằm trong aliases; số 7 tự thân cũng hiểu là 7 ngày.
        if value in ALL_HOUR_OPTIONS.values():
            return value
        if value == 7 and re.search(r"ngày|ngay|tuần|tuan|d\b|w\b", text):
            return 168
    try:
        value = int(text)
    except ValueError:
        return default
    return value if value in ALL_HOUR_OPTIONS.values() else default


def matches_keyword(hay: str, keyword: str) -> bool:
    """Whole-word / phrase match to avoid 'ai' matching 'said' or 'available'."""
    pattern = r"(?<![a-z])" + re.escape(keyword) + r"(?![a-z])"
    return re.search(pattern, hay) is not None


def has_any_keyword(hay: str, keywords: tuple[str, ...]) -> bool:
    return any(matches_keyword(hay, k) for k in keywords)


def classify_topic(item: dict[str, Any]) -> str:
    """Route an item into one of the three international desks (or world)."""
    hay = " ".join([
        item.get("headline_original", ""),
        item.get("summary", ""),
    ]).lower()
    if has_any_keyword(hay, POLITICS_KW):
        return "international_politics"
    if has_any_keyword(hay, TECH_KW):
        return "international_technology"
    if has_any_keyword(hay, SOCIETY_KW):
        return "international_society"
    return "world_breaking"


def vietnam_relevance(item: dict[str, Any]) -> str:
    hay = " ".join([item.get("headline_original", ""), item.get("summary", "")]).lower()
    if has_any_keyword(hay, VIETNAM_KW):
        return "direct"
    # Second-order relevance: trade, security, supply chains affecting VN.
    if has_any_keyword(hay, ("asean", "apec", "supply chain", "semiconductor", "oil price", "us china", "trade")):
        return "indirect"
    return "low"


def freshness_score(item: dict[str, Any]) -> int:
    u = item.get("published_utc", "")
    if not u:
        return 1
    try:
        dt = datetime.fromisoformat(u.replace("Z", "+00:00"))
        age = (datetime.now(timezone.utc) - dt).total_seconds() / 3600
    except ValueError:
        return 1
    if age <= 6:
        return 5
    if age <= 24:
        return 4
    if age <= 48:
        return 3
    if age <= 168:
        return 2
    return 1


def _title_key(title: str) -> str:
    # B-06: bỏ dấu tiếng Việt thay vì xoá hẳn ký tự (dùng NFD như social_scan.py).
    s = unicodedata.normalize("NFD", title.strip().lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    key = re.sub(r"[^a-z0-9 ]", "", s)
    return re.sub(r"\s+", " ", key)[:120]


def _token_overlap(a: str, b: str) -> float:
    """Jaccard-style overlap of meaningful title tokens."""
    stop = {"the", "a", "an", "in", "on", "at", "to", "of", "for", "and", "with", "is", "as", "by", "from", "its", "after", "over", "new"}
    ta = {t for t in _title_key(a).split() if t not in stop and len(t) > 2}
    tb = {t for t in _title_key(b).split() if t not in stop and len(t) > 2}
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / len(ta | tb)


def deduplicate(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Group by event, not just identical headline.

    First pass: normalized headline equality. Second pass: high token overlap
    (>= 0.6) against an existing group, which catches different headlines
    describing the same event (e.g. two outlets on the same election).

    Wire copies from different publishers are tagged wire_derived and must
    NOT be counted as independent sources by the editor.
    """
    groups: list[list[dict[str, Any]]] = []
    by_key: dict[str, list[dict[str, Any]]] = {}
    for item in items:
        title = item.get("headline_original", "")
        key = _title_key(title) or item.get("url", "")
        target = by_key.get(key)
        if target is None:
            for group in groups:
                if any(_token_overlap(title, g["headline_original"]) >= 0.6 for g in group):
                    target = group
                    break
        if target is None:
            target = []
            groups.append(target)
        target.append(item)
        by_key.setdefault(key, target)
    out: list[dict[str, Any]] = []
    for group in groups:
        group.sort(key=lambda x: x.get("published_utc", ""), reverse=True)
        primary = dict(group[0])
        corroborating = [
            {
                "publisher": g["publisher"],
                "source_id": g["source_id"],
                "url": g["url"],
                "source_type": g.get("source_type", ""),
                "wire_derived": g.get("source_type") == "google_news_search_aggregator",
            }
            for g in group[1:]
        ]
        primary["corroborating_sources"] = corroborating
        primary["independent_source_count"] = sum(
            1 for c in corroborating if not c["wire_derived"]
        ) + 1
        primary["verification_status"] = (
            "SINGLE_SOURCE" if primary["independent_source_count"] == 1 else "MULTI_SOURCE_UNVERIFIED"
        )
        out.append(primary)
    out.sort(key=lambda x: (x.get("published_utc", ""), x.get("freshness_score", 0)), reverse=True)
    return out


def enrich(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Attach topic, Vietnam relevance and freshness before deduplication."""
    for item in items:
        item["topic"] = classify_topic(item)
        item["vietnam_relevance"] = vietnam_relevance(item)
        item["freshness_score"] = freshness_score(item)
    return items


def brief(item: dict[str, Any]) -> dict[str, Any]:
    """Compact projection to keep model context small."""
    return {
        "headline_original": item.get("headline_original", ""),
        "headline_vi": item.get("headline_vi", ""),
        "publisher": item.get("publisher", ""),
        "country": item.get("country", ""),
        "published_utc": item.get("published_utc", ""),
        "published_vn": item.get("published_vn", ""),
        "url": item.get("url", ""),
        "topic": item.get("topic", ""),
        "freshness_score": item.get("freshness_score", 0),
        "vietnam_relevance": item.get("vietnam_relevance", ""),
        "independent_source_count": item.get("independent_source_count", 1),
        "verification_status": item.get("verification_status", ""),
        "corroborating_sources": item.get("corroborating_sources", []),
    }
