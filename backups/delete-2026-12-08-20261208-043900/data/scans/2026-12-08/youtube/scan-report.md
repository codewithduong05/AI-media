# /scan-news youtube — News Radar | 2026-12-08

- Chế độ: `youtube` · item thô: 14 · ứng viên: 14
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Israel sau tuyên bố lập chính phủ của Eisenkot: các video ph | 5 | 4 | 4 | attributed | — |
| Zelensky cảnh báo Anh và kêu gọi Mỹ thay đổi thái độ với Put | 4 | 4 | 4 | attributed | — |
| Mưa lớn nhấn chìm hơn 100.000 lều trại tại Gaza, hơn 220.000 | 4 | 4 | 3 | attributed | — |
| Malaysia khởi động lại tìm kiếm MH370 sau gần 13 năm, thời h | 4 | 4 | 5 | confirmed | — |
| NASA công bố 7 ảnh đầu tiên từ kính viễn vọng Nancy Grace Ro | 4 | 4 | 5 | confirmed | — |
| Úc cấm mạng xã hội dưới 16 tuổi sau một năm: 1,5 triệu tài k | 4 | 4 | 4 | confirmed | — |
| Malaysia trục xuất 1.450 người Myanmar dù cảnh báo an toàn,  | 4 | 3 | 4 | confirmed | — |
| Chuck Schumer không tái tranh cử Thượng viện Mỹ, cuộc đua kế | 3 | 3 | 4 | confirmed | — |
| Wall Street kéo dài phiên giao dịch tới 23 giờ, đặt câu hỏi  | 3 | 3 | 3 | attributed | — |
| Báo cáo: cơ quan tình báo Đức muốn vai trò lớn hơn trong chi | 3 | 3 | 2 | unverified | — |
| Tổng tham mưu trưởng Sudan yêu cầu RSF giải giáp và UAE chấm | 3 | 3 | 3 | attributed | — |
| Tổ chức cứu hộ cáo buộc tuần duyên Libya đâm vào thuyền ngườ | 3 | 3 | 2 | attributed | — |
| Video BBC nhắc lại lời giải bài toán 160 năm nhờ AI — sự kiệ | 2 | 3 | 2 | corrected | — |
| Pháp cam kết 2 tỷ euro cho giáo dục sau làn sóng biểu tình s | 2 | 2 | 2 | unverified | — |

## Ghi chú

- Tin cũ/phát hiện sai mốc (`corrected`, credibility bị hạ tối đa 2): Video BBC nhắc lại lời giải bài toán 160

## Nguồn không truy cập được / giới hạn lượt quét

- Chế độ chạy: **local/manual**. Catalog phiên này **không có** tool `youtube.search_videos` / `get_video_info`; chỉ có `rss-vietnam.get_youtube_channel_videos` (RSS public). Vì vậy `engagement_metrics = null` ở mọi item — **không ước lượng lượt xem/like**.
- `ddg-search.search`: 6 truy vấn đối chiếu (Schumer, 23-hour trading, Đức–Ukraine, MH370, Roman Telescope, Úc under-16) đều trả "No results ... bot detection". **Ghi rõ bị chặn**, chuyển sang `exa.web_search_exa` + `rss-vietnam.search_international_news`. Không suy ra "không có tin".
- `rss-vietnam.search_international_news`: 3 truy vấn thành công (Schumer, 23-hour trading, German intelligence Ukraine); 5 truy vấn tiếp theo bị **Request timed out** (MH370, Roman Telescope, Úc under-16, Gaza floods, Sudan) → đã dùng exa thay thế. Không retry dồn; RAM 8GB.
- 4 channel ID đã đối chiếu ở lượt 06–07/12 tiếp tục dùng và trả đúng tên + dữ liệu mới: DW News `UCknLrEdhRCp1aegoMqRaCZg`, BBC News `UC16niRr50-MSBwiO3YDb3RA`, Al Jazeera English `UCNye-wNBqNL5ZzHSJj3l8Bg`, Reuters `UChqUTb7kYRX8-EiaN3XFrSQ`. Mỗi kênh 12 item → **48 item thô**, giữ 14 ứng viên sau khi lọc theo News Radar.
- **34 item bị loại** theo tiêu chí `/scan-news youtube` (không có giá trị tin tức): giải trí/chương trình (Harry Potter, Notre-Dame kính màu, Banksy–Michael Caine, cây Giáng sinh Vatican, lễ kỷ niệm Pearl Harbor dạng LIVE), viral cá nhân (Wadephul "goes viral"), thể thao giải trí (Man City, bóng đá), phân tích thuần túy/không đủ bằng chứng (AfD, drone–tank, "boat bridge" Đài Loan, chiến tranh bóng tối Nga–Ukraine ở châu Phi, Iran–Vance/Rubio, ECB hearing, Pakistan Inside Story, Rwanda–DRC, tàu du lịch Israel bị biểu tình, potter Sudan, Brazil marine forest), và các short trùng sự kiện đã gom. Tin có cảnh bạo lực tội phạm (subway New York) cũng bị loại ở bước biên tập.
- Không dùng VTV Go (`UCfxbE4_BAlry2GFoNLDXPRA`) và các ID từng thử sai kênh/404 ở các lượt trước; không suy ra "không có tin Việt Nam" từ các nguồn đó.
- **Trùng research/scan cũ**: script chỉ đọc `data/research/2026-12-08/candidates.json` (chưa tồn tại) nên cột "Trùng research" hiện `—`. Đối chiếu thủ công: cụm Eisenkot **đã có hồ sơ `C-04`** trong `data/research/2026-12-07/candidates.json` — **không tạo candidate mới**, 4 video 07/12 chỉ là diễn biến phân tích sau tuyên bố 06/12. Schumer và Wall Street 23h từng xuất hiện trong `data/scans/2026-12-07/youtube/` (chưa có research) — giữ ở mức ưu tiên thấp, không tự nâng thành tin mới.
- **Lỗi nguồn đã sửa**: exa trả kết quả MH370 với URL AP thực chất là bài "Malaysia deports 1,450 Myanmar nationals"; đã `fetch` kiểm tra và **loại URL này** khỏi item MH370, thay bằng BBC/WaPo/Malay Mail. Không dùng URL sai làm bằng chứng.
- Các khẳng định nhạy cảm đã hạ mức: Gaza (số liệu từ cơ quan chức năng địa phương, không phải kiểm chứng độc lập — đối chiếu thêm OCHA), Malaysia (Malaysia nói "tự nguyện", HRW/Amnesty nói ngược lại — giữ cả hai), Đức–tình báo (tiền tố "Report:"), Libya/Sudan/Pháp (một nguồn, dạng cáo buộc/cam kết), AI–toán học (`corrected`, sự kiện gốc 20–21/11).

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản. Không tự viết kịch bản, không render, không đăng.
