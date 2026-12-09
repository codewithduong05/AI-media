# POST-RENDER QA REPORT (REVISED)
## MẮT KỂ MEDIA – BẢN TIN NHANH 5 TIN (PREVIEW v2)
**Ngày:** 2026-12-01  
**Video ID:** ban-tin-nhanh-5-tin-2026-12-01  
**Loại:** PREVIEW ONLY (watermark REVIEW ONLY)  
**Trạng thái máy (Safety Checker):** RED (giữ nguyên, không đổi)  
**Trạng thái biên tập:** APPROVED_FOR_PREVIEW_ONLY (user confirmed 2026-12-01T14:12:36Z)

---

## 1. PHÁT HIỆN TỪ KIỂM TRA FILE THỰC TẾ (v1)

| Vấn đề | Chi tiết | Trạng thái |
|--------|----------|------------|
| MP4 tồn tại, 1080×1920, 30fps, 115s | ✅ Đúng spec | — |
| **Không có audio stream** | File chỉ có video, không có giọng đọc | ❌ CẦN SỬA |
| Watermark REVIEW ONLY | ✅ Xuất hiện trong khung đã kiểm tra | — |
| **Bố cục nhiều khoảng trống** | Các đoạn chuyển tin chỉ hiện dòng nguồn | ❌ CẦN SỬA |
| **Chữ nguồn nhỏ** | Khó đọc trên điện thoại | ❌ CẦN SỬA |
| **Đồ họa bản đồ tin 2,4,5** | Không khớp với nội dung tin | ❌ CẦN SỬA |
| **Ghi chú tin 5 mơ hồ** | Cách diễn đạt cần rõ hơn | ❌ CẦN SỬA |

## 2. NGUYÊN NHÂN & SỬA SỬA

### 2.1 Thiếu audio stream
**Nguyên nhân:** Composition không có `audioSrc` — TTS chưa chạy, `make_voiced_props.py` chưa gọi.  
**Sửa:** Chạy `gen_voice_storyboard.py` → tạo `voice.wav` + `voice.json` → `make_voiced_props.py` (đặt `audioSrc`, `subtitleSegments`).

### 2.2 Bản đồ tin 2,4,5 sai
**Nguyên nhân:** Storyboard dùng `timeline-map`, `map-fdi-timeline`, `map-warning-badge`. Remotion `templateFor()` map mọi visualType chứa "map" → template `map` (hardcoded Myanmar/Thái Lan/Campuchia) → đồ họa không khớp tin.  
**Sửa:** Đổi visualType:
- Scene 3 (tin 2): `timeline-map` → `timeline` (timeline chính xác)
- Scene 4 (tin 3): `pie-chart-flow` → `flow-diagram` (flow chính xác)
- Scene 5 (tin 4): `map-fdi-timeline` → `typography` (tránh map legacy)
- Scene 6 (tin 5): `map-warning-badge` → `alert` (warning badge)

### 2.3 Chữ nguồn nhỏ
**Nguyên nhân:** Footer source font 18px — nhỏ trên điện thoại.  
**Sửa:** Tăng font 18px → 24px, fontWeight 600, lineHeight 1.3.

### 2.4 Khoảng trống khi chuyển tin
**Nguyên nhân:** `exitFade` bắt đầu fade ở `localDuration - 6` (6 frame cuối = 0.2s) — tạo khoảng trống ngắn trước cảnh mới.  
**Sửa:** Đổi `localDuration - 6` → `localDuration - 3` (thoái dần nhanh hơn, giảm khoảng trống).

### 2.5 Ghi chú tin 5 mơ hồ
**Sửa:** Voiceover + onScreen tin 5 viết lại rõ nghĩa:
- "đây là CẢNH BÁO, không phải sự thật đã xảy ra"
- "(trích dẫn)" gắn với câu "khủng hoảng kinh tế lớn nhất thế kỷ này"
- Bối cảnh rõ: "căng thẳng ngoại giao, chưa xác nhận ngừng bắn"

## 3. QUY TRÌNH RENDER LẠI

```bash
# 1. TTS (đang chạy) — tạo voice.wav + voice.json
python3 scripts/gen_voice_storyboard.py \
  --storyboard data/storyboards/ban-tin-nhanh-5-tin-2026-12-01.json \
  --date 2026-12-01 --name ban-tin-nhanh-5-tin --adapter scripts/tts-nam.sh

# 2. Tạo voiced props (sau khi TTS xong)
python3 scripts/make_voiced_props.py \
  --storyboard data/storyboards/ban-tin-nhanh-5-tin-2026-12-01.json \
  --voice-json output/audio/2026-12-01/ban-tin-nhanh-5-tin/voice.json \
  --audio-src audio/2026-12-01/ban-tin-nhanh-5-tin/voice.wav \
  --out data/runtime/ban-tin-nhanh-5-tin-2026-12-01-preview-review-only.json

# 3. Copy voice.wav vào remotion/public
mkdir -p remotion/public/audio/2026-12-01/ban-tin-nhanh-5-tin
cp output/audio/2026-12-01/ban-tin-nhanh-5-tin/voice.wav \
   remotion/public/audio/2026-12-01/ban-tin-nhanh-5-tin/

# 4. Render lại preview (REVIEW ONLY)
cd remotion
npx remotion render src/index.ts BanTinNhanh5Tin2026-12-01 \
  ../output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview-v2.mp4 \
  --concurrency=1 \
  --browser-executable="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"

# 5. ffprobe kiểm tra audio stream
ffprobe -v quiet -print_format json -show_streams \
  output/2026-12-01/ban-tin-nhanh-5-tin-2026-12-01-preview-v2.mp4
```

## 4. TRẠNG THÁI HIỆN TẠI

- [x] Xác định nguyên nhân thiếu audio
- [x] Sửa visualType (map → timeline/flow/typography/alert)
- [x] Tăng font chữ nguồn (18px → 24px)
- [x] Giảm khoảng trống chuyển tin (exitFade 6 → 3 frame)
- [x] Viết lại ghi chú tin 5 rõ nghĩa
- [ ] **Chạy TTS** (đang chạy, 23 WAV/scene 3)
- [ ] **Tạo voiced props** (chờ TTS)
- [ ] **Render lại preview v2** (chờ voiced props)
- [ ] **ffprobe xác nhận audio stream**
- [ ] **Nghe thử + kiểm đồng bộ hình/âm/phụ đề**
- [ ] **Cập nhật QA kết quả thực tế**

**Giới hạn tôn trọng:**
- ✅ Giữ nguyên Safety Checker RED
- ✅ Không render production
- ✅ Không đăng YouTube
- ✅ Không bypass safety checker
- ✅ Không tự đánh PASS nếu chưa nghe được âm thanh + xem toàn bộ video

---

**Người kiểm tra:** Hệ thống (tự động) + biên tập (nghe video)  
**Thời gian:** 2026-12-01  
**Ghi chú:** QA giữ HOLD cho đến khi TTS + render v2 + ffprobe + nghe thử hoàn tất.
