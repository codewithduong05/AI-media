# /scan-news tiktok — Trend Radar | 2026-12-08

- Chế độ: `tiktok` · item thô: 20 · ứng viên: 20
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Hà Nội phá kỷ lục nóng bất thường, miền Bắc sắp rét — cụm ha | 5 | 5 | 5 | confirmed | — |
| Biến thể COVID-19 PJ.2.1 lan rộng, hashtag #covid19 vào top  | 5 | 4 | 4 | attributed | — |
| Tiền vệ Việt kiều Pháp cao gần 1m9 báo tin vui cho U23 Việt  | 4 | 4 | 3 | attributed | — |
| Cổ phiếu Nvidia và nhóm AI kéo Phố Wall giảm, Tesla rớt 10%; | 4 | 4 | 4 | attributed | — |
| TikTok Shop 12.12 bùng nổ: #tiktokshop1212 508,1M view, #sal | 3 | 5 | 2 | unverified | — |
| Video trà Nhật TEA+ Plus 350,6 triệu view dẫn đầu TikTok Việ | 3 | 5 | 2 | unverified | — |
| #tintuc 151,1 tỷ view, #tiktoknews 779,9 tỷ view — tin tức t | 3 | 3 | 2 | unverified | — |
| Quảng cáo Panadol viên sủi 144,1 triệu view trùng lúc mùa cú | 2 | 5 | 2 | unverified | — |
| Âm thanh 'boom clap' được dùng trong 2,2 triệu video TikTok  | 2 | 5 | 2 | unverified | — |
| #ttswrapped: 43.796 bài, 87 triệu lượt xem — người Việt chia | 2 | 4 | 2 | unverified | — |
| Cụm hashtag anime (#boruto #zoro #zzz #hoyoverse #sololeveli | 2 | 4 | 2 | unverified | — |
| #tamlinh 140,2 triệu view — nội dung tâm linh/chiêm bái lan  | 2 | 4 | 2 | unverified | — |
| #dautruongbaotofreefire 89,8M view, #t1 57,1M — gaming/espor | 2 | 4 | 2 | unverified | — |
| #zerotohero 36,5 triệu view — chiến dịch TikTok lan đồng thờ | 2 | 3 | 2 | unverified | — |
| Cụm #vannghe 70,9M, #vannghe2011 43,9M, #mytam 12,9M — nội d | 2 | 3 | 2 | unverified | — |
| 'adios SHASHA' — video cá nhân 58,7 triệu view, 9,5 triệu li | 1 | 5 | 1 | unverified | — |
| Hậu Hoàng mắc ung thư máu — chủ đề TikTok ngày 30/11 với 674 | 1 | 4 | 2 | corrected | — |
| #gmmtvstarlympics2026: 12.507 bài, 39,7 triệu view — sự kiện | 1 | 3 | 2 | unverified | — |
| #noel 14.000 bài, 34,5 triệu view — nội dung Giáng sinh bắt  | 1 | 3 | 2 | unverified | — |
| Cụm nhạc remix 'Thanh Xuân Không Đợi', 'Cho Anh Quay Về' dẫn | 1 | 3 | 2 | corrected | — |

## Ghi chú

- Tin cũ/phát hiện sai mốc (`corrected`, credibility bị hạ tối đa 2): Hậu Hoàng mắc ung thư máu — chủ đề TikTo, Cụm nhạc remix 'Thanh Xuân Không Đợi', '

## Nguồn không truy cập được (ghi theo thứ tự fallback)

- **Bước 1 — `ddg-search` / `site:tiktok.com`: BỊ CHẶN.** 5 truy vấn theo 5 nhóm (tin tức, viral/AI, công nghệ, đời sống, quốc tế) + 2 truy vấn kiểm soát không có `site:` đều trả thông báo *"No results were found ... This could be due to DuckDuckGo's bot detection"*. → Không lấy được bất kỳ permalink TikTok nào từ DDG. **Không suy ra "không có trend".**
- **Bước 2 — tracker bên thứ 3: THÀNH CÔNG (có giới hạn).** `exa.web_search_exa` lấy được Tokconnect, Social Voice, Sourcevine; truy vấn Endless ban đầu dính **rate limit free MCP của Exa** ("You've hit Exa's free MCP rate limit"), nhưng trang Endless đọc được trực tiếp qua `fetch` (snapshot 2026-12-07T18:47Z). **Tất cả đây là dữ liệu TRACKER BÊN THỨ 3, không phải TikTok chính thức.** Ghi tên tracker trong `trend_evidence` của từng item.
- **Bước 3 — đối chiếu chéo Reddit / Google Trends: KHÔNG HOÀN TẢNH.** 2 truy vấn exa (Endless radar, Reddit/Vietnam trending) bị **Exa free MCP rate limit**; DDG đã bị chặn từ bước 1. → Không có tín hiệu Reddit/Google Trends trong lượt này. **Không có nghĩa là không có trend.**
- **Bước 4 — không áp dụng:** vẫn có 4 tracker công khai truy cập được, nên vẫn tạo 20 ứng viên (chất lượng > số lượng).
- **`socialvoice.buzz/tin-tuc/`**: `fetch` trả **HTTP 404**; chỉ đọc được 2 bài cụ thể (29/11, 30/11) qua URL trực tiếp/exa.
- **TikTok chính thức (Creative Center / dữ liệu nền tảng)**: không truy cập được bằng công cụ được phép trong phiên này (không dùng tinyfish, không dùng playwright). Mọi con số tương tác là **số tracker báo cáo**, chưa đối soát trực tiếp với TikTok; không ước lượng, không gán số từ nơi khác.
- **`rss-vietnam.search_international_news("COVID variant PJ.2.1")`**: feed OK nhưng trả 0 item — chỉ là thiếu kết quả quốc tế, không phải nguồn bị chặn.

## Lưu ý đối chiếu & link

- Các URL `news.google.com/rss/articles/...` trong `official_sources` là **link trung gian Google News**; phải mở bài gốc của publisher trước khi đưa vào kịch bản. Một số bài đã có URL gốc (CNA, Endless, Tokconnect, Sourcevine, Social Voice).
- Tin COVID PJ.2.1: VTV/VOV cùng dẫn nguồn đánh giá của WHO → **chỉ tính MỘT nguồn gốc** (`attributed`), không phải `confirmed`.
- Ghi giữ cả hai diễn giải thời tiết: nắng nóng phá kỷ lục ngày 8/12 và dự báo rét từ 10/12 — chưa tự chọn số liệu.
- 2 item `corrected` (Hậu Hoàng 30/11, remix 29–30/11): tin cũ ~8–9 ngày, `recency_error: true`, credibility bị hạ tối đa 2.

**Dừng đúng chỗ:** chỉ tạo ứng viên chờ biên tập; chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản. Không tự render, không đăng.
