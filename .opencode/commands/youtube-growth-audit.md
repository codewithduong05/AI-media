---
description: Kiểm toán YouTube Analytics, phân biệt RPM/CPM và lập thí nghiệm tăng trưởng
agent: mat-ke-media
---

Gọi skill `youtube-growth-intelligence`. Kiểm toán dữ liệu MẮT KỂ từ file Analytics trong workspace hoặc đường dẫn người dùng chỉ định.

## Quy trình
1. Xác nhận kỳ ngày, múi giờ, đơn vị tiền tệ, kênh/nội dung và loại báo cáo.
2. Ưu tiên chạy `python3 scripts/youtube_analytics_audit.py --traffic-csv <file.csv> --period <YYYY-MM-DD..YYYY-MM-DD> --output reports/youtube-growth/analytics-audit-<period>.md --json-output reports/youtube-growth/analytics-audit-<period>.json`.
3. Nếu không có cột RPM/doanh thu, ghi đúng `NOT_AVAILABLE`; không suy diễn từ Views, CTR, watch time hoặc CPM.
4. Tách Shorts Feed với Watch Page, new/returning audience, geography và từng video khi file có các dimensions đó.
5. Nêu 3–5 phát hiện, giới hạn dữ liệu và một backlog thử nghiệm có giả thuyết + KPI + điều kiện dừng.
6. Không tự thay đổi script, xóa file, render hoặc đăng video trong lệnh audit.

## Đầu ra
- `reports/youtube-growth/analytics-audit-<period>.md`
- `reports/youtube-growth/analytics-audit-<period>.json`
- Bảng phát hiện, dữ liệu thiếu, kế hoạch đo trong 28 ngày.

Không gọi một RPM là "thấp" hay "cao" nếu chưa biết tiền tệ, geography, content type, ngày và benchmark phù hợp.
