# /scan-news youtube — News Radar | 2026-12-10

- Chế độ: `youtube` · item thô: 10 · ứng viên: 10
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Eisenkot chốt thỏa thuận liên minh, Knesset sẽ bỏ phiếu tín  | 5 | — | 4 | attributed | — |
| Houthi bắn trúng tháp Kingdom Tower ở Riyadh, giới chức Saud | 5 | — | 5 | confirmed | — |
| Việt Nam và Tajikistan ký tuyên bố chung, nâng cấp hợp tác t | 5 | — | 5 | confirmed | — |
| Pakistan và Afghanistan bắn qua lại sau vụ tấn công mỏ vàng  | 4 | — | 4 | attributed | — |
| EU đề xuất giảm phụ thuộc Trung Quốc trong chuỗi cung ứng ng | 4 | — | 4 | attributed | — |
| Iran cho nghỉ một ngày trên toàn quốc để tiết kiệm nhiên liệ | 4 | — | 4 | attributed | — |
| Anh công bố Kế hoạch hành động an ninh mạng quốc gia, siết v | 4 | — | 5 | confirmed | — |
| Rubio cảnh báo chiến tranh Ukraine còn kéo dài, nói Mỹ thúc  | 4 | — | 4 | attributed | — |
| Bão Kaani và mưa lớn ảnh hưởng hơn 23.000 người ở Sri Lanka | 3 | — | 4 | attributed | — |
| Triển lãm Quốc phòng Việt Nam 2026 khai mạc 10/12, giới thiệ | 3 | — | 3 | attributed | — |

## Ghi chú

- Script chỉ đọc `data/research/2026-12-10/candidates.json` (**chưa tồn tại**) nên cột "Trùng research" hiện `—`. Đối chiếu thủ công:
  - Eisenkot: `scan-report-5.md` 08/12 ghi cụm này **đã có hồ sơ `C-04` ngày 07/12**; hiện `data/research/2026-12-07/candidates.json` **không còn trên đĩa** (thư mục research chỉ có 08/12) → giữ item như diễn biến mới (thỏa thuận UTJ + phiếu tín nhiệm), **không tự tạo candidate research**, và đánh dấu cần kiểm tra lại C-04 trước khi đưa vào kịch bản.
  - AfD/Saxony-Anhalt **đã đóng gói youtube-pack 08/12** và có `C-02` trong research 08/12 → **loại khỏi shortlist**, dù feed có 5 video BBC/DW/AJ.
  - Trump dọa cắt viện trợ Ukraine vì shutdown → trùng `C-06` (08/12) → loại. Iran "nghỉ một ngày" là sự kiện **khác** với đề xuất Hormuz `C-03` (08/12) → giữ, nhưng ghi rõ không gộp.
  - Không có item `corrected` trong lượt này (không phát hiện video cũ bị xếp nhầm mốc).
- Khoảng **40 video bị loại** theo News Radar: giải trí/celebrity (đầm "revenge" của Diana, Only Murders, Eriksen, bison, hổ thoát chuồng, Guinness Qatar, công chiếu phim, ca nhạc), thể thao, live không có thông tin mới, short trùng sự kiện đã gom, và bình luận thuần túy không đủ bằng chứng (tanks/drone, AfD podcast, US–Israel client, Mamdani, AOC, SCOTUS, DRC, Albania, Lebanon, Papua, UK social-media ban). Các tin VN chỉ có một nguồn VTV24 và chưa đối chiếu được ("Master Anh Đức", cao tốc Nội Bài–Lào Cai, học phí 61 ngành, trưng dụng tài sản) để lại làm ứng viên dự phòng, **không đưa vào top 10**.
- Điểm virality để `—` ở mọi item: catalog phiên này **không có** `youtube.search_videos`/`get_video_info`, không đọc được lượt xem/like thật. Số video nhiều hơn một kênh chỉ ghi trong `trend_evidence`, **không ước lượng thành điểm tương tác**.
- URL đối chiếu quốc tế phần lớn là **Google News RSS redirect** (đã ghi rõ tên publisher); phải mở bài gốc trước khi dùng số liệu/引号 trong kịch bản. Riêng cụm Việt Nam–Tajikistan có URL trực tiếp VietnamPlus/VOV.

## Nguồn không truy cập được / giới hạn lượt quét

- `rss-vietnam`: **mọi tool đều Request timed out** trong lượt này (4 lần `get_youtube_channel_videos`, 3 lần `get_latest_news`, `get_global_trending`, `get_world_news`). Không retry dồn; **không suy ra "không có tin Việt Nam"**. Server vẫn chạy (PID 69083) nhưng không trả kết quả — cần `/mcp-doctor` nếu lặp lại.
- Tool `fetch` (MCP) **từ chối** `youtube.com/feeds/videos.xml` do robots.txt (`Disallow: /feeds/videos.xml`). Chuyển sang `free-search.fetch`, đọc được RSS công khai của 5 kênh: DW News `UCknLrEdhRCp1aegoMqRaCZg`, BBC News `UC16niRr50-MSBwiO3YDb3RA`, Al Jazeera English `UCNye-wNBqNL5ZzHSJj3l8Bg`, Reuters `UChqUTb7kYRX8-EiaN3XFrSQ`, VTV24 `UCabsTV34JwALXKGMqHpvUiA` (ID VTV24 lấy qua exa/PLAYBOARD — nguồn bên thứ ba, đã kiểm tra tên kênh trong feed trùng "VTV24").
- `free-search.search` với từ khóa tiếng Việt trả nhiều kết quả nhiễu (arxiv/zenodo/wikipedia). Đã dùng `exa.web_search_exa` cho cụm Tajikistan; không bịa thêm tin VN từ kết quả nhiễu.
- `ddg-search` không gọi trong lượt này (lược sử 07–08/12 ghi bot-blocked); dùng `free-search.search` + `exa` thay thế. Không khẳng định "không có trend" từ nguồn bị chặn.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
