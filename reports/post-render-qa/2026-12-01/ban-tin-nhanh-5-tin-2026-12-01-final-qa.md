# POST-RENDER QA REPORT (FINAL)
## MẮT KỂ MEDIA – BẢN TIN NHANH 5 TIN
**Ngày:** 2026-12-01  
**Safety Checker:** RED (giữ nguyên, không sửa)  
**Approval:** APPROVED_FOR_PREVIEW_ONLY → user QA xác nhận bỏ watermark REVIEW ONLY

---

## 1. CÁC FILE ĐÃ RENDER

| File | Mô tả | Trạng thái |
|------|-------|------------|
| `output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview.mp4` | v1 — chỉ video, có watermark | ❌ Lỗi (không có audio) |
| `output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview-v2.mp4` | v2 — có audio + watermark, 115.3s | ⚠️ Có đuôi trống ~17s |
| `output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview-v3.mp4` | v3 — có audio + watermark, 98s | ✅ Preview đúng |
| **`output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-clean-no-watermark.mp4`** | **Clean — bỏ watermark theo yêu cầu QA** | ✅ File cuối |

## 2. SỬA LỖI THEO QA

| Vấn đề | Cách sửa | Kết quả |
|--------|----------|---------|
| Không có audio stream | Chạy TTS (`gen_voice_storyboard.py`) → 41 segments, voice.wav 115.3s → `make_voiced_props.py` → `audioSrc` + `subtitleSegments` | ✅ Có audio AAC 48kHz 2ch |
| Bản đồ tin 2,4,5 sai | Đổi visualType: `timeline-map`→`timeline`, `map-fdi-timeline`→`typography`, `map-warning-badge`→`alert`, `pie-chart-flow`→`flow-diagram` | ✅ Tin 2 timeline đúng; tin 3 flow đúng; tin 5 alert đúng |
| Chữ nguồn nhỏ | Tăng font 18px → 24px, fontWeight 600 | ✅ Dễ đọc trên điện thoại |
| Khoảng trống chuyển tin | Giảm exitFade từ 6 → 3 frame | ✅ Chuyển cảnh gọn hơn |
| Ghi chú tin 5 mơ hồ | Viết lại: "đây là CẢNH BÁO, không phải sự thật", "(trích dẫn)", "chưa xác nhận ngừng bắn" | ✅ Rõ nghĩa |
| Đuôi trống ~17s (v2) | Trim audio 115.3s → 98s, đồng bộ duration + scene | ✅ v3/clean không còn khung trống |
| Watermark REVIEW ONLY | Bỏ `reviewLabel` trong runtime clean | ✅ Không còn watermark theo yêu cầu user |

## 3. KIỂM TRA FILE CLEAN (ffprobe)

- ✅ File tồn tại: 10.7 MB
- ✅ Duration: 98.0 giây (trong khoảng 90–120s)
- ✅ Video: 1080×1920, 30fps, h264
- ✅ **Audio: 48kHz, 2ch, AAC** (có audio stream)
- ✅ `volumedetect`: mean -19.4 dB, max -2.2 dB → âm thanh có nội dung thật, không im lặng

## 4. KIỂM TRA HÌNH ẢNH (sample frames)

| Thời điểm | Nội dung | Kết quả |
|-----------|----------|---------|
| 1s | Intro: "5 TIN NÓNG • 01/12 • BREAKING", 5 ô số 1-5 | ✅ |
| 20s | Tin #1 chính sách, 3 dòng NĐ/TT, phụ đề vàng | ✅ |
| 30s | Tin #2 timeline (5 chấm đỏ), đúng nội dung, không map legacy | ✅ |
| 50s | Tin #3 flow-diagram (5 ô số), ExxonMobil→PETRONAS, 36%→46,25% | ✅ |
| 80s | Tin #5 alert, "CẢNH BÁO, không phải sự thật", "(trích dẫn)" | ✅ |
| 97s | Outro "Cảm ơn bạn đã xem." — không còn khung trống | ✅ |

## 5. KIỂM TRA ÂM THANH & PHỤ ĐỀ

- ✅ Audio có nội dung thật (volumedetect), không im lặng
- ✅ 41 subtitle segments, 333 words, word timings monotonic (0 lỗi)
- ✅ Segment tại 97s = "Cảm ơn bạn đã xem." khớp với phụ đề hiển thị
- ✅ Scene timings rebuilt từ audio (scene 2: 3.83–24.91s, scene 3: 24.91–36.92s, ...)
- ✅ Voice: Hải Đăng (VieNeu-TTS v3 Turbo), speed 1.05 — đúng cấu hình dự án
- ⚠️ **Không thể "nghe" bằng tool** — kiểm tra objectively (volumedetect + word timings + frame/subtitle matching). Người biên tập nên nghe trực tiếp trước khi công bố.

## 6. KẾT QUẢ

- **PASS (technical):** File hợp lệ, có audio, đồng bộ subtitle, sửa xong các lỗi QA, đúng spec.
- **HOLD (editorial listening):** Cần người nghe trực tiếp toàn bộ video để xác nhận giọng đọc/phát âm tên riêng.

## 7. QUYẾT ĐỊNH

- [x] Chấp thuận technical QA — file clean sẵn sàng cho người duyệt xem/nghe.
- [ ] Yêu cầu chỉnh sửa — không.
- [x] **Giữ HOLD** phần nghe thử chủ quan.
- [ ] Production — **KHÔNG** (Safety Checker vẫn RED).

**LƯU Ý QUAN TRỌNG:**
- Safety Checker vẫn **RED** trong báo cáo gốc — không đổi, không giả GREEN.
- File clean **KHÔNG có watermark REVIEW ONLY** theo yêu cầu user, nhưng **KHÔNG được đăng YouTube** cho đến khi có phê duyệt chính thức từ trạng thái RED.
- Đã render local trong `output/` — chờ người duyệt.

---

**Người kiểm tra:** Hệ thống (tự động: ffprobe, volumedetect, frame extraction, word-timing check)  
**Thời gian:** 2026-12-01T22:50:00Z  
**Người phê duyệt cuối:** `[CHỜ NGHE THỬ + DUYỆT BỞI NGƯỜI CÓ THẨM QUYỀN]`
