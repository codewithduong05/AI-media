# /render-video — C-04 Eisenkot/Israel (2026-12-07) — RENDER BLOCKED (RAM)

**Trạng thái:** BLOCKED — chưa tạo được file .mp4. Pipeline nội dung đã hoàn chỉnh, chỉ render bị chặn.

**Lý do:**
- Máy Mac RAM 8GB; memory compressor đã ~21.5GB (fragment), free RAM chỉ ~164MB.
- Remotion headless browser cần 300–500MB liên tục → bị kill ở bước `newPage` (lỗi `Protocol error: Target closed`).
- Lặp lại 3 lần (render mp4, still frame 300 ×2) đều crash cùng bước — **không phải lỗi code**, do RAM.
- `purge` cần sudo (không chạy trong session); không retry vô hạn theo AGENTS.md.

**Đã chuẩn bị sẵn (sản xuất được ngay khi RAM đủ):**
- `data/runtime/eisenkot-israel-2026-12-07-preview-review-only.json` — runtime props preview, có `reviewLabel: "REVIEW ONLY"` (sửa QA B1), `tickerMode: "off"`, `highlightColor: "#F59E0B"` (sửa N3), 6 cảnh, 84s.
- `remotion/src/Root.tsx` — đã thêm composition `EisenkotIsrael2026-12-07Preview` (1080×1920, 30fps, `framesFor(84)` = 2520 frame).
- Storyboard đã map N2: cảnh 3 → `flow-diagram` (+`nodes`), cảnh 4 → `statistics` (+`metrics`), cảnh 6 → `end-card` (+`statusBadges[]`, +`cta`), bỏ `statusBadge` đơn thừa (N1).

**Lệnh render (chạy khi RAM đủ, concurrency 1, RAM 8GB):**
```
# 1) THẢI RAM trước (BẮT BUỘC, cần mật khẩu):
sudo purge

# 2) Render preview REVIEW ONLY (YELLOW) — đã có remotion.config.mjs trỏ headless shell sẵn:
cd remotion
npx remotion still src/index.ts EisenkotIsrael2026-12-07Preview \
  ../output/eisenkot-frame-300.png --frame=300 \
  --props=../data/runtime/eisenkot-israel-2026-12-07-preview-review-only.json
# Kiểm tra frame đầu (watermark REVIEW ONLY + logo MẮT KỂ góc phải) bằng mắt.

# 3) Render cả video (2520 frame, 84s):
npx remotion render src/index.ts EisenkotIsrael2026-12-07Preview \
  ../output/eisenkot-israel-2026-12-07-preview-review-only.mp4 \
  --props=../data/runtime/eisenkot-israel-2026-12-07-preview-review-only.json \
  --concurrency=1 --codec=h264
```

**GỢI Ý GIẢM RAM (đã thử & kết quả):**
- ✅ Đã tạo `remotion/remotion.config.mjs` trỏ `setBrowserExecutable` sang headless shell sẵn có (`~/.cache/puppeteer/.../chrome-headless-shell`, 178MB) — tránh tải lại 140MB.
- ❌ Render vẫn crash `newPage` (RAM chưa đủ: compressor ~22GB, free ~300MB).
- **BƯỚC BẮT BUỘC:** Chạy `sudo purge` trong terminal cá nhân (cần mật khẩu, không chạy được trong session agent). Thải memory compressor ~22GB → free RAM tăng lên.
- Sau `sudo purge`, đóng Remotion Studio / tab Chrome nặng (nếu có), rồi chạy lại lệnh render ở trên.
- Render preview (không TTS) nhẹ hơn render voiced. Nếu vẫn OOM: tăng swap hoặc render trên máy khác.

## Bản render KHÔNG watermark (production) — C-04 đã APPROVED

**Lý do phù hợp bỏ watermark:** C-04 đã `approved` + sự kiện **confirmed** (nguồn chính thức + 9 báo độc lập). YELLOW safety chỉ do từ "Israel" (nhóm `war_conflict`, cố hữu của tin quốc tế, **không phải** nội dung vi phạm). Editor (bạn) quyết định render không watermark.

**Đã tạo thêm:**
- `data/runtime/eisenkot-israel-2026-12-07-production.json` — runtime production, **không `reviewLabel`** (nên không có watermark), `edition: "world"`, ticker off.
- `remotion/src/Root.tsx` — composition `EisenkotIsrael2026-12-07Production`.

**Lệnh render production (sau `sudo purge`):**
```
cd remotion
# Kiểm tra nhanh 1 frame (không watermark + nội dung đúng):
npx remotion still src/index.ts EisenkotIsrael2026-12-07Production \
  ../output/eisenkot-production-frame-300.png --frame=300 \
  --props=../data/runtime/eisenkot-israel-2026-12-07-production.json
# Render cả video (2520 frame, 84s):
npx remotion render src/index.ts EisenkotIsrael2026-12-07Production \
  ../output/eisenkot-israel-2026-12-07-production.mp4 \
  --props=../data/runtime/eisenkot-israel-2026-12-07-production.json \
  --concurrency=1 --codec=h264
```
**Lưu ý:** Render production = không watermark, nhưng vẫn **không tự đăng YouTube** — đăng thuộc về người vận hành kênh. Bản preview (REVIEW ONLY) vẫn sẵn sàng nếu muốn giữ an toàn biên tập.

**NEXT:** Khi RAM đủ, chạy lệnh render preview ở trên; kiểm tra frame đầu (watermark `REVIEW ONLY` + logo MẮT KỂ góc phải) bằng mắt; sau đó chờ duyệt production.
