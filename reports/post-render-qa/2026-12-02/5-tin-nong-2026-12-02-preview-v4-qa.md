# MẮT KỂ MEDIA — V4 PREVIEW POST-RENDER QA

**File được yêu cầu kiểm tra:** `output/2026-12-02/5-tin-nong-2026-12-02-preview-v4.mp4`  
**Ngày kiểm tra:** 2026-12-02  
**Safety state được giữ:** **YELLOW**  
**Kết quả:** **FAIL / HOLD**  

> Không render production. Không xóa watermark. Không tự chuyển GREEN. Không đăng YouTube.

---

## 0. Tóm tắt kết luận

**FAIL / HOLD** vì bản V4 được yêu cầu QA không đạt hạng mục cốt lõi: **visual ticker không hiển thị trong video**. Ticker zone quanh 69.5% canvas trống trong các khung hình đã trích xuất. Ngoài ra, content QA không thể đánh dấu `VERIFIED` cho các tin vì không có hồ sơ Investigation Desk độc lập ngày 2026-12-02 và một số nguồn chỉ là scan/tổng hợp ban đầu.

Bản V5 đã được render sau đó để sửa lỗi ticker, nhưng báo cáo này đánh đổi tượng **V4 theo đúng file người dùng yêu cầu**.

---

## A. Visual QA

### A1. Có đủ 5 tin hay không
**Kết quả: PASS (có mặt 5 tin trong scene nội dung)**  
Đã trích và xem các khung đại diện:
- `frame_01.png` tại ~0s: mở đầu / tổng quan.
- `frame_03.png` tại ~10s: tin 1 giao thông.
- `frame_07.png` tại ~35s: tin 2 thời tiết.
- `frame_12.png` tại ~60s: tin 4 tài chính.
- `frame_19.png` tại ~89.97s: end card.

Các cảnh hiển thị ô số 1, 2, 4, 5 và end card. Các scene 3 và 6 nằm giữa các mốc trích; storyboard/runtime xác nhận có 7 scenes và tổng 90s. Không thấy dấu hiệu thiếu scene trong phần đã trích, nhưng do ticker hỏng nên không thể coi visual QA tổng thể là PASS.

### A2. Marquee ticker chạy liên tục, đúng tốc độ
**Kết quả: FAIL**  
- **Timestamp video:** ~00:00:30 (frame 900), và kiểm tra vùng `crop=1080:100:0:1280`.  
- **Mô tả lỗi:** Vùng ticker trống, chỉ thấy nền tối. Không có thanh `TIN TỨC`, không có dòng chữ chạy, không có 5 tin hiển thị trên ticker.  
- **Bằng chứng:** Ảnh cắt `ticker-zone.png` từ V4 tại frame 900 trống.  
- **Đề xuất sửa:** Dùng bản V5 đã render với ticker items đúng schema (`category`, `sourceName`, `sourceUrl`, `fetchedAt`) và patch `selectTickerForStory` cho phép `context` với `edition: mixed`. File V5: `output/2026-12-02/5-tin-nong-2026-12-02-preview-v5.mp4`.

### A3. Nội dung không bị cắt
**Kết quả: PARTIAL PASS / HOLD**  
- Nội dung headline chính trong các scene 1, 2, 4, 5 nhìn chung đọc được.
- Một số headline dài vẫn nằm trong khung, không bị cắt cứng.
- Footer nguồn đôi khi là dòng dài nhưng vẫn nằm trong vùng an toàn dưới cùng.

### A4. Vị trí ticker 69.5% canvas
**Kết quả: FAIL**  
- **Timestamp:** ~00:00:30.  
- **Mô tả:** Không có ticker để kiểm tra vị trí. Vùng tương đương 69.5% canvas (`y≈1280–1380`) trống.  
- **Đề xuất sửa:** Kiểm tra lại trên V5; V5 đã có ticker visible tại vùng này.

### A5. Subtitle ở 81% canvas
**Kết quả: PASS với điều kiện**  
- Phiên bản này là **visual-only**, không có audio và không có `subtitleSegments`, nên không có karaoke subtitle thực tế.
- Vùng subtitle (81%) trống là đúng với thiết kế visual-only hiện tại.
- Không có subtitle bị lệch hoặc chèn sai số liệu ticker.

### A6. Khoảng cách giữa ticker và subtitle
**Kết quả: FAIL**  
- **Timestamp:** ~00:00:30.  
- **Mô tả:** Vì ticker không hiển thị, không thể đánh giá khoảng cách giữa ticker và subtitle.  
- **Đề xuất sửa:** Dùng V5 để QA lại khoảng cách; V5 có ticker nhưng vẫn visual-only nên subtitle trống.

