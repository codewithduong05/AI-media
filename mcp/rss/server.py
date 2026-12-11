from __future__ import annotations

import json
import logging
import os
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from typing import Any
from pathlib import Path
import feedparser
from mcp.server.fastmcp import FastMCP

from international import (
    REGISTRY_PATH,
    brief,
    deduplicate,
    enabled_sources,
    enrich,
    fetch_feed,
    has_any_keyword,
    hours_to_int,
    load_registry,
    vn_time,
    within_hours,
)

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("vietnam-news-rss")
mcp = FastMCP("vietnam-news-rss")
BASE = "https://news.google.com/rss/search?q={}&hl=vi&gl=VN&ceid=VN:vi"
DOMAINS = ["vnexpress.net", "tuoitre.vn", "thanhnien.vn", "dantri.com.vn", "vietnamnet.vn"]
CATEGORIES = {
    "all": "tin Việt Nam",
    "policy": "Việt Nam chính sách quốc hội chính phủ",
    "society": "Việt Nam xã hội đời sống",
    "economy": "Việt Nam kinh tế doanh nghiệp thị trường",
    "technology": "Việt Nam công nghệ AI an ninh mạng",
    "education_health": "Việt Nam giáo dục y tế",
    "traffic": "Việt Nam giao thông tai nạn đường bộ",
    "sports": "Việt Nam thể thao bóng đá",
    "culture": "Việt Nam văn hóa giải trí",
}


def _google_rss(query: str) -> list[dict[str, Any]]:
    url = BASE.format(urllib.parse.quote(query, safe=""))
    request = urllib.request.Request(url, headers={"User-Agent": "VIETNAM-NEWS-RSS-MCP/0.1"})
    with urllib.request.urlopen(request, timeout=18) as response:
        payload = response.read(2_000_000)
    parsed = feedparser.parse(payload)
    rows: list[dict[str, Any]] = []
    for entry in parsed.entries:
        source = entry.get("source", {}) or {}
        published_iso = ""
        if entry.get("published_parsed"):
            try:
                dt = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)
                published_iso = dt.isoformat()
            except (TypeError, ValueError):
                pass
        rows.append({
            "title": entry.get("title", "").strip(),
            "url": entry.get("link", ""),
            "source": source.get("title", "Google News RSS"),
            "published": entry.get("published", ""),
            "published_utc": published_iso,
            "summary": entry.get("summary", "")[:1200],
            "query": query,
        })
    return rows


def _within_hours(item: dict[str, Any], hours_back: int) -> bool:
    if hours_back <= 0 or not item.get("published_utc"):
        return True
    try:
        dt = datetime.fromisoformat(item["published_utc"])
        return dt >= datetime.now(timezone.utc) - timedelta(hours=hours_back)
    except ValueError:
        return True


def _collect(queries: list[str], hours_back: int, limit: int) -> list[dict[str, Any]]:
    found: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=min(4, len(queries) or 1)) as pool:
        jobs = [pool.submit(_google_rss, q) for q in queries]
        for job in as_completed(jobs):
            try:
                found.extend(job.result())
            except Exception as exc:
                log.warning("RSS query failed: %s", exc)
    unique: dict[str, dict[str, Any]] = {}
    for item in found:
        key = item.get("url") or item.get("title")
        if key and _within_hours(item, hours_back):
            unique[key] = item
    rows = list(unique.values())
    rows.sort(key=lambda x: x.get("published_utc", ""), reverse=True)
    return rows[:max(1, min(limit, 40))]


@mcp.tool()
def get_latest_news(category: str = "all", hours_back: int = 24, limit: int = 15) -> str:
    """Get recent Vietnamese news candidates from Google News RSS. category: all, policy, society, economy, technology, education_health, traffic, sports, culture."""
    key = category.strip().lower()
    topic = CATEGORIES.get(key, CATEGORIES["all"])
    queries = [topic] + [f"site:{domain} {topic}" for domain in DOMAINS[:3]]
    rows = _collect(queries, max(0, min(hours_back, 168)), limit)
    return json.dumps({"category": key, "hours_back": hours_back, "count": len(rows), "items": rows}, ensure_ascii=False, indent=2)


