#!/usr/bin/env python3
"""Audit YouTube Studio CSV exports without inventing missing monetization metrics.

The script is dependency-free. It is intentionally conservative: RPM is reported
only when RPM is present in the export or both estimated revenue and views are
available on the same aggregate row.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from dataclasses import asdict, dataclass
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any


def normalize(value: str) -> str:
    return re.sub(r"\s+", " ", (value or "").strip().lower().replace("\ufeff", ""))


def _is_thousands_group(text: str, separator: str) -> bool:
    """True when `text` uses `separator` as a thousands separator (1,234,567).

    Requires at least one separator, digit groups only, a leading group of 1-3
    digits and every following group exactly 3 digits. This is what stops
    `1,234` (English YouTube CSV) from being read as 1.234 (B-16).
    """
    groups = text.split(separator)
    if len(groups) < 2 or not all(group.isdigit() for group in groups):
        return False
    if not 1 <= len(groups[0]) <= 3:
        return False
    return all(len(group) == 3 for group in groups[1:])


def parse_decimal(value: Any) -> Decimal | None:
    if value is None:
        return None
    text = str(value).strip().replace("\u00a0", "").replace(" ", "")
    if not text or text in {"-", "—", "–", "n/a", "N/A"}:
        return None
    # Separator rules, applied per column value (no locale guessing beyond this):
    # - both "." and ",": whichever comes last is the decimal separator;
    # - only ",": thousands when grouped as 1,234 / 1,234,567, else decimal;
    # - only ".": decimal (YouTube Studio English exports), unchanged.
    if "," in text and "." in text:
        if text.rfind(",") > text.rfind("."):
            text = text.replace(".", "").replace(",", ".")
        else:
            text = text.replace(",", "")
    elif "," in text:
        if _is_thousands_group(text, ","):
            text = text.replace(",", "")
        else:
            text = text.replace(",", ".")
    try:
        return Decimal(text)
    except InvalidOperation:
        return None


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if not reader.fieldnames:
            raise ValueError(f"CSV không có header: {path}")
        rows = list(reader)
        return list(reader.fieldnames), rows


def find_column(headers: list[str], *needles: str) -> str | None:
    normalized = {header: normalize(header) for header in headers}
    for needle in needles:
        n = normalize(needle)
        for original, candidate in normalized.items():
            if candidate == n:
                return original
    for needle in needles:
        n = normalize(needle)
        for original, candidate in normalized.items():
            if n in candidate:
                return original
    return None


def find_total_row(rows: list[dict[str, str]], dimension_col: str | None) -> dict[str, str] | None:
    if not rows:
        return None
    if not dimension_col:
        return rows[0] if len(rows) == 1 else None
    for row in rows:
        label = normalize(row.get(dimension_col, ""))
        if label in {"total", "tổng", "all", "overall"}:
            return row
    return None


def decimal_value(row: dict[str, str] | None, column: str | None) -> Decimal | None:
    return parse_decimal(row.get(column)) if row and column else None


def fmt_num(value: Decimal | None, places: int = 2) -> str:
    if value is None:
        return "Chưa có dữ liệu"
    return f"{value:,.{places}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def fmt_duration(value: str | None) -> str:
    if not value:
        return "Chưa có dữ liệu"
    value = value.strip()
    if re.fullmatch(r"\d{1,2}:\d{2}(?::\d{2})?", value):
        parts = [int(part) for part in value.split(":")]
        if len(parts) == 2:
            minutes, seconds = parts
            return f"{minutes} phút {seconds:02d} giây"
        hours, minutes, seconds = parts
        if hours == 0:
            return f"{minutes} phút {seconds:02d} giây"
        return f"{hours} giờ {minutes:02d} phút {seconds:02d} giây"
    return value


@dataclass
class AuditResult:
    period: str
    total_views: str | None
    shorts_feed_views: str | None
    shorts_feed_share_percent: str | None
    watch_time_hours: str | None
    average_view_duration: str | None
    average_percentage_viewed: str | None
    thumbnail_impressions: str | None
    thumbnail_ctr_percent: str | None
    rpm_value: str | None
    rpm_currency_or_unit: str | None
    estimated_revenue: str | None
    missing_metrics: list[str]
    cautions: list[str]


def audit_traffic(path: Path, period: str) -> AuditResult:
    headers, rows = read_csv(path)
    dimension = find_column(headers, "Traffic source", "Nguồn lưu lượng truy cập")
    total_row = find_total_row(rows, dimension)
    if total_row is None:
        raise ValueError("Không tìm thấy dòng Total/Tổng trong CSV nguồn lưu lượng.")

    views_col = find_column(headers, "Views", "Lượt xem")
    watch_col = find_column(headers, "Watch time (hours)", "Thời gian xem (giờ)")
    avd_col = find_column(headers, "Average view duration", "Thời lượng xem trung bình")
    apv_col = find_column(headers, "Average percentage viewed (%)", "Average percentage viewed", "Tỷ lệ xem trung bình (%)")
    impressions_col = find_column(headers, "Thumbnail impressions", "Số lần hiển thị hình thu nhỏ")
    ctr_col = find_column(headers, "Thumbnail click-through rate (%)", "Impressions click-through rate", "Tỷ lệ nhấp của số lần hiển thị")
    rpm_col = find_column(headers, "RPM")
    revenue_col = find_column(headers, "Estimated revenue", "Doanh thu ước tính", "Revenue")

    total_views = decimal_value(total_row, views_col)
    shorts_views = None
    if dimension:
        for row in rows:
            if "shorts feed" in normalize(row.get(dimension, "")):
                shorts_views = decimal_value(row, views_col)
                break
    shorts_share = (shorts_views / total_views * Decimal(100)) if shorts_views is not None and total_views else None

    rpm_value = decimal_value(total_row, rpm_col)
    revenue = decimal_value(total_row, revenue_col)
    if rpm_value is None and revenue is not None and total_views:
        rpm_value = revenue / total_views * Decimal(1000)

    missing = []
    if rpm_col is None and revenue_col is None:
        missing.append("RPM / doanh thu ước tính (không thể tính RPM)")
    if find_column(headers, "Engaged views", "Lượt xem có tương tác") is None:
        missing.append("Engaged views (lượt xem có tương tác của Shorts)")
    if find_column(headers, "Stayed to watch", "Đã xem", "Viewed vs swiped away") is None:
        missing.append("Stayed to watch / Viewed vs swiped away")
    if find_column(headers, "Geography", "Quốc gia", "Country") is None:
        missing.append("Phân bổ người xem theo quốc gia/khu vực")
    if find_column(headers, "Playback-based CPM", "CPM dựa trên lượt phát") is None:
        missing.append("Playback-based CPM")
    if find_column(headers, "Monetized playbacks", "Lượt phát có kiếm tiền") is None:
        missing.append("Monetized playbacks")
    if find_column(headers, "Content type", "Loại nội dung") is None:
        missing.append("Tách doanh thu theo Shorts Feed / Watch Page")

    cautions = [
        "Thumbnail CTR chỉ áp dụng cho eligible thumbnail impressions; không thay thế Stayed to watch của Shorts feed.",
        "Tổng lượt xem không đồng nghĩa lượt xem được kiếm tiền; không nhân RPM mục tiêu với mọi lượt xem để dự báo doanh thu.",
    ]
    if rpm_value is None:
        cautions.append("CSV này không có doanh thu/RPM; không kết luận con số RPM hiện tại từ dữ liệu này.")

    unit = "đơn vị theo cột RPM trong CSV" if rpm_col and rpm_value is not None else ("đơn vị doanh thu trong CSV" if revenue is not None else None)
    return AuditResult(
        period=period,
        total_views=str(total_views) if total_views is not None else None,
        shorts_feed_views=str(shorts_views) if shorts_views is not None else None,
        shorts_feed_share_percent=str(shorts_share) if shorts_share is not None else None,
        watch_time_hours=str(decimal_value(total_row, watch_col)) if decimal_value(total_row, watch_col) is not None else None,
        average_view_duration=total_row.get(avd_col) if avd_col else None,
        average_percentage_viewed=str(decimal_value(total_row, apv_col)) if decimal_value(total_row, apv_col) is not None else None,
        thumbnail_impressions=str(decimal_value(total_row, impressions_col)) if decimal_value(total_row, impressions_col) is not None else None,
        thumbnail_ctr_percent=str(decimal_value(total_row, ctr_col)) if decimal_value(total_row, ctr_col) is not None else None,
        rpm_value=str(rpm_value) if rpm_value is not None else None,
        rpm_currency_or_unit=unit,
        estimated_revenue=str(revenue) if revenue is not None else None,
        missing_metrics=missing,
        cautions=cautions,
    )


def render_markdown(result: AuditResult, source: Path) -> str:
    views = Decimal(result.total_views) if result.total_views else None
    shorts = Decimal(result.shorts_feed_views) if result.shorts_feed_views else None
    share = Decimal(result.shorts_feed_share_percent) if result.shorts_feed_share_percent else None
    lines = [
        "# YouTube Analytics — kiểm toán dữ liệu",
        "",
        f"- Kỳ dữ liệu: **{result.period}**",
        f"- Tệp nguồn: `{source.name}`",
        "- Phạm vi: chỉ những trường thực sự có trong CSV; không suy đoán dữ liệu thiếu.",
        "",
        "## Chỉ số hiện có",
        "",
        "| Chỉ số | Giá trị |",
        "|---|---:|",
        f"| Lượt xem | {fmt_num(views, 0)} |",
        f"| Shorts feed | {fmt_num(shorts, 0)} |",
        f"| Tỷ trọng Shorts feed | {fmt_num(share, 2)}% |",
        f"| Thời gian xem | {fmt_num(Decimal(result.watch_time_hours), 2) + ' giờ' if result.watch_time_hours else 'Chưa có dữ liệu'} |",
        f"| Thời lượng xem trung bình | {fmt_duration(result.average_view_duration)} |",
        f"| Tỷ lệ xem trung bình | {fmt_num(Decimal(result.average_percentage_viewed), 2) + '%' if result.average_percentage_viewed else 'Chưa có dữ liệu'} |",
        f"| Thumbnail impressions | {fmt_num(Decimal(result.thumbnail_impressions), 0) if result.thumbnail_impressions else 'Chưa có dữ liệu'} |",
        f"| Thumbnail CTR | {fmt_num(Decimal(result.thumbnail_ctr_percent), 2) + '%' if result.thumbnail_ctr_percent else 'Chưa có dữ liệu'} |",
        f"| RPM | {result.rpm_value if result.rpm_value is not None else 'Không có trong CSV'} |",
        "",
        "## Thiếu dữ liệu để chẩn đoán RPM",
        "",
    ]
    lines.extend([f"- {item}" for item in result.missing_metrics] or ["- Không phát hiện thiếu các trường cơ bản trong file này."])
    lines.extend(["", "## Lưu ý diễn giải", ""])
    lines.extend([f"- {item}" for item in result.cautions])
    lines.extend([
        "",
        "## Cần xuất thêm từ YouTube Studio",
        "",
        "1. Cùng một khoảng ngày: Estimated revenue, RPM, Playback-based CPM, Monetized playbacks.",
        "2. Shorts: Engaged views, Stayed to watch, Viewed vs swiped away, Shorts Feed ad revenue.",
        "3. Video dài: Watch Page ad revenue, views, watch time, average view duration, average percentage viewed, impressions, CTR.",
        "4. Audience: Geography/country, returning viewers, new viewers, subscribers gained, device type.",
        "5. Báo cáo theo từng video: title, publish date, content type, views, revenue, RPM, retention.",
        "",
        "Không trộn kỳ ngày, loại nội dung hoặc đơn vị tiền tệ khi so sánh RPM. RPM là doanh thu trên 1.000 lượt xem tổng hợp theo định nghĩa của YouTube; Shorts revenue có mẫu số Engaged views trong Analytics/monetization context tương ứng.",
        "",
    ])
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--traffic-csv", required=True, type=Path, help="CSV Analytics theo nguồn lưu lượng")
    parser.add_argument("--period", default="Chưa ghi rõ", help="Kỳ ngày xuất từ YouTube Studio")
    parser.add_argument("--output", type=Path, help="Đường dẫn Markdown; mặc định in ra stdout")
    parser.add_argument("--json-output", type=Path, help="Tùy chọn ghi kết quả JSON")
    args = parser.parse_args()

    try:
        result = audit_traffic(args.traffic_csv, args.period)
        markdown = render_markdown(result, args.traffic_csv)
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(markdown, encoding="utf-8")
        else:
            print(markdown)
        if args.json_output:
            args.json_output.parent.mkdir(parents=True, exist_ok=True)
            args.json_output.write_text(json.dumps(asdict(result), ensure_ascii=False, indent=2), encoding="utf-8")
        return 0
    except (OSError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
