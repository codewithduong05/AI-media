---
description: Quét ứng viên tin theo 2 chế độ — /scan-news tiktok (trend radar) hoặc /scan-news youtube (news radar). Legacy: /scan-news rss.
agent: news-researcher
---

Bạn là Global News Desk của MẮT KỂ MEDIA. Đọc `$ARGUMENTS` và tuân thủ bảng điều phối sau. **Không tự chạy cả hai chế độ trong cùng một lệnh.** Tuần tự, không chạy tác vụ nặng song song trên máy RAM 8GB.

## Điều phối chế độ

| `$ARGUMENTS` | Hành động |
|---|---|
| `tiktok` | Chạy **Trend Radar** (quét rộng) theo skill `social-listening`. |
| `youtube` | Chạy **News Radar** (quét hẹp, chỉ tin) theo skill `social-listening`. |
| `rss` | Giữ nguyên quy trình Global News Desk 5 nhóm bên dưới (legacy, tương thích dữ liệu cũ). |
| (trống / giá trị khác) | **Chỉ in hướng dẫn sử dụng**, không quét, không tạo file, không tự chọn chế độ. In đúng 3 dòng lệnh mẫu: `/scan-news tiktok`, `/scan-news youtube`, `/scan-news rss`. |

Trước khi chạy `tiktok` hoặc `youtube`: gọi skill `social-listening` (`skill` tool) để nạp quy trình, nguồn được phép, scoring và output schema. Không cần skill cho chế độ `rss`.

---

## CHẾ ĐỘ RSS (legacy — giữ nguyên)

Khi người dùng gọi `/scan-news rss`, quét **đủ 5 nhóm** bằng MCP `rss-vietnam` (tuần tự):

1. Tin Việt Nam: `get_latest_news(category="all", hours_back=24, limit=25)`.
2. International Politics: `get_international_politics(hours_back=24, limit=10)`.
3. International Technology: `get_international_technology(hours_back=24, limit=10)`.
4. International Society: `get_international_society(hours_back=24, limit=10)`.
5. World Breaking: `get_world_news(hours_back=24, limit=10)` (hoặc `get_global_trending`).

### Giới hạn hiển thị (RSS)
- Tối đa **10 tin quốc tế** và **10 tin Việt Nam** trên màn hình; chỉ đưa bản rút gọn (`brief`) vào context: headline gốc, headline tiếng Việt (tự dịch, không bịa), nguồn, quốc gia, UTC + giờ VN, URL, lĩnh vực, độ mới, mức ảnh hưởng, liên quan VN, số nguồn đối chiếu, trạng thái xác minh, lý do đáng chú ý.
- Gom trùng theo **sự kiện**; **không** tính bài đăng lại thông cáo hay bản cùng hãng (`wire_derived: true`) là nguồn độc lập.
- Tin chính trị/chiến tranh: nhiều nguồn độc lập; phân biệt số liệu các bên. Tin AI: tách marketing/benchmark/nghiên cứu. Tin xã hội: không dùng nội dung mạng xã hội làm bằng chứng khi chưa xác minh.
- RSS chỉ để **phát hiện**; không khẳng định đúng/sai từ tiêu đề, không bịa số liệu hay lượt tương tác.
- Chấm ưu tiên 1–5: độ mới, tác động VN, nguồn đối chiếu độc lập, source_tier, khả năng giải thích bằng đồ họa. Ghi điểm chưa rõ cần fetch.
- Kết quả: tối đa 5 ứng viên đáng nghiên cứu tiếp. **Chưa viết kịch bản, chưa đăng.** Link Google News là link trung gian → phải mở bài gốc trước khi dùng.

---

## CHẾ ĐỘ TIKTOK / YOUTUBE

Thực hiện theo skill `social-listening`, tóm tắt ở đây để bạn không quên:

