#!/usr/bin/env python3
"""social_scan.py — chuẩn hóa/gom trùng/chấm điểm ứng viên social cho /scan-news.

Không gọi MCP/network. Model gọi tool lấy dữ liệu thô rồi đưa JSON vào script.
Ghi file MỚI trong data/scans/YYYY-MM-DD/<mode>/; tuyệt đối không ghi đè.
"""
from __future__ import annotations

import argparse
import json
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SCANS = ROOT / "data" / "scans"
VALID_MODES = {"tiktok", "youtube", "rss"}
SCORE_FIELDS = (
    "relevance_score", "virality_score", "recency_score",
    "credibility_score", "explainer_score", "visual_score",
)


def now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s).lower()
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def event_id(title: str, date: str, mode: str) -> str:
    key = "-".join(norm(title).split()[:6]) or "item"
    return f"SN{date.replace('-', '')}-{mode[:2].upper()}-{key}"[:80]


def clamp_score(v: Any) -> int | None:
    if v is None or v == "":
        return None
    try:
        return max(1, min(5, int(v)))
    except (TypeError, ValueError):
        return None


def research_index(date: str) -> dict[str, str]:
    """Chỉ đọc data/research/<date>/candidates.json để gắn event trùng research cũ."""
    path = ROOT / "data" / "research" / date / "candidates.json"
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    idx: dict[str, str] = {}
    for c in data.get("candidates", []):
        cid = str(c.get("candidate_id", ""))
        for text in (c.get("event_title", ""), c.get("headline_original", ""), c.get("headline_vi", "")):
            toks = norm(str(text)).split()
            # Lập chỉ mục mọi cụm 4 từ liên tiếp để bắt được tiêu đề dịch khác thứ tự.
            for i in range(len(toks) - 3):
                idx.setdefault(" ".join(toks[i:i + 4]), cid)
    return idx


# Mapping tay cho các sự kiện đã có hồ sơ nhưng tiêu đề scan dùng cách gọi khác.
# Chỉ gán khi tiêu đề scan chứa cụm nhận dạng rõ; không tự suy diễn sự kiện mới.
ALIASES = {
    "iran dung starlink": "C-14",
    "iran duoc cho la dung starlink": "C-14",
    "tay ban nha nghieng ve huu": "C-02",
    "bau cu tay ban nha": "C-02",
    "spain swings right": "C-02",
    "spains conservatives win election": "C-02",
    "spain s conservatives win election": "C-02",
    "icc xet xử cuu tong thong philippines": "C-09",
    "icc trial of ex philippines": "C-09",
    "duterte": "C-09",
    "mua lu mien trung": "C-10",
    "nghi dinh 384": "C-06",
    "vneid": "C-13",
    "moody": "C-01",
    "apec 2027": "C-03",
}


def match_research(c: dict[str, Any], idx: dict[str, str]) -> str | None:
    key = norm(c["title"])
    for alias, cid in ALIASES.items():
        if norm(alias) in key:
            return cid
    toks = norm(c["title"]).split()
    for i in range(len(toks) - 3):
        hit = idx.get(" ".join(toks[i:i + 4]))
        if hit:
            return hit
    return None


def render_report(mode: str, date: str, cands: list[dict[str, Any]], raw_count: int) -> str:
    lines = [
        f"# /scan-news {mode} — {'Trend Radar' if mode == 'tiktok' else 'News Radar' if mode == 'youtube' else 'RSS legacy'} | {date}",
        "",
        f"- Chế độ: `{mode}` · item thô: {raw_count} · ứng viên: {len(cands)}",
        "- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.",
        "- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.",
        "",
        "| Event | P | Viral | Cred | Status | Trùng research |",
        "|---|---|---|---|---|---|",
    ]
    for c in cands:
        lines.append(
            f"| {c['title'][:60]} | {c['priority']} | {c.get('virality_score') or '—'} | "
            f"{c.get('credibility_score') or '—'} | {c['verification_status']} | "
            f"{c.get('already_in_research') or '—'} |"
        )
    dup = [c for c in cands if c.get("already_in_research")]
    corrected = [c for c in cands if c["verification_status"] == "corrected"]
    lines += ["", "## Ghi chú", ""]
    if dup:
        lines.append("- Trùng research cũ (gom chung, **không tạo candidate mới**): " +
                     ", ".join(f"{c['title'][:30]} → {c['already_in_research']}" for c in dup))
    if corrected:
        lines.append("- Tin cũ/phát hiện sai mốc (`corrected`, credibility bị hạ tối đa 2): " +
                     ", ".join(c["title"][:40] for c in corrected))
    if not dup and not corrected:
        lines.append("- Không phát hiện trùng research nào; không có item `corrected`.")
    lines += [
        "", "## Nguồn không truy cập được", "",
        "- Điền trong lượt chạy thực tế nếu có (ví dụ: TikTok Creative Center, Facebook, Threads, DDG bot-blocked). "
        "Không suy ra 'không có trend' từ nguồn bị chặn.",
        "", "**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.",
    ]
    return "\n".join(lines) + "\n"


