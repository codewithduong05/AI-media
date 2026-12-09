---
description: Render video an toàn sau khi đã qua /youtube-safe-check (production hoặc preview REVIEW ONLY)
---

Gọi skill `youtube-editorial-safety`. Argument `$ARGUMENTS` phải chỉ rõ composition ID hoặc slug cùng chế độ `preview|production`. Không tự chọn file gần nhất, không suy đoán composition hoặc props từ modified time. Với video ngang 16:9 experimental, dùng riêng `/render-longform-preview <exact-props-path>`.

## Điều kiện bắt buộc trước khi render
1. Phải có báo cáo `reports/youtube-safety/YYYY-MM-DD/<video-id>.md` ít nhất ở trạng thái **GREEN hoặc YELLOW**. Nếu thiếu hoặc **RED** → dừng, yêu cầu chạy `/youtube-safe-check` và duyệt biên tập. Không render bản production.
2. Với **YELLOW**: chỉ render preview có watermark `REVIEW ONLY` (thêm text overlay góc trên bên trái; không che logo góc trên bên phải). Không dùng tên file production.
3. Với **GREEN**: render production bình thường, nhưng vẫn chờ người duyệt — **không tự đăng YouTube**.

## Cấu hình render (đúng README, máy 8GB)
```bash
cd remotion
npx remotion render src/index.ts <CompositionId> ../output/<YYYY-MM-DD>/<slug>.mp4 \
  --concurrency=1
```
- Browser do `remotion.config.ts` chọn (headless shell trong puppeteer cache). Chỉ thêm `--browser-executable=<path>` hoặc đặt `REMOTION_BROWSER_EXECUTABLE` khi render báo `Target closed`/không tìm thấy browser. Không hardcode đường dẫn Brave.
- `--concurrency=1`; **không chạy đồng thời TTS, Playwright hoặc render khác**.
- Nếu cần TTS: chạy `scripts/gen_voice_storyboard.py` trước, rồi `make_voiced_props.py`, rồi render composition `...Voiced` — tuần tự. Với Watch Page ngang, chỉ dùng `/render-longform-preview`; renderer chưa được production-approve.
- Mọi đầu ra nằm trong `output/`, chờ duyệt. Không ghi đè video cũ khi chưa nêu rõ file đầu ra.

## Sau render
Báo: file đầu ra, trạng thái safety (GREEN/YELLOW/RED), watermark nếu preview, danh sách asset chưa rõ quyền (nếu có), và nhắc người dùng duyệt trước khi đăng.
