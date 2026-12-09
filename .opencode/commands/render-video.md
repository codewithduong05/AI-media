---
description: Render video an toàn sau khi đã qua /youtube-safe-check (production hoặc preview REVIEW ONLY)
---

Gọi skill `youtube-editorial-safety`. argument: $ARGUMENTS (composition id hoặc slug; mặc định composition tương ứng slug gần nhất).

## Điều kiện bắt buộc trước khi render
1. Phải có báo cáo `reports/youtube-safety/YYYY-MM-DD/<video-id>.md` ít nhất ở trạng thái **GREEN hoặc YELLOW**. Nếu thiếu hoặc **RED** → dừng, yêu cầu chạy `/youtube-safe-check` và duyệt biên tập. Không render bản production.
2. Với **YELLOW**: chỉ render preview có watermark `REVIEW ONLY` (thêm text overlay góc trên bên trái; không che logo góc trên bên phải). Không dùng tên file production.
3. Với **GREEN**: render production bình thường, nhưng vẫn chờ người duyệt — **không tự đăng YouTube**.

## Cấu hình render (đúng README, máy 8GB)
```bash
cd remotion
npx remotion render src/index.ts <CompositionId> ../output/<YYYY-MM-DD>/<slug>.mp4 \
  --concurrency=1 \
  --browser-executable="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
```
- `--concurrency=1`; **không chạy đồng thời TTS, Playwright hoặc render khác**.
- Nếu cần TTS: chạy `scripts/gen_voice_storyboard.py` trước, rồi `make_voiced_props.py`, rồi render composition `...Voiced` — tuần tự.
- Mọi đầu ra nằm trong `output/`, chờ duyệt. Không ghi đè video cũ khi chưa nêu rõ file đầu ra.

## Sau render
Báo: file đầu ra, trạng thái safety (GREEN/YELLOW/RED), watermark nếu preview, danh sách asset chưa rõ quyền (nếu có), và nhắc người dùng duyệt trước khi đăng.
