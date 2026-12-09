# /scan-news tiktok — Trend Radar | 2026-12-08 (bổ sung đối chiếu, `-2`)

- Chế độ: `tiktok` · item thô: 10 · ứng viên: 10 · raw input: `tmp/tiktok-raw-2026-12-08.json`
- **Bộ này là lượt đối chiếu sâu, bổ sung cho bản quét rộng 20 ứng viên** (`candidates.json` / `scan-report.md`, cùng sinh lượt này). Không ghi đè; hai bộ cùng tồn tại để biên tập chọn.
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Sân bay Long Thành lùi khai thác: 3 hãng bay đề xuất dời mốc | 5 | 4 | 5 | confirmed | — |
| Clip '100 ngày tập bốc đầu' lên TikTok, ngày thứ tư CSGT tịc | 5 | 4 | 4 | confirmed | — |
| Ảnh, video, âm thanh do AI tạo phải gắn nhãn; TikTok cảnh bá | 5 | 3 | 4 | attributed | — |
| Pantone 2027 'Aqua Splash' gây tranh cãi: TikTok / WGSN lại  | 4 | 4 | 3 | attributed | — |
| Cổ phiếu Nvidia, Tesla lao dốc; Tesla, SpaceX dừng đàm phán  | 4 | 4 | 4 | confirmed | — |
| Zelensky nói Nga yếu nhất trên chiến trường; Anh cam kết tên | 4 | 4 | 4 | attributed | — |
| NASA công bố ảnh đầu tiên từ kính thiên văn Nancy Grace Roma | 4 | 3 | 5 | confirmed | — |
| TikTok bàn Vingroup làm thép ray đường sắt, xây trạm cấp điệ | 4 | 3 | 3 | attributed | — |
| TikTok Việt ngập hashtag #tiktokshop1212 và #saletochotnam d | 3 | 5 | 3 | attributed | — |
| Search trả video cũ làm tin mới: Bộ Công an đề xuất xử phạt  | 2 | 2 | 2 | corrected | — |

## Ghi chú

- Tin cũ/phát hiện sai mốc (`corrected`, credibility bị hạ tối đa 2): Search trả video cũ làm tin mới: Bộ Công

## Nguồn không truy cập được (lượt đối chiếu này)

- **Bước 1 — `ddg-search` với `site:tiktok.com`: BỊ CHẶN.** 4 truy vấn (tin nóng VN, xu hướng tháng 12/2026, viral/hashtag, TikTok VN trending) đều trả *"No results were found ... due to DuckDuckGo's bot detection"*. Không lấy được permalink TikTok nào từ DDG. **Không suy ra "không có trend".**
- **Bước 2 — Exa tracker: THÀNH CÔNG nhưng có giới hạn.** Đọc được `endless.app/radar/tiktok/vietnam` (snapshot 2026-12-07T18:47Z) và `tokconnect.com/trends/vietnam/` (cập nhật 06/12). Một truy vấn `site:tiktok.com "Long Thành" ...` dính **Exa free MCP rate limit** ("You've hit Exa's free MCP rate limit"). Đây là **tracker bên thứ 3**, không phải dữ liệu TikTok chính thức; ghi rõ trong `trend_evidence`.
- **Bước 3 — đối chiếu chéo Reddit / Google Trends: KHÔNG HOÀN TẢNH** do Exa rate limit + DDG bị chặn. Không có nghĩa là không có trend.
- **TikTok Creative Center / số liệu nền tảng:** không truy cập được bằng tool được phép trong phiên này; `engagement_metrics` chỉ lấy số tracker công bố, không ước lượng.
- **`rss-vietnam.search_news` cho "Nghị định 168"**: feed OK nhưng trả kết quả lệch chủ đề (truyện cười, tin cũ) → không dùng làm bằng chứng; item liên quan đã xếp `corrected` hoặc bỏ.

## Ghi chú đối chiếu bổ sung

- Các URL `news.google.com/rss/articles/...` là **link trung gian**; phải mở bài gốc publisher trước khi viết kịch bản. Các nguồn quốc tế có URL trực tiếp (BBC, WIRED, CNA, France24, Guardian, NYT).
- Reuters trong `get_global_trending` là **Google News aggregator**, không tính là RSS chính thức hay nguồn độc lập thứ hai.
- 3 tín hiệu đã phát hiện nhưng **giữ lại, không tạo ứng viên** trong bản này: video VnExpress về ADN liệt sĩ (tạo ID → 21/08/2026), video CNN giả giọng nói (→ 31/05/2025), clip "Cảnh báo giả giọng nói" trên TVPL không đọc được ngày. Lý do: tin cũ/không định được mốc; không trình bày như tin mới.
- Các tín hiệu viral khác đã nằm ở bản quét rộng 20 item (thời tiết, COVID PJ.2.1, U23, #boomclap, #ttswrapped...), không nhân đôi ở đây.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản.