_VERIFICATION_STATUSES = {"confirmed", "attributed_claim", "disputed", "unverified", "corrected"}
# Các khóa danh sách nguồn trong `corroboration` được gộp (union) khi gom nhóm.
_CORROBORATION_LIST_FIELDS = ("official_sources", "corroborating_sources", "sources")


def _item_status(it: dict[str, Any]) -> str:
    """Trạng thái xác minh của một item thô; chấp nhận cả dạng lồng trong corroboration."""
    corr = it.get("corroboration") if isinstance(it.get("corroboration"), dict) else {}
    raw = str(it.get("verification_status") or corr.get("status") or "unverified").strip().lower()
    return raw if raw in _VERIFICATION_STATUSES else "unverified"


def _merge_corroboration(group_items: list[dict[str, Any]]) -> dict[str, Any]:
    """Gộp corroboration của cả nhóm thay vì giữ của item đầu tiên (B-13/T-12).

    - Mọi trường danh sách nguồn được union, giữ thứ tự xuất hiện đầu.
    - Trạng thái: `corrected`/`disputed` thắng (thận trọng) nếu có bất kỳ item nào.
      `confirmed` chỉ khi có ≥2 item độc lập cùng khai confirmed, hoặc 1 item
      confirmed kèm ≥2 nguồn chính thức phân biệt — không tự nâng confirmed
      chỉ vì một item tự khai. Còn lại: một khai confirmed chưa đủ bằng chứng
      độc lập hạ xuống `attributed_claim`; `attributed_claim` thắng `unverified`.
    """
    merged: dict[str, Any] = {"status": "unverified", "official_sources": []}
    for f in _CORROBORATION_LIST_FIELDS:
        merged[f] = []
    confirmed_items = 0
    confirmed_official: list[str] = []
    statuses: list[str] = []
    for it in group_items:
        corr = it.get("corroboration") if isinstance(it.get("corroboration"), dict) else {}
        status = _item_status(it)
        statuses.append(status)
        for f in _CORROBORATION_LIST_FIELDS:
            vals = corr.get(f)
            if not isinstance(vals, list):
                vals = [vals] if vals else []
            for v in vals:
                if v and str(v) not in [str(x) for x in merged[f]]:
                    merged[f].append(v)
        if status == "confirmed":
            confirmed_items += 1
            for v in (corr.get("official_sources") or []):
                if v and str(v) not in [str(x) for x in confirmed_official]:
                    confirmed_official.append(v)
    if "corrected" in statuses:
        merged["status"] = "corrected"
    elif "disputed" in statuses:
        merged["status"] = "disputed"
    elif confirmed_items >= 2 or (confirmed_items == 1 and len(confirmed_official) >= 2):
        merged["status"] = "confirmed"
    elif confirmed_items == 1 or "attributed_claim" in statuses:
        merged["status"] = "attributed_claim"
    return merged


