# /scan-news youtube — News Radar | 2026-12-08

- Chế độ: `youtube` · item thô đưa vào script: 9 · ứng viên: 9 (từ **100 video thô** quét được: 4 kênh quốc tế × 15 + 4 kênh Việt Nam × 10).
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` ở mọi item vì RSS công khai không trả lượt xem/like thật — **không ước lượng**, không gán số từ nơi khác.
- Lượt chạy lúc **22:10 GMT+7 / 15:10Z**, sau bốn lượt cùng ngày (07:11, 14:11, 20:01, 21:32). Ưu tiên video mới xuất hiện sau lượt 21:32 và các kênh Việt Nam lần đầu truy cập được.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Indonesia di tản hơn 3.600 người khỏi Wamena sau bạo loạn ở  | 5 | 3 | 4 | attributed | — |
| VTV24: Ngành thuế mở 'luồng xanh', gỡ vướng tạm hoãn xuất cả | 5 | 3 | 5 | confirmed | — |
| Nigeria điều tra vụ tấn công làm chết ít nhất 80 người ở ban | 4 | 3 | 5 | attributed | — |
| Hải Phòng khởi tố người nổ súng bắn 3 phụ nữ, một người tử v | 4 | 3 | 4 | confirmed | — |
| 29/34 tỉnh, thành chọn thi lớp 10 bằng Toán và Ngữ văn | 4 | 3 | 4 | attributed | — |
| Cảnh báo lừa đảo bán 'pháo hoa Bộ Công an' dịp Tết 2027 | 4 | 3 | 5 | confirmed | — |
| Nghịch lý xử lý rác thải: thừa rác chôn lấp, thiếu rác phát  | 3 | 2 | 4 | unverified | — |
| ILO: 756 triệu việc làm ở châu Á – Thái Bình Dương nhạy cảm  | 3 | 2 | 4 | attributed | — |
| Miền Bắc chuẩn bị đón đợt không khí lạnh mạnh sau nắng nóng  | 3 | 2 | 4 | unverified | — |

## Ghi chú

- Không phát hiện trùng research nào trong `data/research/2026-12-08/candidates.json`; không có item `corrected` trong lượt này.
- **Lần đầu có kênh báo Việt Nam trong News Radar:** VTV24 `UCabsTV34JwALXKGMqHpvUiA` và Báo Tuổi Trẻ `UC47WI-kZXFf0H_f7pvaNCEQ` (RSS công khai, 10 video/kênh, cập nhật đến 14:33Z và 13:10Z). Đây là bổ sung nguồn so với bốn lượt trước — không phải các lượt trước "không có tin Việt Nam".
- **Gom chung, không mở hồ sơ mới:** Reuters đăng live biểu tình Saxony-Anhalt 14:34:43Z và phân tích Israel–Iran 14:34:26Z, BBC đăng short Syria 14:30Z — đều thuộc sự kiện đã có trong các lượt 07:11/14:11/20:01/21:32 (`afd-saxony-anhalt`, `eisenkot-chinh-phu-israel`, `syria-rebuild`). Không tạo candidate nghiên cứu mới cho các video đăng lại/cập nhật này.
- **Loại theo News Radar:** rescue bison (AJ 14:50Z), Doha Debates, Milky Way/NASA short trùng `nasa-roman-anh-dau`, Golden Globe, Cameron Diaz, SATRA quảng cáo, và video livestream khiêu dâm của Tuổi Trẻ (11:45Z) — trend/giải trí/quảng cáo hoặc nội dung nhạy cảm, không phải tin theo phạm vi lệnh. Riêng vụ Hải Phòng giữ lại nhưng **bắt buộc chạy `/youtube-safe-check`** trước khi viết kịch bản: không mô tả chi tiết bạo lực, không dùng ảnh hiện trường chưa rõ quyền.
- Tin báo chí nóng nhưng **chưa có video đại diện trong mẫu** (AOC tranh cử Thượng viện 2028, NYT kiện SpaceXAI, UK ban mạng xã hội dưới 16 tuổi cập nhật 15:02Z): ghi nhận để theo dõi, không đưa vào ứng viên YouTube lượt này.

## Nguồn không truy cập được

- **`youtube.*` API chính thức**: vẫn bị `disabled` trong `opencode.jsonc` và không có trong catalog phiên này → chạy **local/manual**, dùng RSS công khai của 8 kênh nêu trên. Không đọc được lượt xem/like nên `engagement_metrics = null` ở mọi item.
- **`VTV News` (`UCEfdEbmGU2A_nTRK89JxlLA`)**: truy cập được nhưng chỉ là kho video VHS cũ (mới nhất 20/11/2026) — **loại**, không phải nguồn tin trong ngày.
- **VnExpress (`UCpK5nl5llhUL4QKq03qan8g`)**: RSS trả 10 video nhưng là nội dung đời sống/sự kiện cũ (mới nhất 12:00Z 08/12); **không có video tin tức đáng chú ý** trong mẫu. Đây là giới hạn nguồn, không phải kết luận "VnExpress không đưa tin".
- **FRANCE 24**: không thử lại ID YouTube trong lượt này (ID cũ `UC1wTWpsUTE0amxJcmhUUFk` từng trả HTTP 404, tool không nhận handle `@FRANCE24`). Feed báo FRANCE 24 qua `rss-vietnam` vẫn khỏe (HTTP 200, mới nhất 15:06:07Z), đã dùng để đối chiếu báo chí — **không có video YouTube nào từ kênh này trong ứng viên**.
- **DuckDuckGo / `rss-vietnam.search_international_news`**: DDG ghi nhận bot-blocked ở lượt 20:01 nên không gọi lại; endpoint search_international_news từng trả danh sách chung thay vì kết quả truy vấn → không dùng làm bằng chứng. Lượt này dùng **Exa** + `get_world_news`, `get_global_trending`, `get_latest_news` (đều HTTP 200).
- Các item `attributed`/`unverified` ở trên là **tín hiệu chờ đối chiếu**, không phải tin đã kiểm chứng cuối. Riêng Nigeria có ba con số thương vong khác nhau và Papua có hai con số di tản khác nhau — giữ cả hai/ba phiên bản, không tự chọn.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