### A7. Logo, sticker, header
**Kết quả: PASS**
- Logo MẮT KỂ hiển thị cố định góc trên bên phải, không bị che.
- Header `TIN NÓNG` màu đỏ hiển thị cạnh trái.
- Sticker theo từng tin hiển thị:
  - Tin 1: xe 🚗/icon xe.
  - Tin 2: mây/mưa 🌦️.
  - Tin 4: túi tiền 💰.
  - Tin 5: cân công lý ⚖️.
- Các sticker nhỏ, không che headline chính.

### A8. Watermark REVIEW ONLY góc trái
**Kết quả: PASS**
- Watermark `REVIEW ONLY` màu vàng/cam hiển thị góc trái xuyên suốt các khung đã kiểm tra.
- Không che logo góc phải.
- safety vẫn giữ **YELLOW**.

### A9. End card
**Kết quả: PASS với lưu ý nhỏ**
- Ở frame cuối (~89.97s), end card hiển thị `5 TIN NÓNG • 02/12/2026` và `MẮT KỂ MEDIA • TỔNG HỢP 5 TIN`.
- Không còn CTA đăng ký/bình luận theo yêu cầu trước đó.
- **Lưu ý:** tiêu đề end card hơi gần logo góc phải; không che logo nhưng nên kiểm tra trên máy thật nếu muốn tăng khoảng đệm.

---

## B. Content QA

### B1. Hà Nội lộ trình Tết 2027
- **Nội dung trong video:** “Hà Nội đề xuất lộ trình tránh ùn tắc Tết 2027”.
- **Nguồn ghi trong video:** VietNamNet · 02/12/2026.
- **Hồ sơ đối chiếu:** Có trong `data/research/daily-pack.md` và `data/scans/2026-12-02/rss/candidates.json` dưới dạng ứng viên scan.
- **Trạng thái:** **ATTRIBUTED / CHƯA VERIFIED ĐỘC LẬP**.
- **Lý do:** Chỉ có một nguồn ban đầu; không có hồ sơ Investigation Desk ngày 2026-12-02 với ít nhất 2 nguồn độc lập. Không được đánh dấu VERIFIED chỉ vì kịch bản ghi nguồn.

### B2. Thời tiết Hà Nội và TP.HCM
- **Nội dung trong video:** “Hà Nội mưa, TP.HCM nắng 35°C”, ghi “dự báo”.
- **Nguồn:** VietnamNet · dự báo 02/12.
- **Hồ sơ đối chiếu:** Có URL VietnamNet trong scan/report; chưa thấy file fact-check riêng cho ngày 2/12.
- **Trạng thái:** **ATTRIBUTED / CHƯA VERIFIED ĐỘC LẬP**.
- **Lưu ý:** Dự báo thời tiết có thể đổi; video đã dùng chữ “dự báo”, phù hợp.

### B3. TECHFEST 400+ gian hàng
- **Nội dung trong video:** “TECHFEST 400+ gian hàng”, Hà Nội/Hưng Yên.
- **Nguồn:** Znews.vn.
- **Hồ sơ đối chiếu:** Có trong `data/scans/2026-12-02/rss/sources.json` và `scan-report.md`.
- **Trạng thái:** **ATTRIBUTED / CHƯA VERIFIED ĐỘC LẬP**.
- **Lưu ý:** Con số “400+” chỉ có một nguồn scan ban đầu; nên để dạng “hơn 400”/“400+” như hiện tại là thận trọng.

### B4. Tài chính 2026: lãi suất, tỷ giá
- **Nội dung trong video:** “Tài chính 2026: lãi suất, tỷ giá, điểm mấu”.
- **Nguồn ghi trong video:** “Tổng hợp · BigGo/TradingView/Vietnam.vn”.
- **Hồ sơ đối chiếu:** `data/scans/2026-12-02/rss/sources.json` ghi “Bộ lọc từ BigGo, TradingView, Vietnam.vn citations”; không có danh sách URL cụ thể từng bài, không có bảng trích dẫn số liệu lãi suất/tỷ giá.
- **Trạng thái:** **UNVERIFIED / HOLD**.
- **Lỗi cần sửa:**
  - **Timestamp:** ~00:01:00 (scene tin 4).  
  - **Mô tả:** Từ “Tổng hợp” chưa đủ làm nguồn. Không có URL gốc cụ thể, không có thời gian đăng từng nguồn, không có số liệu đối chiếu.  
  - **Đề xuất:** Bỏ mục này khỏi bản tổng hợp nếu không bổ sung hồ sơ nguồn, hoặc thay bằng headline trung tính hơn kèm danh sách nguồn cụ thể trong research desk trước khi render production.