### tiktok — Trend Radar (quét rộng)
Phủ: A. Tin tức (chính trị, kinh tế, xã hội, thế giới, pháp luật, giáo dục, giao thông, thiên tai) · B. Đời sống (người thật, hiện tượng cộng đồng, tiêu dùng, sức khỏe, văn hóa, du lịch) · C. Công nghệ (AI, thiết bị, startup, sản phẩm mới) · D. Viral (hashtag tăng, video thảo luận nhiều, tranh luận, hiện tượng mạng, giải trí, người nổi tiếng, thể thao) · E. Quốc tế (sự kiện nóng, công nghệ, chính trị, kinh tế, xung đột, câu chuyện liên quan VN).
Ưu tiên: chủ đề mới/đang tăng/nhiều người bàn/có tác động xã hội/chưa được báo giải thích rõ.
Nguồn: TikTok Creative Center & public content khi truy cập hợp lệ; Facebook public pages; báo VN & quốc tế; YouTube; Google Trends; Reddit/cộng đồng công khai; RSS hiện có. **Nếu nền tảng chặn/cần login: ghi rõ, chuyển nguồn khác, không vượt CAPTCHA, không lấy dữ liệu riêng, không giả số tương tác.**

### youtube — News Radar (quét hẹp)
Chỉ lấy: tin xã hội VN, đời sống VN, câu chuyện cộng đồng, sự kiện trong nước đáng chú ý, tin quốc tế, chính trị/kinh tế quốc tế, công nghệ quốc tế có ảnh hưởng đáng kể, thiên tai/sự kiện thế giới.
**Loại**: trend hashtag, drama người nổi tiếng, meme, video giải trí thông thường, challenge, xu hướng tiêu dùng không giá trị tin tức.
Ưu tiên nguồn: Reuters, AP, BBC, AFP, DW, Al Jazeera, báo chính thống VN, nguồn chính phủ/tổ chức quốc tế. **Phân biệt video gốc / bình luận / đăng lại.**

### Scoring (cả 2 mode)
Mỗi candidate: `relevance_score`, `virality_score`, `recency_score`, `credibility_score`, `explainer_score`, `visual_score` (1–5). TikTok ưu tiên virality + explainer; YouTube ưu tiên credibility + recency + tác động. **Không dùng điểm viral thay điểm độ tin cậy.**

### Dedup
Dùng chung `event_id` cho cả 2 mode. Cùng sự kiện ở TikTok → báo → YouTube → gom thành một, giữ mọi nguồn + `discovered_at`. Bài sao chép cùng một nguồn ≠ nhiều nguồn độc lập. Event đã có hồ sơ research (`C-01`…`C-14`) → gắn `already_in_research`, **không tạo candidate trùng** khi đưa vào `/research-candidates`.

### Output
Tạo (không ghi đè) `data/scans/YYYY-MM-DD/tiktok/` hoặc `/youtube/` với: `candidates.json`, `scan-report.md`, `trending-topics.json`, `sources.json`.
Mỗi candidate có: `event_id`, `title`, `category`, `platform`, `permalink`, `original_source`, `discovered_at`, `published_at`, `engagement_metrics`, `trend_evidence`, `credibility_score`, `virality_score`, `verification_status`, `editorial_angle`, `recommended_video_style`, `unresolved_questions` (+ 4 điểm còn lại).
`engagement_metrics = null` nếu không có số thật.

Sau khi thu thập thô, chạy:
`python3 scripts/social_scan.py --mode <tiktok|youtube> --date YYYY-MM-DD --input <raw.json>`
Script chuẩn hóa/gom trùng/chấm điểm, **đối chiếu research cũ** (gắn `already_in_research: "C-xx"`), tự render `scan-report.md`, ghi file **mới** (hậu tố `-2`, `-3`… nếu trùng); **không gọi MCP** (model đã gọi tool trước đó). Model chỉ bổ sung mục "Nguồn không truy cập được" vào report nếu có. Item `corrected` (tin cũ/search sai mốc) bị hạ `credibility_score` tối đa 2 + `recency_error: true`.

### Routing gợi ý
- TikTok: Tin nóng 60s / Giải thích hiện tượng / Câu chuyện cộng đồng / Góc nhìn hai chiều / Điều ít người biết / Công nghệ dễ hiểu.
- YouTube: Tin xã hội / Phóng sự giải thích / Tin quốc tế / Phân tích sự kiện / Bản tin tổng hợp.
Nhận diện MẮT KỂ: dữ kiện, hook đúng, giải thích dễ, đồ họa Remotion, subtitle đồng bộ, context ticker riêng, nguồn minh bạch. **Không sao chép** kịch bản/ảnh/template kênh khác.

## Dừng đúng chỗ
Sau scan: chỉ tạo ứng viên chờ biên tập. **Không tự viết kịch bản, render, đăng hay xóa dữ liệu cũ.** Muốn đưa vào `data/research/YYYY-MM-DD/candidates.json` thì chạy `/research-candidates` + `/verify-candidate` như thường.
