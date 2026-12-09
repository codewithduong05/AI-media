# /render-video — 5 tin nóng Việt Nam 07/12 (VN5) — RENDER CHỜ RAM

**Trạng thái:** Toàn bộ pipeline nội dung + audio HOÀN CHỈNH. Chỉ render mp4 bị chặn RAM (8GB).

**Đã hoàn thành:**
- Approve VN5-01..05 (publication_status = approved).
- B1 (sự kiện): "thành phố dự kiến công nhận" → "Chính phủ dự kiến công nhận" (script + storyboard + payload + **audio đã tải lại TTS**, segment 18.22–22.97 đọc "Chính phủ").
- B2 (palette Dark Newsroom): `remotion/src/StoryboardVideo.tsx` thêm opt-in `palette` override (runtime có palette → dùng #0E1013/#F3F4F6/#EF4444/#9CA3AF thay theme breaking legacy). Bản tin 5-tin khác không có `palette` → giữ nguyên.
- B3 (audio + subtitle + watermark): `data/runtime/ban-tin-5-tin-vn-2026-12-07-voiced.json` có `audioSrc` (voice.wav Hải Đăng), `subtitleSegments` (46, word-timed faster-whisper), `reviewLabel: "REVIEW ONLY"`, `highlightColor: #F59E0B`.
- Composition: `remotion/src/Root.tsx` — `BanTin5TinVN2026-12-07Voiced` (1080×1920, 30fps).
- Audio: `remotion/public/audio/2026-12-07/ban-tin-5-tin-vn-2026-12-07-voiced.wav` (copy từ output/audio).

**Lệnh render (sau `sudo purge`, RAM 8GB, concurrency 1):**
```
sudo purge   # thải memory compressor (~6GB), cần mật khẩu

# Render preview VOICED (REVIEW ONLY + audio + word-timed subtitles + Dark Newsroom palette):
cd remotion
npx remotion render src/index.ts BanTin5TinVN2026-12-07Voiced \
  ../output/ban-tin-5-tin-vn-2026-12-07-voiced-review-only.mp4 \
  --props=../data/runtime/ban-tin-5-tin-vn-2026-12-07-voiced.json \
  --concurrency=1 --codec=h264

# Kiểm tra nhanh 1 frame trước (nặng RAM hơn mp4 cả đoạn):
npx remotion still src/index.ts BanTin5TinVN2026-12-07Voiced \
  ../output/vn5-voiced-frame-150.png --frame=150 \
  --props=../data/runtime/ban-tin-5-tin-vn-2026-12-07-voiced.json
```

**Render PRODUCTION (không watermark, nếu muốn bỏ REVIEW ONLY):**
5 tin đã APPROVED (4 confirmed + 1 attributed). Bản tin 5-tin trước đó (04/12, 07/12 quốc tế) khi editor chấp nhận YELLOW đã xoá `reviewLabel` để render production. Muốn làm tương tự:
```
# Tạo runtime production (bản copy voiced nhưng bỏ reviewLabel):
python3 -c "
import json
f='data/runtime/ban-tin-5-tin-vn-2026-12-07-voiced.json'
d=json.load(open(f)); d.pop('reviewLabel', None); json.dump(d, open('data/runtime/ban-tin-5-tin-vn-2026-12-07-production.json','w'), ensure_ascii=False, indent=2)
print('production runtime (no watermark) created')
"
# + thêm composition BanTin5TinVN2026-12-07Production vào Root.tsx (đường dẫn runtime production)
npx remotion render src/index.ts BanTin5TinVN2026-12-07Production \
  ../output/ban-tin-5-tin-vn-2026-12-07-production.mp4 \
  --props=../data/runtime/ban-tin-5-tin-vn-2026-12-07-production.json --concurrency=1 --codec=h264
```
**Lưu ý:** 1/5 tin (lao động Séc) là cáo buộc — production không watermark cần biên tập xác nhận rõ. Không tự đăng YouTube.

**Kiểm tra frame đầu (bắt buộc trước render production):**
- Watermark `REVIEW ONLY` góc trái (preview) / không có (production).
- Logo MẮT KỂ góc phải (file gốc).
- Nền `#0E1013` (không phải `#101114` của theme breaking).
- Intro 5 ô nhãn VN (Long Thành/VN–Séc/Giải ngân/Lao động Séc/TP.HCM), không phải GIÁ XĂNG/GIÁ DẦU.
- End-card "5 TIN NÓNG • VIỆT NAM 07/12/2026" + badge "4 ĐÃ KIỂM CHỨNG · 1 CÁO BUỘC".
