---
description: Render preview-only cho YouTube Watch Page ngang 16:9
---

Dùng composition experimental `YouTubeLongformLandscapeDemo` (1920×1080). Đây là lệnh preview, không hỗ trợ production.

## Đầu vào bắt buộc
- `$ARGUMENTS` phải là đường dẫn tương đối chính xác tới file props/storyboard JSON đã tạo cho câu chuyện, ví dụ `data/runtime/<slug>-voiced.json`.
- Kiểm tra file tồn tại, đúng slug, có `totalDurationSeconds`, `scenes`, và nếu có voice thì `audioSrc` phải trỏ tới audio đã có.
- Kiểm tra safety report của đúng slug là GREEN hoặc YELLOW; YELLOW phải giữ `reviewLabel: "REVIEW ONLY"`.
- Không lấy file mới nhất theo modified time, không đoán slug và không dùng props của một câu chuyện khác.

## Lệnh render
```bash
cd remotion
npx remotion render src/index.ts YouTubeLongformLandscapeDemo ../output/<YYYY-MM-DD>/<slug>-landscape-preview.mp4 \
  --props=../<exact-relative-props-path> \
  --concurrency=1
```
Browser do `remotion.config.ts` chọn (đã kiểm chứng trên Mac đích); chỉ thêm `--browser-executable=<path>` hoặc `REMOTION_BROWSER_EXECUTABLE` khi gặp `Target closed`. Không hardcode đường dẫn Brave.

## QA bắt buộc
- Kiểm tra frame đầu, mỗi scene transition, frame giữa và frame cuối.
- Kiểm tra cảnh dài, chữ dài, số liệu, logo, source footer và subtitle không tràn/che nhau.
- Nghe audio ở đầu/giữa/cuối; kiểm tra subtitle sync bằng word timestamps thật.
- Không có countdown/progress bar; không thêm footage chưa rõ quyền.
- Báo path, resolution 1920×1080, duration, safety status và mọi lỗi còn lại.

Không render production, không gỡ watermark, không đăng YouTube từ command này. Renderer đang experimental; chỉ tạo preview để người dùng duyệt.
