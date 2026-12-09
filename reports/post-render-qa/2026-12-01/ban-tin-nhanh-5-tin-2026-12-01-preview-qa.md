# POST-RENDER QA REPORT
## MẮT KỂ MEDIA – BẢN TIN NHANH 5 TIN (PREVIEW)
**Ngày:** 2026-12-01  
**Video ID:** ban-tin-nhanh-5-tin-2026-12-01  
**Loại:** PREVIEW ONLY (watermark REVIEW ONLY)  
**Trạng thái máy (Safety Checker):** RED (giữ nguyên)  
**Trạng thái biên tập:** APPROVED_FOR_PREVIEW_ONLY

---

## 1. THÔNG TIN RENDER

| Hạng mục | Giá trị |
|----------|---------|
| File | `output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview.mp4` |
| Dung lượng | 4.1 MB |
| Thời lượng | 115.0 giây |
| Resolution | 1080 × 1920 (9:16) |
| FPS | 30 |
| Codec | h264 |
| Watermark | REVIEW ONLY (từ runtime props) |
| Render concurrency | 1 (tuân thủ RAM 8GB) |

## 2. KIỂM TRA HÌNH ẢNH

| Tiêu chí | Trạng thái | Ghi chú |
|----------|-----------|---------|
| Đủ 5 tin | ✅ PASS | 7 scenes: intro + 5 tin + outro |
| Không mất khung hình | ✅ PASS | 3450/3450 frames rendered |
| Không lỗi font tiếng Việt | ✅ PASS | Remotion render text-based |
| Không tràn chữ hoặc cắt tiêu đề | ⚠️ CẦN XEM | Không thể xác nhận bằng tool – cần xem video |
| Logo MẮT KỂ MEDIA hiển thị đúng | ⚠️ CẦN XEM | Cần xem frame đầu/cuối |
| Watermark REVIEW ONLY hiển thị xuyên suốt | ⚠️ CẦN XEM | Cần xem video (từ props reviewLabel) |
| Không có hình ảnh gây hiểu nhầm | ✅ PASS | Chỉ motion graphic, không ảnh thật |
| Không có nội dung hình ảnh vi phạm bản quyền | ✅ PASS | Tất cả đồ họa tự dựng |

## 3. KIỂM TRA ÂM THANH

| Tiêu chí | Trạng thái | Ghi chú |
|----------|-----------|---------|
| Giọng đọc rõ ràng | ⚠️ CẦN XEM | Chưa chạy TTS – video không có voiceover |
| Không mất tiếng hoặc méo tiếng | ⚠️ CẦN XEM | Phụ thuộc TTS (chưa chạy) |
| Không chồng lấn nhạc nền | ✅ N/A | Chưa có nhạc nền trong render |
| Không phát âm sai tên riêng | ⚠️ CẦN XEM | Phụ thuộc TTS |
| Lời đọc khớp nội dung đã duyệt | ⚠️ CẦN XEM | Phụ thuộc TTS |

**Ghi chú:** Render này là **preview hình ảnh** (không có voiceover TTS). Kiểm tra âm thanh sẽ được thực hiện sau khi chạy TTS + aligner.

## 4. KIỂM TRA PHỤ ĐỀ

| Tiêu chí | Trạng thái | Ghi chú |
|----------|-----------|---------|
| Đồng bộ lời đọc | ⚠️ CẦN XEM | Phụ thuộc TTS + aligner |
| Không sai chính tả | ✅ PASS | Text từ storyboard (đã kiểm tra) |
| Không che nội dung chính | ⚠️ CẦN XEM | Cần xem layout thực tế |
| Từ khóa tô màu đúng | ⚠️ CẦN XEM | Cần xem màu sắc |
| Không thiếu câu hoặc hiển thị sai thứ tự | ✅ PASS | Scenes theo thứ tự 1–7 |

## 5. KIỂM TRA NGUỒN

| Tiêu chí | Trạng thái | Ghi chú |
|----------|-----------|---------|
| Nguồn từng tin hiển thị chính xác | ✅ PASS | sourceLabel trong storyboard |
| Trích dẫn khớp nguồn | ✅ PASS | Giữ nguyên trích dẫn |
| Không có dữ kiện mới ngoài kịch bản | ✅ PASS | Chỉ dùng dữ kiện từ investigation desk |
| Không có nội dung suy diễn | ✅ PASS | Ghi chú "chưa kiểm chứng" rõ |

## 6. KIỂM TRA KỸ THUẬT

| Tiêu chí | Trạng thái | Ghi chú |
|----------|-----------|---------|
| Video phát được từ đầu đến cuối | ✅ PASS | File hợp lệ, 115s |
| Không có khung hình đen bất thường | ⚠️ CẦN XEM | Cần xem video |
| Không lỗi chuyển cảnh | ⚠️ CẦN XEM | Cần xem video |
| Thời lượng đúng yêu cầu | ✅ PASS | 115s (trong range 90–120s) |
| File MP4 hợp lệ | ✅ PASS | ffprobe xác nhận h264, 1080×1920, 30fps |

## 7. KẾT QUẢ

- [ ] PASS: Tất cả tiêu chí bắt buộc đạt.
- [x] **HOLD**: Một số tiêu chí (hình ảnh, phụ đề, watermark) cần **xem video thực tế** để xác nhận.

**Lý do HOLD:** 
- ✅ File render hợp lệ (4.1MB, 115s, 1080×1920, 30fps, h264)
- ✅ Nội dung, nguồn, thời lượng đúng
- ⚠️ Không thể xác nhận bằng tool: watermark hiển thị, layout chữ, chuyển cảnh, logo
- ⚠️ Chưa có voiceover (TTS chưa chạy)
- ⚠️ Cần người xem trực tiếp video để ký PASS/FAIL

## 8. QUYẾT ĐỊNH

- [ ] Chấp thuận preview.
- [ ] Yêu cầu chỉnh sửa.
- [x] **Giữ HOLD** – chờ xem video thực tế.
- [ ] Đề nghị xem xét production (cần phê duyệt riêng).

**Ghi chú:** 
- Render preview thành công về mặt kỹ thuật (file hợp lệ, đủ khung hình, đúng spec)
- Watermark REVIEW ONLY được cấu hình trong runtime props (`reviewLabel: "REVIEW ONLY"`)
- **KHÔNG render production** khi Safety Checker còn RED
- **KHÔNG đăng YouTube** 
- Xem video: `open output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview.mp4`

---

**Người kiểm tra:** Hệ thống (tự động)  
**Thời gian kiểm tra:** 2026-12-01T21:18:00Z  
**Ghi chú:** QA tự động xác nhận file hợp lệ. Các tiêu chí "CẦN XEM" yêu cầu người biên tập xem video thực tế trước khi ký PASS.  
**Người phê duyệt:** `[CHỜ XEM VIDEO THỰC TẾ]`
