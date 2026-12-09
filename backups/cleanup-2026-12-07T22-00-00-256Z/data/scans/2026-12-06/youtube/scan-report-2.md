# /scan-news youtube — News Radar | 2026-12-06

- Chế độ: `youtube` · item thô: 9 · ứng viên: 9
- Script `social_scan.py` tự gom trùng/chấm điểm; **chỉ phát hiện**, chưa kiểm chứng cuối, chưa viết kịch bản, chưa đăng.
- Số tương tác: `null` nếu không có số thật; nếu có thì ghi rõ nguồn trong `trend_evidence`.

| Event | P | Viral | Cred | Status | Trùng research |
|---|---|---|---|---|---|
| Pháp trả lại hài cốt 6 người bản địa sau 134 năm, kết thúc c | 5 | — | 5 | confirmed | — |
| Bali ngập rác nhựa: cộng đồng tự phân loại trong khi chính q | 3 | — | 3 | attributed | — |
| Phóng sự BBC: phóng viên giao cả cuộc sống cho AI agent một  | 2 | — | 3 | unverified | — |
| Cựu đặc sứ Mỹ tại Yemen: Washington nên đóng vai trò mạnh mẽ | 2 | — | 3 | attributed | — |
| [LOẠI safety] Cụm tin hành quyết Fort Hood — thêm 3 video Re | 1 | — | 4 | attributed | — |
| [LOẠI news radar] Manchester United rối loạn và phản ứng cổ  | 1 | — | 3 | unverified | — |
| [LOẠI safety] Người Úc tưởng niệm nạn nhân vụ xả súng Bondi  | 1 | — | 3 | unverified | — |
| [LOẠI safety] Các cụm xung đột Taiz (Yemen) và Baidoa (Somal | 1 | — | 3 | unverified | — |
| [LOẠI] Mugabe's Secret Genocide — phim tài liệu tội phạm, kh | 1 | — | 2 | unverified | — |

## Ghi chú

- Không phát hiện trùng research nào; không có item `corrected`.
- Đây là **lượt quét lại (rerun)**. Script ghi file mới `*-2.json` / `scan-report-2.md`; bản scan lúc 21:09 (`candidates.json`, `sources.json`, `scan-report.md`) **giữ nguyên, không ghi đè**.
- Trùng giữa hai lượt quét (cùng `event_id`, đã gom trong từng file):
  - `SN20261206-YT-human-zoo-returns` — đã có trong scan 1 với đủ 3 nguồn độc lập (DW + Guardian + AP). Lượt 2 chỉ thấy lại video DW; **không làm mới hồ sơ**, dùng `sources.json` (scan 1).
  - `SN20261206-YT-fort-hood-execution-cluster` — lượt 2 thêm 4 video (Reuters 14:59/14:37/13:51Z, DW 14:39Z) nhưng vẫn là **một sự kiện**, giữ quyết định `[LOẠI safety]`.
  - Các tin nợ Pháp, kính AI, Lahore, Ukraine, ung thư ruột không xuất hiện thêm phiên bản mới trong lượt 2; giữ nguyên đánh giá scan 1.
- Ứng viên mới duy nhất có giá trị giải thích là **Bali rác nhựa**, nhưng chỉ có DW + bài DW (cùng cơ quan) cho mốc 06/12; The Straits Times và Inside Climate News là **bối cảnh cũ (tháng 4 / tháng 7)**. Theo nguyên tắc "cùng một hãng chỉ tính một nguồn gốc", giữ `attributed` và **không nâng thành confirmed**.
- AI agent (BBC) và Yemen (Al Jazeera) dù có 2–4 URL nhưng đều trỏ về **một nguồn gốc** (cùng tác giả/podcast hoặc Axios tổng hợp từ AJ). Không đếm nhầm thành 2 nguồn độc lập.
- Tổng hợp hai lượt: **4 tin đạt chuẩn** (đều từ scan 1), lượt 2 **không bổ sung tin đạt chuẩn nào** → đúng policy "Nếu chỉ có 4 tin đạt chuẩn, báo cáo 4 tin. Không ép đủ 5."

## Nguồn không truy cập được / đã loại trong lượt quét này

- Subagent `/scan-news youtube` tiếp tục báo **"Model unavailable: local/python"** (lần 2). Không retry vô hạn; quét bằng local/manual mode: RSS + exa + script local.
- `youtube.*` API vẫn **disabled** (`reports/operations/mcp-health.md`) → không có `get_video_info`, `engagement_metrics` để `null`, không ước lượng lượt xem.
- `playwright` vừa bị **gỡ khỏi catalog** trong phiên này → không dùng; không ảnh hưởng quy trình vì RSS đủ để phát hiện.
- `ddg-search` đã bot-blocked ở lượt 1; lượt 2 không gọi lại, dùng channel ID đã xác minh qua exa ở lượt 1.
- Bốn kênh RSS (DW News, BBC News, Al Jazeera English, Reuters) trả đúng tên, dữ liệu mới đến 15:19Z. VTV Go và các ID sai ở lượt 1 không dùng lại.
- Loại theo skill `social-listening` / safety: Manchester United (thể thao), Bondi, Taiz/Baidoa, Fort Hood, Mugabe documentary, cộng thêm các item chiến tranh/tử hình khác. Không suy ra "không có tin" từ việc loại này.

**Dừng đúng chỗ:** chờ `/research-candidates` + `/verify-candidate` trước khi đưa vào kịch bản. Không tự viết kịch bản, không render, không đăng.