@mcp.tool()
def search_news(query: str, hours_back: int = 72, limit: int = 15, add_vietnam_context: bool = True) -> str:
    """Search Vietnamese news RSS for a subject. Returns titles, URLs, timestamps and snippets; it does not verify truth."""
    clean = query.strip()
    if not clean:
        return json.dumps({"error": "query must not be empty"}, ensure_ascii=False)
    q = f"{clean} Việt Nam" if add_vietnam_context else clean
    queries = [q] + [f"site:{domain} {q}" for domain in DOMAINS[:3]]
    rows = _collect(queries, max(0, min(hours_back, 720)), limit)
    return json.dumps({"query": clean, "hours_back": hours_back, "count": len(rows), "items": rows}, ensure_ascii=False, indent=2)


@mcp.tool()
def list_news_domains() -> str:
    """List publisher domains used as discovery hints. Google News RSS is an aggregator; open and cite original publisher before publishing."""
    return json.dumps({"domains": DOMAINS, "note": "Domains are search hints, not endorsements or proof of independence."}, ensure_ascii=False, indent=2)


@mcp.tool()
def get_youtube_channel_videos(channel_id: str, limit: int = 10) -> str:
    """Read recent public uploads from one known YouTube channel ID using its public RSS feed; no YouTube API key is needed."""
    clean = channel_id.strip()
    if not clean or not clean.startswith("UC"):
        return json.dumps({"error": "Provide a YouTube channel ID beginning with UC; do not provide a handle or video ID."}, ensure_ascii=False)
    url = f"https://www.youtube.com/feeds/videos.xml?channel_id={urllib.parse.quote(clean, safe='')}"
    request = urllib.request.Request(url, headers={"User-Agent": "VIETNAM-NEWS-RSS-MCP/0.1"})
    try:
        with urllib.request.urlopen(request, timeout=18) as response:
            payload = response.read(1_000_000)
        parsed = feedparser.parse(payload)
        rows = []
        for entry in parsed.entries[:max(1, min(limit, 25))]:
            rows.append({
                "title": entry.get("title", ""),
                "url": entry.get("link", ""),
                "published": entry.get("published", ""),
                "channel": entry.get("author", ""),
            })
        return json.dumps({"channel_id": clean, "count": len(rows), "items": rows}, ensure_ascii=False, indent=2)
    except Exception as exc:
        return json.dumps({"channel_id": clean, "error": str(exc)}, ensure_ascii=False)


# ---------------------------------------------------------------------------
# International news desk (new). Vietnamese tools above are unchanged.
# ---------------------------------------------------------------------------

