# Production Summary — Bản tin 5 tin · 2026-12-07

**Pipeline:** `/scan-news youtube` → `/daily-pack` → `/verify-news` → `/write-news` → `/youtube-safe-check` → `/make-storyboard` → `/review-video` → `/render-video`
**Chế độ:** local/manual (router model local/python không khả dụng; xem `reports/operations/model-router-fix-2026-12-06.md`)

## 5 tin trong video
| # | Tin | Trạng thái | Nguồn gốc |
|---|---|---|---|
| 1 | Hài cốt 6 người bản địa trả về French Guiana (134 năm) | confirmed | Guardian + AP (khớp) |
| 2 | OECD: Pháp thiếu mục tiêu ngân sách (thâm hụt 5,6% GDP, tăng 0,2%) | confirmed | Bloomberg/OECD + FT + DW |
| 3 | Kính AI: Anh cấm tại Nghị viện, EU cảnh báo (cụm diễn biến) | attributed | Guardian + Biometric Update + DW |
| 4 | Lahore thử xe điện không ray (giá "dưới 1 tỷ rupee" theo quan chức) | attributed | DW + Dawn + The News |
| 5 | Bali ngập rác nhựa (cộng đồng tự phân loại) | unverified (chưa kiểm chứng đầy đủ) | DW (1 nguồn gốc mốc 06/12) + bối cảnh |

## An toàn (youtube-editorial-safety)
- Video tổng hợp: **YELLOW** (3/5 tin chưa kiểm chứng + "vườn thú người") → **render PREVIEW REVIEW ONLY**, không production.
- Watermark `REVIEW ONLY` góc trái trên (không che logo).
- Ticker bối cảnh: TẮT (không có snapshot verified 07/12).
- Không ảnh hiện trường; toàn bộ motion graphic trên #0E1013. Logo gốc góc phải trên.

## File
- Kịch bản: `data/scripts/ban-tin-5-tin-2026-12-07.md`
- Storyboard: `data/storyboards/ban-tin-5-tin-2026-12-07.json`
- Runtime props: `data/runtime/ban-tin-5-tin-2026-12-07-preview-review-only.json`
- Safety report: `reports/youtube-safety/2026-12-07/ban-tin-5-tin-2026-12-07.md`
- QA: `reports/youtube-safety/2026-12-07/qa-review-ban-tin-5-tin-07-12.md`
- Composition: `BanTin5Tin2026-12-07Preview` (đã register trong `remotion/src/Root.tsx`)

## Render (trạng thái)
- Lệnh: `npx remotion render src/index.ts BanTin5Tin2026-12-07Preview ../output/2026-12-07/ban-tin-5-tin-2026-12-07-preview-review-only.mp4 --concurrency=1` (Brave)
- **Kết quả render: THẲNG** — 3360/3360 frame, encode xong.
- File: `output/2026-12-07/ban-tin-5-tin-2026-12-07-preview-review-only.mp4` (3.2 MB, 112.0s, 1080×1920, 30fps).
- **Sửa lỗi render:** lần đầu crash frame 180 (`pts.map is not a function`) do visualType/onScreen không khớp template Remotion. Đã sửa visualType (countdown/typography/end-card) + `onScreen` thành mảng; render lại thành công.
- **Bản 2 — VOICED, KHÔNG REVIEW ONLY** (đúng yêu cầu "bỏ REVIEW ONLY + thêm audio"): `output/2026-12-07/ban-tin-5-tin-2026-12-07-voiced.mp4` (11.2 MB, 112.3s, video h264 + audio AAC, 45 subtitle align word-timing thật). Giọng "Hải Đăng" (VieNeu-TTS, speed 1.05). **Không watermark.**
- **TTS:** đã chạy `gen_voice_storyboard.py` (giọng Hải Đăng + faster-whisper align) → `make_voiced_props.py` → composition `BanTin5Tin2026-12-07Voiced`.
- **Lưu ý an toàn (ghi rõ):** video vốn YELLOW (3/5 tin chưa kiểm chứng đầy đủ + "vườn thú người"). Việc **bỏ REVIEW ONLY là quyết định biên tập của người dùng**; bản "voiced" không còn watermark. **Không tự đăng YouTube.** Trước khi đăng nên kiểm chứng tin #3–#5 hoặc chấp nhận rủi ro nội dung.

## Chờ duyệt người
- [ ] Duyệt biên tập bản tin 5 tin (YELLOW).
- [ ] Kiểm chứng tin #3–#5 (hiện chưa có 2+ nguồn độc lập).
- [x] Render bản preview REVIEW ONLY + bản voiced không watermark (đúng yêu cầu).
- [ ] Người dùng tự đăng (không tự động).