def dedupe(items: list[dict[str, Any]], date: str, mode: str) -> list[dict[str, Any]]:
    """Gom theo event_id; giữ mọi nguồn & thời điểm phát hiện."""
    grouped: dict[str, dict[str, Any]] = {}
    for it in items:
        eid = str(it.get("event_id") or event_id(str(it.get("title", "")), date, mode))
        if eid not in grouped:
            grouped[eid] = {
                "event_id": eid,
                "title": it.get("title", ""),
                "category": it.get("category", ""),
                "platforms": [],
                "source_urls": [],
                "original_source": it.get("original_source", ""),
                "discovered_at": it.get("discovered_at") or now(),
                "published_at": it.get("published_at"),
                "engagement_metrics": it.get("engagement_metrics"),
                "trend_evidence": [],
                "corroboration": it.get("corroboration") or {"status": "unverified", "official_sources": []},
                "unresolved_questions": list(it.get("unresolved_questions") or []),
                "_scores": [],
            }
        g = grouped[eid]
        for p in (it.get("platforms") or ([it.get("platform")] if it.get("platform") else [])):
            if p and p not in g["platforms"]:
                g["platforms"].append(p)
        for u in (it.get("source_urls") or ([it.get("permalink")] if it.get("permalink") else [])):
            if u and u not in g["source_urls"]:
                g["source_urls"].append(u)
        ev = it.get("trend_evidence")
        if ev:
            g["trend_evidence"].append(ev)
        for q in (it.get("unresolved_questions") or []):
            if q and q not in g["unresolved_questions"]:
                g["unresolved_questions"].append(q)
        g["_scores"].append(it)
    out = []
    for g in grouped.values():
        # Điểm = max của các item cùng sự kiện; credibility lấy min (thận trọng).
        merged: dict[str, Any] = {k: v for k, v in g.items() if k != "_scores"}
        for f in SCORE_FIELDS:
            vals = [clamp_score(x.get(f)) for x in g["_scores"]]
            vals = [v for v in vals if v is not None]
            merged[f] = (min(vals) if f == "credibility_score" else max(vals)) if vals else None
        merged["credibility_score"] = merged["credibility_score"] or 1
        # Gộp corroboration/verification từ MỌI item trong nhóm, không giữ
        # trạng thái của item đầu tiên (B-13/T-12).
        merged["corroboration"] = _merge_corroboration(g["_scores"])
        merged["verification_status"] = merged["corroboration"]["status"]
        # Quy ước hoàn thiện: item bị hiệu chỉnh mốc thời gian / tin cũ trả lại
        # không được giữ điểm credibility cao (dễ đọc nhầm là tin mới đáng tin).
        if merged["verification_status"] == "corrected":
            merged["credibility_score"] = min(int(merged["credibility_score"]), 2)
            merged["recency_error"] = True
        else:
            merged["recency_error"] = False
        merged["editorial_angle"] = g["_scores"][0].get("editorial_angle", "")
        merged["recommended_video_style"] = g["_scores"][0].get("recommended_video_style", "")
        merged["priority"] = max(
            [int(x.get("priority") or 0) for x in g["_scores"]] or [0]
        ) or 1
        out.append(merged)
    out.sort(key=lambda x: (-int(x["priority"]), -(x.get("virality_score") or 0), x["discovered_at"]))
    return out


def write_new(path: Path, obj: Any) -> Path:
    if path.exists():
        n = 2
        while path.with_name(f"{path.stem}-{n}{path.suffix}").exists():
            n += 1
        path = path.with_name(f"{path.stem}-{n}{path.suffix}")
    path.parent.mkdir(parents=True, exist_ok=True)
    content = obj if isinstance(obj, str) else json.dumps(obj, ensure_ascii=False, indent=2) + "\n"
    path.write_text(content, encoding="utf-8")
    return path


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--mode", choices=sorted(VALID_MODES), required=True)
    ap.add_argument("--date", required=True, help="YYYY-MM-DD")
    ap.add_argument("--input", required=True, help="JSON file: list of raw items")
    args = ap.parse_args()

    raw = json.loads(Path(args.input).read_text(encoding="utf-8"))
    items = raw.get("items", []) if isinstance(raw, dict) else raw
    cands = dedupe(items, args.date, args.mode)
    idx = research_index(args.date)
    for c in cands:
        c["already_in_research"] = match_research(c, idx)

    base = SCANS / args.date / args.mode
    paths = {
        "report": write_new(base / "scan-report.md", render_report(args.mode, args.date, cands, len(items))),
        "candidates": write_new(base / "candidates.json", {
            "schema_version": "1.0", "mode": args.mode, "date": args.date,
            "generated_at": now(), "note": "Discovery only. Chưa kiểm chứng, chưa viết kịch bản, chưa đăng.",
            "candidates": cands,
        }),
        "trending": write_new(base / "trending-topics.json", {
            "date": args.date, "mode": args.mode, "generated_at": now(),
            "topics": [
                {"rank": i + 1, "event_id": c["event_id"], "title": c["title"],
                 "platforms": c["platforms"], "virality_score": c.get("virality_score"),
                 "credibility_score": c.get("credibility_score")}
                for i, c in enumerate(cands[:20])
            ],
        }),
        "sources": write_new(base / "sources.json", {
            "date": args.date, "mode": args.mode, "generated_at": now(),
            "sources": [
                {"event_id": c["event_id"], "source_urls": c["source_urls"],
                 "original_source": c["original_source"], "corroboration": c["corroboration"]}
                for c in cands
            ],
        }),
    }
    print(f"mode={args.mode} date={args.date} raw={len(items)} candidates={len(cands)}")
    for k, p in paths.items():
        print(f"{k} -> {p.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
