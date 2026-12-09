# /scan-news youtube — News Radar | 2026-12-08

- Chế độ: `youtube` · item thô: 10 · ứng viên: 10
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Tesla và SpaceX chấm dứt đàm phán sáp nhập sau bất đồng định | 5 | 3 | 5 | confirmed | — |
| Mỹ xác nhận F-16 rơi gần eo Hormuz do 'nhận diện sai' từ chí | 5 | 3 | 5 | confirmed | — |
| Úc bắt giữ công dân bị cáo buộc thu thập thông tin cho tình  | 4 | 3 | 5 | confirmed | — |
| Phiên xử đầu tiên về cá cược thông tin nội bộ trên thị trườn | 4 | 3 | 5 | confirmed | — |
| Anh công bố cấm mạng xã hội với người dưới 16 tuổi, mốc khởi | 4 | 3 | 4 | attributed | — |
| Somalia: số người chết trong giao tranh ở miền nam cũng có c | 3 | 3 | 2 | attributed | — |
| Liban: biểu tình ủng hộ Hezbollah tiếp diễn trong nhiều ngày | 3 | 3 | 3 | attributed | — |
| Ngoại trưởng Đức nói thâm hụt thương mại với Trung Quốc 'khô | 3 | 2 | 4 | attributed | — |
| Phó Tổng thống Mỹ nói đã báo cho CEO Nvidia rằng ông không b | 3 | 2 | 4 | attributed | — |
| Mexico: hàng nghìn người biểu tình phản đối quy định bầu cử  | 2 | 2 | 2 | unverified | — |

## Bối cảnh lượt quét

- Chạy lúc **2026-12-08T07:11Z (14:11 GMT+7)**, tức hơn 9 giờ sau lượt 04:56 cùng ngày — lượt này tập hợp các video đăng sau mốc đó.
- **48 item thô** từ RSS công khai của 4 kênh đã đối chiếu ở các lượt trước: DW News `UCknLrEdhRCp1aegoMqRaCZg`, BBC News `UC16niRr50-MSBwiO3YDb3RA`, Al Jazeera English `UCNye-wNBqNL5ZzHSJj3l8Bg`, Reuters `UChqUTb7kYRX8-EiaN3XFrSQ` (mỗi kênh 12 item). Sau lọc News Radar + gom trùng với lượt 04:56 → **10 ứng viên** mới.

## Ghi chú

- Không có item `corrected` trong lượt này. Tuy nhiên **F-16/Hormuz** (sự kiện 04/12, CENTCOM công bố 06/12) và **Liban** (biểu tình bắt đầu 5–6 ngày trước) là diễn biến tiếp theo, đã ghi rõ mốc trong `unresolved_questions` để không đọc nhầm là tin 24 giờ.
- Script chỉ đọc `data/research/2026-12-08/candidates.json` (chưa tồn tại) nên cột "Trùng research" hiện `—`. Đối chiếu thủ công với `data/research/2026-12-06|07/candidates.json`: **không có sự kiện nào trong 10 ứng viên trùng C-01…C-05 hoặc VN5-01…05**.
- **Không tạo candidate mới** cho các cụm đã có hồ sơ/đã đưa vào lượt 04:56 dù vẫn xuất hiện trong RSS: Eisenkot (research `C-04` ngày 07/12), Malaysia trục xuất người Myanmar, Wall Street giao dịch 23 giờ, Chuck Schumer, lũ Gaza, Zelensky–Anh/Mỹ, BND/tình báo Đức. Đây là diễn biến phân tích tiếp theo, gom chung vào hồ sơ cũ.
- Mâu thuẫn nguồn được **giữ cả hai**, không tự chọn: Anh cấm mạng xã hội dưới 16 (BBC: `26 May`, Reuters: `May 2027`); Somalia (Al Jazeera: `lên tới 100`, QNA: `hơn 100 chiến binh`, Reuters/Hiiraan: `ít nhất 40`); Đức–Trung (DW và Global Times cùng xác nhận đối thoại nhưng đóng khung khác nhau).
- Cáo buộc được giữ ở mức cáo buộc: Úc–Trung Quốc (AFP/ASIO, chưa ra tòa 09/12), lính Mỹ–Polymarket (đã phủ nhận, phiên xử mới bắt đầu), Nvidia/Vance (lời Phó Tổng thống, không phải kết luận điều tra), Mexico (một nguồn, `unverified`).
- **38 item bị loại** theo tiêu chí News Radar: giải trí (Golden Globes, Avengers/Doomsday, Marvel, Kennedy Center), short bạo lực/tội phạm (subway New York, ICE, tù nhân Bỉ trốn tù), châm biếm (Modi), LIVE (Hội nghị Nước Abu Dhabi), và các feature đời sống/kinh tế chưa đủ giá trị tin nóng trong lượt này (NHS hành lang, chăm sóc người già Ấn Độ, dự án £20 triệu chống ngập làng). Không đưa tin chưa kiểm chứng vào kịch bản.

## Nguồn không truy cập được / giới hạn lượt quét

- Catalog phiên này **không có** `youtube.search_videos` / `get_video_info` / `get_transcript`; chỉ có `rss-vietnam.get_youtube_channel_videos` (RSS công khai). Chạy **local/manual**, `engagement_metrics = null` ở mọi item — **không ước lượng lượt xem/like**.
- `exa.web_search_exa`: 3 tìm kiếm đầu thành công (Tesla–SpaceX, F-16 Hormuz, Úc–Trung Quốc), 3 tìm kiếm tiếp theo bị **HTTP 429 — hết hạn miễn phí Exa MCP**. Ghi rõ bị chặn; đã chuyển sang `free-search` (googlenews/GDELT) + RSS. Không retry dồn, không suy ra "không có tin". Cần API key Exa cá nhân nếu muốn dùng lại trong phiên này.
- `free-search` trả nhiều **link trung gian Google News**; các link này đã được gắn `note: "link trung gian; mở bài gốc trước khi dùng"` trong `sources-2.json`. Không coi link trung gian là bài gốc khi viết kịch bản.
- Không có channel ID tiếng Việt đã xác minh để quét trong lượt này: VTV Go `UCfxbE4_BAlry2GFoNLDXPRA` đã bị loại từ lượt 06/12 (toàn bộ item là phim/chương trình tâm lý có tiêu đề nhạy cảm), các ID từng thử sai kênh/404 cũng không dùng. **Đây là giới hạn nguồn, không phải kết luận "không có tin Việt Nam".**
- `ddg-search` trực tiếp từng bị bot-blocked ở lượt trước; lượt này không phụ thuộc vào DDG mà dùng `free-search` + RSS.

**Dừng đúng chỗ:** các ứng viên này mới chỉ là tín hiệu phát hiện. Chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản; không tự render, không đăng.
