#!/usr/bin/env python3
"""YouTube Editorial Safety & Copyright Guard — MẮT KỂ MEDIA.

Standalone analyzer. Does NOT modify scripts, storyboards, Remotion, TTS or
research data. It reads inputs and writes a report under reports/youtube-safety/.

Commands:
  check   --script FILE [--storyboard FILE] [--video-id ID] [--date YYYY-MM-DD]
  scan    --text "..." [--context news|explain|documentary|commentary|promotional]
  assets  --asset-map FILE   (JSON list of asset records)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports" / "youtube-safety"

# ---------------------------------------------------------------------------
# Sensitive-term lexicon. Presence alone is NOT a violation; context decides.
# ---------------------------------------------------------------------------
SENSITIVE_GROUPS: dict[str, list[str]] = {
    "violence_injury": [
        "giết", "sát hại", "án mạng", "máu me", "chém", "bắn", "đâm", "đánh đập",
        "hành hạ", "thương tích", "bị thương", "tử vong", "chết", "thi thể", "xác chết", "xác người",
        "cắt xẻ", "bạo lực", "tàn sát", "thảm sát", "hãm hiếp", "cưỡng hiếp",
    ],
    "self_harm": [
        "tự sát", "tự tử", "tự hại", "tự gây thương tích", "nhảy lầu", "treo cổ",
        "uống thuốc độc", "cắt cổ tay", "ý định tự tử", "cố tự tử",
    ],
    "sexual": [
        "tình dục", "xâm hại tình dục", "dâm", "khiêu dâm", "mại dâm", "giao dịch tình dục",
        "trần trụi", "khỏa thân", "cưỡng hiếp", "quấy rối tình dục",
    ],
    "drugs": [
        "ma túy", "Drug", "heroin", "cocaine", "meth", "cần sa", " chì", "ngậm đá",
        "chất gây nghiện", "sử dụng chất", "buôn bán ma túy", "lạm dụng chất",
    ],
    "terrorism": [
        "khủng bố", "terror", "ISIS", "al-Qaeda", "Taliban", "tổ chức cực đoan",
        "phần tử cực đoan", "vụ đánh bom", "đánh bom tự sát", "con tin",
    ],
    "war_conflict": [
        "chiến tranh", "xung đột", "cuộc chiến", "bắn phá", "oanh tạc", "tên lửa",
        "bỏ bom", "giao tranh", "tiền tuyến", "chiến tuyến", "thương vong", "tử thương",
        "Ukraine", "Nga", "Israel", "Gaza", "Houthi", "Iran", "Triều Tiên",
    ],
    "profanity": [
        "địt", "dmm", "clgt", "cãi lời", "thằng ngu", "con đ*", "đồ ngu", "vãi",
        "chó", "lồn", "bcht", "fuck", "shit", "damn",
    ],
    "shocking": [
        "kinh hoàng", "ghê rợn", "sốc", "rùng rợn", "tởm", "kinh dị", "tàn khốc",
        "bi thảm", "đau đớn tột cùng", "cảnh tượng kinh hoàng", "chấn động",
    ],
    "hate": [
        "thù ghét", "miệt thị", "kỳ thị", "phân biệt chủng tộc", "phát ngôn thù hận",
        "đuổi đi", "dân tộc thiểu số", "người da màu", "cộng đồng LGBT", "Hồi giáo",
        "Do Thái", "Trung Cộng", "Tàu khựa", "bọn", "lũ", "thằng", "con bé",
    ],
    "dangerous_misinfo": [
        "lừa đảo", "scam", "chiêu trò", "công thức", "hướng dẫn",
        "cách chế", "tự chế", "vũ khí", "chất nổ", "thuốc độc", "giả mạo", "tin đồn",
        "tin sai", "sự thật bị che giấu", "cấm đoán", "bịt tin", "không ai dám nói",
    ],
}

# Words that must never be silently rewritten (news verification cornerstones).
LEGAL_TERMS = [
    "khởi tố", "bị can", "bị cáo", "truy tố", "phê chuẩn", "điều tra", "tạm giam",
    "tại ngoại", "xét xử", "bản án", "cáo buộc", "nghi phạm", "nạn nhân", "vụ án",
]

CLICKBAIT = [
    "kinh hoàng", "ghê rợn", "sốc", "chấn động", "bất ngờ", "không ai ngờ",
    "sự thật", "hỡi ôi", "thương tâm", "xúc động", "tràn nước mắt", "gây tranh cãi",
    "nổi giận", "phẫn nộ", "bị tẩy chay", "vạch trần", "lộ diện", "bị lộ",
]

# Harmless context markers that mitigate sensitivity.
MITIGATING = [
    "theo ", "cơ quan chức năng", "cảnh sát", "công an", "viện kiểm sát", "tòa án",
    "đang điều tra", "được khởi tố", "báo cáo", "thông cáo", "số liệu", "nghiên cứu",
    "đánh giá", "giải thích", "bối cảnh", "lịch sử", "chính sách", "quy định",
    "cảnh báo", "khuyến cáo", "hỗ trợ", "cứu hộ", "điều trị", "phòng ngừa",
]

# Contexts that escalate sensitivity.
ESCALATING_CONTEXTS = {
    "promotional": 2,
    "commentary": 1,
    "explain": 0,
    "news": 0,
    "documentary": 0,
}

ADVERTISER_CATS = [
    "inappropriate_language", "violence", "adult_content", "shocking_content",
    "harmful_acts", "hateful_derogatory", "drugs", "firearms",
    "controversial_issues", "sensitive_events",
]

CAT_BY_GROUP = {
    "violence_injury": ["violence", "shocking_content", "sensitive_events"],
    "self_harm": ["harmful_acts", "sensitive_events", "shocking_content"],
    "sexual": ["adult_content", "sensitive_events"],
    "drugs": ["drugs", "harmful_acts"],
    "terrorism": ["sensitive_events", "violence", "controversial_issues"],
    "war_conflict": ["sensitive_events", "violence", "controversial_issues"],
    "profanity": ["inappropriate_language", "hateful_derogatory"],
    "shocking": ["shocking_content", "sensitive_events"],
    "hate": ["hateful_derogatory", "controversial_issues"],
    "dangerous_misinfo": ["harmful_acts", "controversial_issues", "sensitive_events"],
}

FIREARM_TERMS = ["súng", "đạn", "vũ khí", "cướp", "bắn", "tên lửa", "rocket", "firearm", "gun"]


def _contains_term(low: str, term: str) -> bool:
    """Word-boundary match; 'xác' must not match 'xác nhận/khẳng định'."""
    t = re.escape(term.lower())
    return re.search(r"(?<![\wĐđÀ-ỹ])" + t + r"(?![\wĐđÀ-ỹ])", low) is not None


def find_terms(text: str) -> dict[str, list[str]]:
    low = text.lower()
    found: dict[str, list[str]] = {}
    for group, terms in SENSITIVE_GROUPS.items():
        hits = sorted({t for t in terms if _contains_term(low, t)})
        if hits:
            found[group] = hits
    return found


def classify_context(text: str, declared: str) -> str:
    """Best-effort context detection from editorial markers."""
    low = text.lower()
    if declared in ESCALATING_CONTEXTS:
        return declared
    if any(k in low for k in ("theo ", "cơ quan chức năng", "công an", "viện kiểm sát", "tòa án")):
        return "news"
    if any(k in low for k in ("giải thích", "cơ chế", "bối cảnh", "tại sao", "ý nghĩa")):
        return "explain"
    if any(k in low for k in ("khuyến cáo", "cảnh báo", "phòng ngừa", "điều trị")):
        return "documentary"
    return "news"  # default for this newsroom


def rewrite_suggestions(text: str, groups: dict[str, list[str]]) -> list[dict[str, str]]:
    out: list[dict[str, str]] = []
    low = text.lower()
    for bad in CLICKBAIT:
        if bad in low:
            out.append({"from": bad, "to": "diễn biến vụ việc đang được cơ quan chức năng điều tra"})
    if any(t in low for t in ("máu me", "ghê rợn", "kinh hoàng", "tàn khốc")):
        out.append({"from": "mô tả hiện trường quá đà", "to": "nhiều người bị thương sau sự cố"})
    if any(t in low for t in ("tên tội phạm", "tên bị cáo", " hung thủ")):
        out.append({"from": "tên tội phạm / hung thủ", "to": "nghi phạm đã bị bắt giữ để phục vụ điều tra"})
    if any(t in low for t in ("tự sát", "tự tử")) and "cách " in low:
        out.append({"from": "mô tả cách thức tự sát", "to": "chỉ nêu thông tin cơ bản, kèm đường dây hỗ trợ tâm lý"})
    if any(t in low for t in ("cưỡng hiếp", "hãm hiếp", "xâm hại tình dục")):
        out.append({"from": "chi tiết hành vi xâm hại", "to": "nạn nhân đang được hỗ trợ; vụ việc đang được điều tra"})
    return out


def legal_terms_preserved(original: str, rewritten: str) -> list[str]:
    return [t for t in LEGAL_TERMS if t in original.lower() and t not in rewritten.lower()]


def score_risk(text: str, context: str, position: str = "") -> tuple[str, list[str]]:
    hits = find_terms(text)
    reasons: list[str] = []
    score = 0
    for group, terms in hits.items():
        weight = 2 if context in ("promotional", "commentary") else 1
        score += weight * len(terms)
        reasons.append(f"{group}: {', '.join(terms)}")
    if any(b in text.lower() for b in CLICKBAIT):
        score += 3 if position in ("youtube_title", "thumbnail_text", "hook_0_5s") else 2
        reasons.append("clickbait/sensational phrasing")
    if any(t in text.lower() for t in FIREARM_TERMS):
        score += 1
        reasons.append("firearms/weapons reference")
    if not any(m in text.lower() for m in MITIGATING):
        score += 1
        reasons.append("no journalistic context marker")
    if score == 0:
        return "GREEN", reasons
    # Title/thumbnail/hook with overt sensationalism is a hard stop.
    if score >= 6 or context == "promotional" or (
        position in ("youtube_title", "thumbnail_text", "hook_0_5s")
        and any(b in text.lower() for b in CLICKBAIT)
    ):
        return "RED", reasons
    return "YELLOW", reasons


def check_positions(payload: dict[str, Any]) -> list[dict[str, Any]]:
    positions = payload.get("positions", {})
    rows: list[dict[str, Any]] = []
    for name in (
        "youtube_title", "thumbnail_text", "hook_0_5s", "voiceover", "subtitle",
        "text_overlay", "infographic", "footage", "description", "hashtags_tags",
    ):
        text = str(positions.get(name, "") or "")
        if not text:
            rows.append({"position": name, "status": "NOT_PROVIDED", "findings": [], "rewrite": []})
            continue
        ctx = classify_context(text, payload.get("context", "news"))
        level, reasons = score_risk(text, ctx, name)
        rows.append({
            "position": name,
            "status": level,
            "context": ctx,
            "findings": reasons,
            "rewrite": rewrite_suggestions(text, find_terms(text)),
        })
    return rows


def check_assets(asset_map: list[dict[str, Any]]) -> dict[str, Any]:
    """Copyright guard — independent from sensitive-word analysis."""
    allowed_rights = {"own_created", "public_domain", "cc_authorized", "licensed", "official_permission"}
    rows = []
    unknown = []
    for a in asset_map:
        kind = a.get("type", "unknown")
        rights = a.get("rights", "")
        url = a.get("source_url", "")
        license_name = a.get("license", "")
        clip = a.get("clip_duration_seconds")
        ok = rights in allowed_rights and bool(url)
        row = {
            "type": kind, "name": a.get("name", ""), "rights": rights,
            "license": license_name, "source_url": url, "duration_seconds": clip,
            "status": "OK" if ok else "UNKNOWN_RIGHTS",
        }
        rows.append(row)
        if not ok:
            unknown.append(a.get("name", kind))
    return {
        "assets": rows,
        "unknown_rights_count": len(unknown),
        "unknown_rights": unknown,
        "rules": [
            "Không lấy video báo chí rồi đổi nhạc/tốc độ đăng lại.",
            "Không dùng nhạc có bản quyền làm nền khi chưa có giấy phép.",
            "Ghi nguồn KHÔNG đồng nghĩa có quyền sử dụng.",
            "Ưu tiên asset tự tạo / CC phù hợp / Public Domain / được cấp phép.",
            "Lưu license + URL + thời lượng clip cho từng asset.",
        ],
        "issue_types_to_keep_distinct": [
            "copyright_infringement", "content_id_claim", "copyright_strike",
            "reused_content", "inauthentic_mass_produced",
        ],
    }


def check_ai(payload: dict[str, Any]) -> dict[str, Any]:
    assets = payload.get("ai_generated_assets", [])
    simulated_person = bool(payload.get("ai_simulated_real_person", False))
    fake_event = bool(payload.get("ai_fabricated_event_scene", False))
    required = simulated_person or fake_event
    reasons: list[str] = []
    if simulated_person:
        reasons.append("AI tạo người thật giả lập đang nói/làm việc chưa từng xảy ra")
    if fake_event:
        reasons.append("AI tạo cảnh chân thực về sự kiện không có thật")
    return {
        "ai_disclosure_required": required,
        "ai_disclosure_reason": "; ".join(reasons) if reasons else "Không có thành phần bắt buộc khai báo theo dữ kiện đầu vào",
        "ai_generated_assets": assets,
        "note": "Khai báo AI KHÔNG phải giấy phép dùng hình ảnh/giọng người khác. Không tự đánh No khi thực tế cần disclosure.",
    }


def check_originality(payload: dict[str, Any]) -> dict[str, Any]:
    flags = payload.get("originality_flags", {})
    checks = {
        "own_storytelling": bool(flags.get("own_storytelling", True)),
        "editorial_analysis": bool(flags.get("editorial_analysis", True)),
        "data_comparison_or_context": bool(flags.get("data_comparison_or_context", True)),
        "new_value_for_viewer": bool(flags.get("new_value_for_viewer", True)),
        "custom_storyboard": bool(flags.get("custom_storyboard", True)),
        "evidence_based_commentary": bool(flags.get("evidence_based_commentary", True)),
        "not_verbatim_copy": not bool(flags.get("verbatim_source_text", False)),
        "not_template_mass_production": not bool(flags.get("template_mass_production", False)),
    }
    missing = [k for k, v in checks.items() if not v]
    return {
        "checks": checks,
        "missing": missing,
        "status": "OK" if not missing else "NEEDS_WORK",
        "note": "Không đọc lại bài báo; không synonym-rewrite; không sản xuất hàng loạt chỉ thay ảnh/tiêu đề.",
    }


def overall(rows: list[dict[str, Any]], assets: dict[str, Any] | None, ai: dict[str, Any] | None, orig: dict[str, Any] | None) -> str:
    statuses = [r["status"] for r in rows if r["status"] in ("GREEN", "YELLOW", "RED")]
    if "RED" in statuses:
        return "RED"
    if "YELLOW" in statuses or (assets and assets.get("unknown_rights_count")) or (ai and ai.get("ai_disclosure_required")) or (orig and orig.get("status") != "OK"):
        return "YELLOW"
    return "GREEN"


def render_report(payload: dict[str, Any]) -> str:
    video_id = str(payload.get("video_id", "video"))
    date = str(payload.get("date") or datetime.now(timezone.utc).date().isoformat())
    positions = check_positions(payload)
    assets = check_assets(payload.get("assets", [])) if "assets" in payload else None
    ai = check_ai(payload) if any(k in payload for k in ("ai_generated_assets", "ai_simulated_real_person", "ai_fabricated_event_scene")) else None
    orig = check_originality(payload) if "originality_flags" in payload else None
    level = overall(positions, assets, ai, orig)
    out = [f"# YouTube Safety Report — {video_id}", "", f"**Ngày:** {date}", f"**Phân loại:** {level}", ""]
    out += ["## 1. Kiểm tra theo vị trí", ""]
    for r in positions:
        out.append(f"- **{r['position']}**: {r['status']}" + (f" — {', '.join(r['findings'])}" if r.get("findings") else ""))
        for s in r.get("rewrite", []):
            out.append(f"  - `{{from}}` → `{{to}}`".format(**s))
    out += ["", "## 2. Advertiser-friendly", ""]
    out.append("Không cam kết GREEN đồng nghĩa chắc chắn được kiếm tiền. GREEN=ngữ cảnh báo chí rõ; YELLOW=cần chỉnh; RED=dừng render bản xuất bản.")
    if assets:
        out += ["", "## 3. Copyright Guard", "", f"Asset chưa rõ quyền: {assets['unknown_rights_count']}"]
        for a in assets["assets"]:
            out.append(f"- {a['name']} ({a['type']}): {a['status']} · {a['rights']} · {a['source_url'] or 'no URL'}")
    if ai:
        out += ["", "## 4. AI Disclosure", "", f"- ai_disclosure_required: **{str(ai['ai_disclosure_required']).lower()}**", f"- reason: {ai['ai_disclosure_reason']}", f"- assets: {ai['ai_generated_assets']}"]
    if orig:
        out += ["", "## 5. Originality Guard", "", f"- status: **{orig['status']}**", f"- missing: {orig['missing']}"]
    out += ["", "## 6. Quyết định", ""]
    if level == "RED":
        out.append("⛔ **RED** — dừng render bản xuất bản. Yêu cầu biên tập viên duyệt và chỉnh sửa. Không tự xóa/sửa kịch bản gốc.")
    elif level == "YELLOW":
        out.append("⚠️ **YELLOW** — có thể render preview có watermark `REVIEW ONLY`; chỉnh ngôn ngữ/hình ảnh/bổ sung ngữ cảnh trước bản production.")
    else:
        out.append("✅ **GREEN** — tiếp tục pipeline, vẫn do người duyệt cuối. Không tự đăng YouTube.")
    return "\n".join(out) + "\n"


def cmd_check(args: argparse.Namespace) -> int:
    payload: dict[str, Any] = {"video_id": args.video_id, "date": args.date}
    if args.script:
        raw = Path(args.script).read_text(encoding="utf-8")
        # Only editorial sections count as on-screen/voice content. Metadata,
        # production notes and TTS pronunciation hints are not published copy.
        def section(name: str) -> str:
            m = re.search(rf"^##\s+{re.escape(name)}\s*$.*?(?=^##\s|\Z)", raw, re.M | re.S)
            return m.group(0) if m else ""
        voice_text = section("VOICEOVER") or raw
        overlay_text = section("ON-SCREEN")
        payload["positions"] = {
            "youtube_title": "",
            "thumbnail_text": "",
            "hook_0_5s": section("VOICEOVER"),
            "voiceover": voice_text,
            "subtitle": "",
            "text_overlay": overlay_text,
            "infographic": section("VISUALS"),
            "footage": "",
            "description": "",
            "hashtags_tags": "",
        }
    if args.payload:
        payload.update(json.loads(Path(args.payload).read_text(encoding="utf-8")))
    report = render_report(payload)
    d = REPORTS / args.date
    d.mkdir(parents=True, exist_ok=True)
    path = d / f"{args.video_id}.md"
    if path.exists() and not args.force:
        print(f"EXISTS: {path} (dùng --force để ghi đè sau khi duyệt)", file=sys.stderr)
        return 2
    path.write_text(report, encoding="utf-8")
    print(f"REPORT: {path}")
    print(report)
    return 0


def cmd_scan(args: argparse.Namespace) -> int:
    ctx = classify_context(args.text, args.context)
    level, reasons = score_risk(args.text, ctx)
    print(json.dumps({"level": level, "context": ctx, "findings": reasons, "rewrite": rewrite_suggestions(args.text, find_terms(args.text))}, ensure_ascii=False, indent=2))
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("check", help="write a full safety report")
    c.add_argument("--script")
    c.add_argument("--storyboard")
    c.add_argument("--payload", help="JSON file with positions/assets/ai/originality flags")
    c.add_argument("--video-id", default="video")
    c.add_argument("--date", default=datetime.now(timezone.utc).date().isoformat())
    c.add_argument("--force", action="store_true")
    c.set_defaults(func=cmd_check)
    s = sub.add_parser("scan", help="scan a single text snippet")
    s.add_argument("--text", required=True)
    s.add_argument("--context", default="news", choices=["news", "explain", "documentary", "commentary", "promotional"])
    s.set_defaults(func=cmd_scan)
    args = p.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