### B5. Vụ án Thaksin tại Thái Lan
- **Nội dung trong video:** “Thái Lan: Tòa giữ phán quyết vụ Thaksin”, nguồn US News · 01/12/2026.
- **Hồ sơ đối chiếu:** Có trong scan ban đầu; chưa có hồ sơ Investigation Desk với 2 nguồn độc lập.
- **Trạng thái:** **ATTRIBUTED / CHƯA VERIFIED ĐỘC LẬP**.
- **Lưu ý:** Đã thêm context “không liên quan Việt Nam” trong storyboard; trên khung scene 5 hiển thị tiêu đề “Chính trị Quốc tế · Thái Lan”, chưa thấy rõ dòng “không liên quan Việt Nam” trên khung đã trích. Nên kiểm tra lại voiceover/subtitle nếu có bản có audio sau này.

### B6. Kết luận content QA
**Không mục nào được phép đánh dấu VERIFIED dựa trên dữ liệu hiện có.**  
Lý do: không có `data/research/2026-12-02/candidates.json` hoặc file fact-check tương ứng chứa 13 trường bắt buộc/status_history/nguồn đối chiếu độc lập.

---

## C. Technical QA

### C1. ffprobe
Kết quả:
- `codec_name`: h264
- `codec_type`: video
- `width`: 1080
- `height`: 1920
- `r_frame_rate`: 30/1
- `duration`: 90.000000
- `pix_fmt`: yuvj420p
- `format size`: 3123819 bytes (~3.0 MB)
- **Audio stream:** không có.

### C2. Decode
- Chạy `ffmpeg -v error -i ... -f null -` không trả lỗi decode.
- **Kết quả: PASS**

### C3. Audio chủ đích
- Không có audio stream. Phù hợp với phiên bản **visual-only preview**.
- **Kết quả: PASS**

### C4. Ticker giật/nhấp nháy
**Kết quả: FAIL/N/A cho V4**  
- Ticker không hiển thị nên không thể đánh giá marquee. V4 thất bại ở hạng mục hiển thị.

### C5. Vùng an toàn điện thoại
- Header, logo, watermark nằm trong vùng an toàn.
- Footer nguồn nằm dưới cùng, có hai dòng; trên điện thoại vẫn đọc được nhưng sát đáy.
- Vì ticker không hiển thị, chưa thể đánh giá vùng an toàn của ticker trên V4.

---

## D. Safety and approval

- Safety Checker: giữ **YELLOW**.
- Watermark `REVIEW ONLY`: giữ nguyên, không xóa.
- Không render production.
- Không đăng YouTube.
- Không tự chuyển sang GREEN.
- Chờ biên tập viên phê duyệt.

---

## E. Danh sách lỗi và đề xuất sửa

| # | Timestamp | Hạng mục | Mô tả lỗi | Đề xuất sửa |
|---|-----------|-----------|-----------|-------------|
| 1 | ~00:00:30 (frame 900), và toàn video | Visual Ticker | Ticker zone trống; marquee không hiển thị. Dù runtime V4 có `tickerItems`, schema thiếu các trường bắt buộc và story filter không cho `context` với `mixed`. | Dùng V5 đã sửa schema + patch filter, hoặc regenerate snapshot với đúng `TickerItem` contract. |
| 2 | ~00:00:30 | 69.5% canvas | Không có ticker để kiểm tra vị trí 69.5%. | QA lại trên V5. |
| 3 | ~00:00:30 | Khoảng cách ticker/subtitle | Không đánh giá được do ticker vắng. | QA lại trên V5. |
| 4 | ~00:01:00 | Content TIN 4 | Nguồn ghi “Tổng hợp” không đủ bằng chứng; thiếu URL gốc cụ thể và số liệu đối chiếu. | Bổ sung research desk hoặc bỏ tin 4 khỏi production. |
| 5 | Toàn video | Content verification | Không có hồ sơ Investigation Desk 2026-12-02; các tin chỉ là scan/attribute. | Chạy `/research-candidates` + `/verify-candidate` trước khi render production. |
| 6 | ~00:01:29 | End card | Tiêu đề end card hơi gần logo; không che nhưng nên tăng khoảng đệm nếu duyệt production. | Giảm font hoặc dịch title xuống trái. |

---

## F. Kết quả cuối

**Kết quả: FAIL / HOLD**

- Technical decode: PASS.
- Logo/watermark/header/sticker/end card: PASS với lưu ý nhỏ.
- Ticker: **FAIL**.
- Content verification: **HOLD** do thiếu hồ sơ kiểm chứng độc lập.
- Safety: **YELLOW giữ nguyên**.

**Không PASS.** Chỉ có thể chuyển sang PASS sau khi:
1. QA lại bản có ticker hiển thị (V5 hoặc bản sửa tương đương);
2. bổ sung hồ sơ Investigation Desk cho 5 tin;
3. xử lý riêng TIN 4;
4. biên tập viên phê duyệt.

---

**Báo cáo lưu tại:** `reports/post-render-qa/2026-12-02/5-tin-nong-2026-12-02-preview-v4-qa.md`