def _collect_international(categories: list[str], hours_back: Any, limit: int) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Fetch enabled sources for the given registry categories, sequential-friendly.

    Uses a small thread pool (max 4) to stay within 8GB RAM constraints.
    Time filters: 6h / 24h / 48h / 168h (7 days).
    """
    hours = hours_to_int(hours_back)
    wanted = [s for s in enabled_sources() if s["category"] in categories]
    found: list[dict[str, Any]] = []
    health: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=min(4, len(wanted) or 1)) as pool:
        jobs = {pool.submit(fetch_feed, s): s for s in wanted}
        for job in as_completed(jobs):
            source = jobs[job]
            try:
                rows, h = job.result()
                found.extend(rows)
                health.append(h)
            except Exception as exc:
                log.warning("International feed failed %s: %s", source["source_id"], exc)
                health.append({
                    "source_id": source["source_id"],
                    "http_status": None,
                    "entry_count": 0,
                    "newest_utc": "",
                    "has_dates": False,
                    "error": str(exc)[:160],
                })
    items = enrich([i for i in found if within_hours(i, hours)])
    items = deduplicate(items)
    # Không cắt ở đây: caller sẽ sắp xếp theo chuyên mục rồi mới cắt limit (B-02).
    # Giữ một trần an toàn để tránh trả quá nhiều item vào context của model.
    return items[:200], health


def _limit(items: list[dict[str, Any]], limit: int, cap: int = 40) -> list[dict[str, Any]]:
    """Cắt sau khi caller đã sắp xếp theo ưu tiên chuyên mục."""
    return items[:max(1, min(limit, cap))]


def _result(scope: str, categories: list[str], hours_back: Any, limit: int, items: list[dict[str, Any]], health: list[dict[str, Any]]) -> str:
    return json.dumps({
        "scope": scope,
        "categories": categories,
        "hours_back": hours_to_int(hours_back),
        "timezone": {"standard": "UTC", "display": "Asia/Ho_Chi_Minh"},
        "count": len(items),
        "feed_health": health,
        "disclaimer": "RSS headlines are discovery only. Do not reuse full text, images or video without rights. Verify original article before publishing.",
        "items": [brief(i) for i in items],
    }, ensure_ascii=False, indent=2)


@mcp.tool()
def get_world_news(hours_back: Any = 24, limit: int = 12) -> str:
    """World breaking news from registered international RSS feeds (BBC/Guardian/DW/France24/NPR/NYT/CNA + Reuters/AP via Google News). Timezone: UTC with Asia/Ho_Chi_Minh display."""
    items, health = _collect_international(["world", "wire"], hours_back, limit)
    return _result("world_breaking", ["world", "wire"], hours_back, limit, _limit(items, limit), health)


@mcp.tool()
def get_international_politics(hours_back: Any = 24, limit: int = 12) -> str:
    """International politics: US, China, Russia, Europe, Japan/Korea, ASEAN, diplomacy, conflicts, elections, sanctions, security. Multiple independent sources required for sensitive claims."""
    items, health = _collect_international(["politics", "world", "wire"], hours_back, limit)
    politics = [i for i in items if i.get("topic") == "international_politics"]
    rest = [i for i in items if i.get("topic") != "international_politics"]
    return _result("international_politics", ["politics", "world", "wire"], hours_back, limit, _limit(politics + rest, limit), health)


@mcp.tool()
def get_international_technology(hours_back: Any = 24, limit: int = 12) -> str:
    """International technology: AI, chips, robots, cybersecurity, space, biotech, big tech. Company PR is NOT independent evidence of product performance."""
    items, health = _collect_international(["technology", "science", "wire"], hours_back, limit)
    tech = [i for i in items if i.get("topic") == "international_technology"]
    rest = [i for i in items if i.get("topic") != "international_technology"]
    core = ("ai", "artificial intelligence", "openai", "nvidia", "chip", "semiconductor", "robot", "cyber", "hacker", "space", "quantum", "biotech", "model")
    def tech_rank(i: dict[str, Any]) -> tuple:
        hay = (i.get("headline_original", "") + " " + i.get("summary", "")).lower()
        has_core = has_any_keyword(hay, core)
        return (1 if has_core else 0, i.get("freshness_score", 0))
    tech.sort(key=tech_rank, reverse=True)
    return _result("international_technology", ["technology", "science", "wire"], hours_back, limit, _limit(tech + rest, limit), health)


@mcp.tool()
def get_international_society(hours_back: Any = 24, limit: int = 12) -> str:
    """International society: disasters, global health, education, migration, human rights, inequality, climate, humanitarian crises. Social-media content is not evidence until verified."""
    items, health = _collect_international(["world", "science", "health", "wire"], hours_back, limit)
    society = [i for i in items if i.get("topic") == "international_society"]
    rest = [i for i in items if i.get("topic") != "international_society"]
    core = ("flood", "earthquake", "wildfire", "disaster", "health", "disease", "who", "refugee", "human rights", "climate", "hunger", "humanitarian", "migration")
    def society_rank(i: dict[str, Any]) -> tuple:
        hay = (i.get("headline_original", "") + " " + i.get("summary", "")).lower()
        return (1 if has_any_keyword(hay, core) else 0, i.get("freshness_score", 0))
    society.sort(key=society_rank, reverse=True)
    return _result("international_society", ["world", "science", "health", "wire"], hours_back, limit, _limit(society + rest, limit), health)


@mcp.tool()
def get_global_trending(hours_back: Any = 24, limit: int = 10) -> str:
    """Top global stories across politics, technology, society and world, ranked by freshness, corroboration and Vietnam relevance. Compact output for model context."""
    items, health = _collect_international(["world", "politics", "technology", "science", "health", "wire"], hours_back, 40)
    def rank(i: dict[str, Any]) -> tuple:
        rel = {"direct": 3, "indirect": 2, "low": 1}.get(i.get("vietnam_relevance", "low"), 1)
        return (i.get("freshness_score", 0), min(i.get("independent_source_count", 1), 5), rel)
    items.sort(key=rank, reverse=True)
    return _result("global_trending", ["world", "politics", "technology", "science", "health", "wire"], hours_back, limit, items[:max(1, min(limit, 20))], health)


@mcp.tool()
def search_international_news(query: str, hours_back: Any = 72, limit: int = 12) -> str:
    """Search registered international RSS feeds by keyword. Returns discovery candidates only; does not verify truth or translate headlines."""
    clean = query.strip()
    if not clean:
        return json.dumps({"error": "query must not be empty"}, ensure_ascii=False)
    hours = hours_to_int(hours_back, 72)
    needles = [n.lower() for n in clean.split()]
    found: list[dict[str, Any]] = []
    health: list[dict[str, Any]] = []
    for source in enabled_sources():
        try:
            rows, h = fetch_feed(source)
            found.extend(rows)
            health.append(h)
        except Exception as exc:
            log.warning("Search feed failed %s: %s", source["source_id"], exc)
            health.append({"source_id": source["source_id"], "error": str(exc)[:160]})
    matched = [i for i in enrich(found) if within_hours(i, hours) and any(n in i.get("headline_original", "").lower() or n in i.get("summary", "").lower() for n in needles)]
    items = deduplicate(matched)[:max(1, min(limit, 40))]
    return _result(f"search:{clean}", ["all_international"], hours_back, limit, items, health)


@mcp.tool()
def compare_international_sources(topic: str, hours_back: Any = 72, limit: int = 8) -> str:
    """Compare how different international outlets cover the same topic. Flags wire-derived copies that must not count as independent sources."""
    clean = topic.strip()
    if not clean:
        return json.dumps({"error": "topic must not be empty"}, ensure_ascii=False)
    hours = hours_to_int(hours_back, 72)
    needles = [n.lower() for n in clean.split()]
    found: list[dict[str, Any]] = []
    for source in enabled_sources():
        try:
            rows, _ = fetch_feed(source)
            found.extend(rows)
        except Exception as exc:
            log.warning("Compare feed failed %s: %s", source["source_id"], exc)
    matched = [i for i in enrich(found) if within_hours(i, hours) and any(n in i.get("headline_original", "").lower() or n in i.get("summary", "").lower() for n in needles)]
    grouped = deduplicate(matched)[:max(1, min(limit, 20))]
    return json.dumps({
        "topic": clean,
        "hours_back": hours,
        "groups": [
            {
                "headline_original": g["headline_original"],
                "primary_publisher": g["publisher"],
                "url": g["url"],
                "published_utc": g["published_utc"],
                "published_vn": g["published_vn"],
                "verification_status": g["verification_status"],
                "corroborating_sources": g["corroborating_sources"],
                "warning": "Wire-derived entries from Google News aggregator are NOT independent sources.",
            }
            for g in grouped
        ],
        "note": "Comparison is based on RSS snippets only. Open each original article and credit publisher before using.",
    }, ensure_ascii=False, indent=2)


@mcp.tool()
def get_source_metadata(source_id: str = "") -> str:
    """Get metadata for international RSS sources from the registry. Empty source_id lists all sources."""
    registry = load_registry()
    if source_id:
        match = [s for s in registry["sources"] if s["source_id"] == source_id.strip().lower()]
        if not match:
            return json.dumps({"error": f"unknown source_id: {source_id}"}, ensure_ascii=False)
        return json.dumps({"source": match[0]}, ensure_ascii=False, indent=2)
    return json.dumps({
        "registry_schema": registry["schema_version"],
        "timezone": registry["timezone"],
        "categories": registry["categories"],
        "sources": registry["sources"],
    }, ensure_ascii=False, indent=2)


def _write_registry_atomic(registry: dict[str, Any]) -> None:
    """Ghi registry qua file tạm cùng thư mục rồi os.replace — tránh file hỏng khi crash giữa chừng."""
    payload = json.dumps(registry, ensure_ascii=False, indent=2) + "\n"
    REGISTRY_PATH.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=".registry-", suffix=".tmp", dir=str(REGISTRY_PATH.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(payload)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_name, REGISTRY_PATH)
    except BaseException:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def _check_one_feed(source: dict[str, Any], now_iso: str, timeout: int) -> dict[str, Any]:
    """Kiểm tra một feed. Phân biệt lỗi mạng tạm thời với lỗi HTTP thực sự.

    Chỉ lỗi HTTP 4xx/5xx lặp lại hoặc feed rỗng dai ngày mới đủ điều kiện tắt nguồn;
    lỗi mạng/timeout không bao giờ tự động ghi `enabled=false`.
    """
    try:
        _, h = fetch_feed(source, timeout=timeout)
    except urllib.error.HTTPError as exc:
        return {
            "source_id": source["source_id"],
            "feed_status": "unhealthy_error",
            "error_class": "http",
            "http_status": exc.code,
            "disable_candidate": 400 <= exc.code < 600,
            "error": f"HTTP {exc.code}"[:160],
            "last_checked": now_iso,
        }
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        return {
            "source_id": source["source_id"],
            "feed_status": "unhealthy_network",
            "error_class": "network",
            "disable_candidate": False,
            "error": str(exc)[:160],
            "last_checked": now_iso,
        }
    except Exception as exc:
        return {
            "source_id": source["source_id"],
            "feed_status": "unhealthy_error",
            "error_class": "parse",
            "disable_candidate": False,
            "error": str(exc)[:160],
            "last_checked": now_iso,
        }

    newest = h.get("newest_utc", "")
    age_h = None
    if newest:
        try:
            dt = datetime.fromisoformat(newest.replace("Z", "+00:00"))
            age_h = round((datetime.now(timezone.utc) - dt).total_seconds() / 3600, 1)
        except (TypeError, ValueError):
            age_h = None
    if h["entry_count"] == 0:
        status = "unhealthy_empty"
    elif not h["has_dates"]:
        status = "healthy_no_dates"
    elif age_h is not None and age_h > 168:
        status = "unhealthy_stale"
    elif age_h is not None and age_h > 72:
        status = "healthy_stale"
    else:
        status = "healthy"
    # Feed rỗng đây là tín hiệu tắt nguồn, nhưng chỉ khi đã từng có dữ liệu (không phải feed mới).
    disable_candidate = status == "unhealthy_empty" and bool(source.get("last_checked"))
    h.update({
        "feed_status": status,
        "age_hours": age_h,
        "last_checked": now_iso,
        "error_class": "ok",
        "disable_candidate": disable_candidate,
    })
    return h


@mcp.tool()
def validate_feed_health(source_id: str = "") -> str:
    """Check each registered RSS feed over HTTP and with a real RSS parser. Marks unhealthy/empty/stale feeds and writes feed_status + last_checked back to the registry. HTTP 200 alone is NOT proof of fresh data."""
    registry = load_registry()
    targets = [s for s in registry["sources"] if not source_id or s["source_id"] == source_id.strip().lower()]
    if not targets:
        return json.dumps({"error": f"unknown source_id: {source_id}"}, ensure_ascii=False)
    now_iso = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    results: list[dict[str, Any]] = []

    # 21 feed / 4 luồng / 8s mỗi feed => tối đa ~6 lượt * 8s = 48s, an toàn dưới timeout 60s của MCP.
    # fetch_feed nhận timeout tuỳ ý; dùng 8s thay vì mặc định 15s.
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(_check_one_feed, s, now_iso, 8): s for s in targets}
        for future in as_completed(futures):
            source = futures[future]
            try:
                results.append(future.result())
            except Exception as exc:  # chính _check_one_feed đã bắt; đây là lớp an toàn cuối
                results.append({
                    "source_id": source["source_id"],
                    "feed_status": "unhealthy_error",
                    "error_class": "unexpected",
                    "disable_candidate": False,
                    "error": str(exc)[:160],
                    "last_checked": now_iso,
                })

    results.sort(key=lambda r: r.get("source_id", ""))
    any_success = any(r.get("error_class") == "ok" for r in results)

    by_id = {s["source_id"]: s for s in registry["sources"]}
    for result in results:
        entry = by_id.get(result.get("source_id", ""))
        if not entry:
            continue
        entry["feed_status"] = result["feed_status"]
        entry["last_checked"] = now_iso
        # Không tự tắt nguồn vì lỗi mạng/timeout; chỉ tắt khi có bằng chứng HTTP lặp lại hoặc feed rỗng dai ngày.
        if result.get("disable_candidate") and entry.get("consecutive_failures", 0) >= 2:
            entry["enabled"] = False
        if result.get("error_class") == "http":
            entry["consecutive_failures"] = entry.get("consecutive_failures", 0) + 1
        elif result.get("error_class") == "ok":
            entry["consecutive_failures"] = 0

    registry_updated = False
    if any_success or not targets:
        _write_registry_atomic(registry)
        registry_updated = True

    return json.dumps({
        "checked_at": now_iso,
        "count": len(results),
        "results": results,
        "registry_updated": registry_updated,
        "registry_skipped_reason": None if registry_updated else "no_successful_check",
        "registry_path": str(REGISTRY_PATH),
    }, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    mcp.run()
    p = Path("opencode.jsonc")
    config = json.loads(p.read_text())

    servers = config["mcp"]["servers"]

    rss = servers["rss-vietnam"]
    rss["command"] = [
        "uv",
        "run",
        "--project",
        "./mcp/rss",
        "python",
        "./mcp/rss/server.py"
    ]
    rss["protocol"] = "legacy"
    rss["timeout"] = 60000

    p.write_text(
        json.dumps(config, ensure_ascii=False, indent=2) + "\n"
    )

    print("Đã sửa RSS MCP.")
