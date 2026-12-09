# Cảnh báo link RSS lệch — scan 29–30/11/2026

Nguồn: lượt `/scan-news` của subagent (chạy trên **MCP cũ, 4 tool**, trước khi restart). Các brief này chỉ dùng để phát hiện tin; **phải fetch bài gốc** để lấy URL đúng, tên nguồn, tiêu đề, thời gian đăng, thời gian truy cập theo AGENTS.md.

## Link có dấu hiệu tiêu đề–URL không khớp (bắt buộc đối chiếu khi fetch)

| STT | Tiêu đề RSS | Vấn đề nghi ngờ |
|---|---|---|
| VN #6 / W4 | Cháy Bệnh viện Đa khoa Phú Yên (VOV, 17:23 UTC) | Link dường như trỏ tới bài "Rực rỡ sắc màu ẩm thực… Sri Lanka" |
| VN #9 | Lốc xoáy vịnh Xuân Đài (Thanh Niên, 12:35 UTC) | Link nghi trùng bài khoai lang |
| S2 / W6 | 4 con gấu sổng chuồng (VnExpress, 16:49 UTC) | Link trùng bài "4 người bị bắt 31.000 viên đạn" |
| S4 | Duterte ra hầu tòa ICC (Báo Quảng Ninh, 08:46 UTC) | Link nghi trùng bài "người Nga tìm gỗ hiếm" |
| S5 | Người Nga tìm gỗ hiếm (Tuoi Tre News, 04:27 UTC) | Cùng URL với S4 — phải tách khi fetch |
| S6 | 5 trẻ tự chế pháo ở Đà Nẵng (Tuổi Trẻ, 14:19 UTC) | Link trùng bài "ngủ ít/đột quỵ" |
| S7 | Sốt xuất huyết nặng, Nhi đồng 1 (Tuổi Trẻ, 14:04 UTC) | Link trùng bài "ái nữ nhà Quyền Linh" |
| S9 | 600 con rết, nhện độc trong vali (VnExpress, 10:13 UTC) | Link trùng bài Fujifilm/RADPAIR |
| S10 | Trực thăng đưa bệnh nhân từ Thổ Chu (Tuổi Trẻ, 10:56 UTC) | Link trùng bài "học sinh kỹ năng công nghệ" |

## Ghi chú kiểm chứng khác từ lượt scan
- "Ngân hàng lớn ở Mỹ phá sản" (Thanh Niên 16:56) và "Ngân hàng thứ 7 đóng cửa trong năm" (VnExpress 11:00) — cần xác định có phải cùng sự kiện hay hai; con số "thứ 7" phải kiểm chứng từ FDIC, không tự cộng.
- Rửa tiền 373 tỉ đồng: nhiều bài nhưng **cùng nguồn công an** → không tính nhiều nguồn độc lập. Đã có hồ sơ kiểm chứng riêng tại `data/research/verify-rua-tien-373-ty.md`.
- Gala "Rạng rỡ Việt Nam": 4 bài cùng sự kiện → 1 sự kiện, không phải 4 nguồn độc lập.
- Các tin chiến tranh (Ukraine–Nga, Israel–Gaza, Ả Rập Xê Út–Yemen) đều là tuyên bố một bên hoặc	nothing from third party; phải phân biệt "ý định/tuyên bố" và "đã xảy ra".
- Tin AI (ScreenPoint, Fujifilm/RADPAIR, Kajima) là thông cáo sản phẩm/tích hợp — **không phải kiểm chứng độc lập về hiệu năng**.

## Trạng thái MCP
Lượt scan này chạy trước khi restart. Sau khi chạy `./scripts/restart-rss-mcp.sh` và mở lại OpenCode, tool quốc tế sẽ có `verification_status`, `corroborating_sources`, `freshness_score`, `source_tier`, `wire_derived`.
