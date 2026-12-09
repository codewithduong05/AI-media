# /scan-news youtube — News Radar | 2026-12-06

- Chế độ: `youtube` · item thô: 7 · ứng viên: 7
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Pháp trả lại hài cốt 6 người bản địa sau 134 năm, kết thúc c | 5 | — | 5 | confirmed | — |
| Pháp có thể thiếu mục tiêu ngân sách: OECD dự báo thâm hụt 5 | 4 | — | 5 | confirmed | — |
| Kính thông minh và quyền riêng tư: Nghị viện Anh cấm, EU cản | 4 | — | 4 | attributed | — |
| Lahore thử xe điện không ray do Trung Quốc sản xuất, giá dướ | 3 | — | 4 | attributed | — |
| Khảo sát: Người Đức giảm ủng hộ viện trợ Ukraine | 2 | — | 3 | unverified | — |
| Số người trẻ mắc ung thư ruột tăng — cần giải thích nguyên n | 2 | — | 3 | unverified | — |
| [LOẠI safety] Cuộc hành quyết bằng xạ pháp tại Fort Hood — c | 1 | — | 4 | attributed | — |

## Ghi chú

- Không phát hiện trùng research nào; không có item `corrected`.

## Nguồn không truy cập được / đã loại trong lượt quét này

- `youtube.*` (API chính thức) **disabled** theo `reports/operations/mcp-health.md`; không gọi `search_videos`/`get_video_info`. Vì vậy `engagement_metrics` để `null` và **không** có số lượt xem thật — không ước lượng.
- `ddg-search` bị bot-blocked: mọi truy vấn `site:youtube.com/channel ...` trả "No results were found". Đã chuyển sang `exa.web_search_exa` để lấy channel ID chính thức (có URL nguồn). Không suy ra "không có tin" từ lỗi này.
- Channel ID thử ban đầu khớp **sai kênh**: `UCW39zufHfsuGgpLviKh297Q` → DW **Documentary** (phóng sự, không phải tin); `UCsXVk37bltHxD1rDPwtNM8Q` → **Kurzgesagt** (khoa học giải trí). Al Jazeera (`UCZYTClx2T1EE7p2fl0MLEbg`), Reuters (`UCuhsyAAYPZWaTU-O3DX3d8A`), HTV (`UCvrJDw7MlgG0VgrxxgYXv7g`) trả HTTP 404. **Không** dùng item từ các kênh này.
- ID dùng trong quét (đối chiếu qua exa): DW News `UCknLrEdhRCp1aegoMqRaCZg`, BBC News `UC16niRr50-MSBwiO3YDb3RA`, Al Jazeera English `UCNye-wNBqNL5ZzHSJj3l8Bg`, Reuters `UChqUTb7kYRX8-EiaN3XFrSQ` — 4 kênh RSS trả đúng tên và dữ liệu mới 05-06/12.
- VTV Go (`UCfxbE4_BAlry2GFoNLDXPRA`) khớp đúng kênh nhưng toàn bộ 8 item là **phim/chương trình tâm lý**, có tiêu đề chứa tự sát — **loại toàn bộ** theo tiêu chí news radar và safety; không đưa vào ứng viên.
- Cụm Fort Hood (BBC/Reuters/Al Jazeera cùng sự kiện) đã gom thành **một** `event_id` và đánh dấu `[LOẠI safety]`; nhiều kênh đăng lại không được tính nhiều nguồn độc lập.
- RSS 48h đối chiếu (`get_world_news`/`get_international_*`) phần lớn trả `SINGLE_SOURCE` và có nhiễu phân loại (Google News gán bài thể thao vào `international_technology`); RSS **chỉ dùng để phát hiện**, không làm bằng chứng. Việc xác nhận 4 ứng viên đầu đến từ bài báo độc lập tìm qua `exa`, đã lưu URL trong `sources.json`.
- Lỗi routing ban đầu: subagent `/scan-news youtube` báo **"Model unavailable: local/python"**. Đã xử lý bằng local/manual mode (RSS + exa + script local), không retry vô hạn, không chặn thu thập nguồn.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản. Không tự viết kịch bản, không render, không đăng.
