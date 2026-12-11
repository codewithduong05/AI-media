#!/usr/bin/env python3
"""Investigation Desk data store for VIETNAM-NEWS.

Manages per-day candidate files at data/research/YYYY-MM-DD/candidates.json.
Rules enforced here:
  - Never overwrite an existing day's file (use --force only with explicit flag).
  - Every status change is appended to status_history.
  - Factual conflicts keep all versions; no auto-picking.
  - Wire-derived sources (Reuters/AP via aggregator, republished copy) count as
    one origin, never as an independent source.

This module does NOT fetch articles and does NOT write scripts. It only stores
and validates research data supplied by the editor/agent.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT / "data" / "research"
VN_TZ = timezone(timedelta(hours=7))

VALID_STATUS = {
    "confirmed", "attributed_claim", "disputed", "unverified", "corrected"
}
VALID_PUB_STATUS = {
    "new", "researching", "on_hold", "verified", "approved", "rejected"
}
VALID_STYLES = {"breaking", "explainer", "data", "social"}
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def day_dir(date: str) -> Path:
    if not DATE_RE.match(date):
        raise ValueError("date must be YYYY-MM-DD")
    try:
        datetime.strptime(date, "%Y-%m-%d")
    except ValueError as exc:
        raise ValueError(f"invalid date: {date}") from exc
    return RESEARCH / date


def candidates_path(date: str) -> Path:
    return day_dir(date) / "candidates.json"


def empty_store(date: str) -> dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    return {
        "schema_version": "1.0",
        "desk": "INVESTIGATION DESK",
        "date": date,
        "timezone": {"standard": "UTC", "display": "Asia/Ho_Chi_Minh"},
        "created_at": now,
        "updated_at": now,
        "note": "RSS/fetch only discovers candidates. Never turn into a script before approval. Do not delete old research.",
        "candidates": [],
    }


def load(date: str) -> dict[str, Any]:
    path = candidates_path(date)
    if not path.exists():
        return empty_store(date)
    return json.loads(path.read_text(encoding="utf-8"))


def save(date: str, store: dict[str, Any], force: bool = False, update: bool = False) -> Path:
    """Ghi store ra file.

    - force=True: ghi đè rõ ràng theo ý người dùng (--force).
    - update=True: cập nhật tại chỗ file đã load (dùng cho cmd_status), vẫn ghi atomic
      nhưng không bị chặn bởi quy tắc "không ghi đè" của research intake.
    - mặc định: từ chối ghi nếu file đã tồn tại.
    """
    d = day_dir(date)
    d.mkdir(parents=True, exist_ok=True)
    path = candidates_path(date)
    if path.exists() and not force and not update:
        raise FileExistsError(
            f"{path} already exists. Refusing to overwrite. Pass --force only after explicit approval."
        )
    store["updated_at"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    payload = json.dumps(store, ensure_ascii=False, indent=2) + "\n"
    # B-12: ghi qua file tạm cùng thư mục rồi os.replace — crash giữa chừng không hỏng file cũ.
    fd, tmp_name = tempfile.mkstemp(prefix=".candidates-", suffix=".tmp", dir=str(d))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(payload)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_name, path)
    except BaseException:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise
    return path


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def normalize_source(src: dict[str, Any]) -> dict[str, Any]:
    """Normalize one source record and flag wire-derived origins."""
    out = dict(src)
    out.setdefault("publisher", "")
    out.setdefault("country", "")
    out.setdefault("title", "")
    out.setdefault("url", "")
    out.setdefault("published_at", "")
    out.setdefault("accessed_at", "")
    out.setdefault("is_official", False)
    out.setdefault("source_type", "")
    aggregator = "google news" in out.get("source_type", "").lower() or "aggregator" in out.get("source_type", "").lower()
    republished = bool(out.get("republished_from"))
    out["wire_derived"] = aggregator or republished
    out["counts_as_independent"] = not out["wire_derived"] and not out["is_official"]
    return out


def independent_origins(candidate: dict[str, Any]) -> int:
    """Count distinct independent press origins.

    Wire copies (Reuters/AP via aggregator, republished press release) collapse
    into ONE origin and do not add a second source. If a wire copy's origin is
    already listed in official_sources, it contributes nothing here.
    """
    origins: set[str] = set()
    for s in candidate.get("original_sources", []) + candidate.get("corroborating_sources", []):
        if s.get("wire_derived"):
            # A republished copy or a wire article is ONE origin, and when it
            # copies an already-listed official bulletin it adds no origin.
            if s.get("republished_from"):
                continue
            origin = s.get("publisher") or "wire"
            origins.add(f"wire:{origin}")
        elif s.get("is_official"):
            continue  # officials are listed separately, not counted as independent press
        else:
            origins.add(s.get("publisher", s.get("url", "unknown")))
    return len(origins)


def validate_candidate(c: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    required = [
        "candidate_id", "event_title", "category", "priority_score",
        "original_sources", "corroborating_sources", "official_sources",
        "unresolved_questions", "factual_conflicts", "verification_status",
        "editorial_angle", "recommended_style", "publication_status",
    ]
    for key in required:
        if key not in c:
            errors.append(f"missing field: {key}")
    if c.get("verification_status") not in VALID_STATUS:
        errors.append(f"verification_status must be one of {sorted(VALID_STATUS)}")
    if c.get("publication_status") not in VALID_PUB_STATUS:
        errors.append(f"publication_status must be one of {sorted(VALID_PUB_STATUS)}")
    if c.get("recommended_style") not in VALID_STYLES:
        errors.append(f"recommended_style must be one of {sorted(VALID_STYLES)}")
    score = c.get("priority_score")
    if not isinstance(score, int) or not 1 <= score <= 5:
        errors.append("priority_score must be int 1-5")
    for group in ("original_sources", "corroborating_sources", "official_sources"):
        for s in c.get(group, []):
            if not s.get("url"):
                errors.append(f"{group}: source missing url")
            if not s.get("accessed_at"):
                errors.append(f"{group}: {s.get('publisher','?')} missing accessed_at")
    for conflict in c.get("factual_conflicts", []):
        versions = conflict.get("versions", [])
        if len(versions) < 2:
            errors.append("factual_conflicts must keep at least two versions")
    return errors


def add_history(candidate: dict[str, Any], action: str, note: str = "") -> None:
    candidate.setdefault("status_history", []).append({
        "at": utc_now(),
        "action": action,
        "from": candidate.get("publication_status"),
        "note": note,
    })


def cmd_init(args: argparse.Namespace) -> int:
    path = candidates_path(args.date)
    store = load(args.date)
    if path.exists():
        print(f"EXISTS: {path} (không ghi đè)")
        return 0
    p = save(args.date, store)
    print(f"CREATED: {p}")
    return 0


def cmd_add(args: argparse.Namespace) -> int:
    store = load(args.date)
    raw = json.loads(Path(args.file).read_text(encoding="utf-8"))
    items = raw if isinstance(raw, list) else [raw]
    existing = {c["candidate_id"] for c in store["candidates"]}

    # B-12: chuẩn hoá + validate TOÀN BỘ batch trước khi mutate store.
    # Nếu có item lỗi → không ghi gì, không mất các item hợp lệ đã xử lý trước đó.
    prepared: list[dict[str, Any]] = []
    all_errors: list[str] = []
    seen_in_batch: set[str] = set()
    for item in items:
        cid = item.get("candidate_id", "?")
        if cid in existing or cid in seen_in_batch:
            print(f"SKIP duplicate candidate_id: {cid}")
            continue
        normalized = dict(item)
        for group in ("original_sources", "corroborating_sources", "official_sources"):
            normalized[group] = [normalize_source(s) for s in item.get(group, [])]
        normalized["independent_origin_count"] = independent_origins(normalized)
        normalized.setdefault("status_history", [])
        errors = validate_candidate(normalized)
        if errors:
            all_errors.append(f"INVALID {cid}: " + "; ".join(errors))
            continue
        add_history(normalized, "created", "initial research intake")
        prepared.append(normalized)
        seen_in_batch.add(cid)

    if all_errors:
        for msg in all_errors:
            print(msg, file=sys.stderr)
        print("BATCH REJECTED: không ghi file; dữ liệu cũ giữ nguyên.", file=sys.stderr)
        return 2
    if not prepared:
        print("NO NEW CANDIDATES: không có item mới để ghi.", file=sys.stderr)
        return 0

    store["candidates"].extend(prepared)
    try:
        p = save(args.date, store, force=bool(getattr(args, "force", False)))
    except FileExistsError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    print(f"UPDATED: {p} | total {len(store['candidates'])} candidates")
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    store = load(args.date)
    target = None
    for c in store["candidates"]:
        if c["candidate_id"] == args.candidate_id:
            target = c
            break
    if target is None:
        print(f"NOT FOUND: {args.candidate_id}", file=sys.stderr)
        return 1
    new = {
        "verify": "verified",
        "hold": "on_hold",
        "approve": "approved",
        "reject": "rejected",
    }[args.action]
    add_history(target, args.action, args.note)
    target["publication_status"] = new
    if args.action == "verify":
        target["verification_status"] = args.verification or target["verification_status"]
        if target["verification_status"] not in VALID_STATUS:
            print(f"INVALID verification_status: {target['verification_status']}", file=sys.stderr)
            return 2
    if args.action == "approve" and target["verification_status"] in {"unverified", "disputed"}:
        print(
            "WARNING: approving a candidate whose verification_status is "
            f"{target['verification_status']}. Approval is human-only; this record was not "
            "auto-promoted to a script.",
            file=sys.stderr,
        )
    p = save(args.date, store, update=True)
    print(f"{p}: {args.candidate_id} -> {new}")
    return 0


def cmd_list(args: argparse.Namespace) -> int:
    store = load(args.date)
    print(f"# {args.date} — {len(store['candidates'])} candidates")
    for c in store["candidates"]:
        print(
            f"- {c['candidate_id']} | P{c['priority_score']} | {c['verification_status']} "
            f"| {c['publication_status']} | origins={c.get('independent_origin_count', '?')} "
            f"| {c['event_title']}"
        )
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Investigation Desk candidate store")
    sub = p.add_subparsers(dest="cmd", required=True)
    pi = sub.add_parser("init", help="create empty candidates.json for a date")
    pi.add_argument("date"); pi.set_defaults(func=cmd_init)
    pa = sub.add_parser("add", help="add candidate(s) from a JSON file")
    pa.add_argument("date"); pa.add_argument("file")
    pa.add_argument("--force", action="store_true", help="explicitly allow overwriting an existing day file")
    pa.set_defaults(func=cmd_add)
    ps = sub.add_parser("status", help="change candidate status with history")
    ps.add_argument("date"); ps.add_argument("candidate_id")
    ps.add_argument("action", choices=["verify", "hold", "approve", "reject"])
    ps.add_argument("--verification", choices=sorted(VALID_STATUS))
    ps.add_argument("--note", default=""); ps.set_defaults(func=cmd_status)
    pl = sub.add_parser("list", help="list candidates for a date")
    pl.add_argument("date"); pl.set_defaults(func=cmd_list)
    return p


def main() -> int:
    args = build_parser().parse_args()
    try:
        return args.func(args)
    except (ValueError, FileExistsError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
