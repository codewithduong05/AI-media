# QA preview — Renderer ngang 16:9 (`YouTubeLongformLandscapeDemo`)

- Ngày QA: **2026-12-10** (Asia/Ho_Chi_Minh)
- Máy: Mac đích, macOS, Node v22.18.0, Remotion 4.0.547
- Composition: `YouTubeLongformLandscapeDemo` — 1920×1080, 30 fps, 2340 frames (78 s), props mặc định `data/storyboards/rua-tien-373-ty-explainer.json`
- Phương pháp: render **still** từng frame (`remotion still`), không render MP4; sau đó mở ảnh và kiểm tra bố cục, nguồn, watermark, rail.
- Browser: Chrome Headless Shell 157 (puppeteer cache) — xem mục "Môi trường render".

## Kết luận ngắn

**PREVIEW ONLY — chưa production-ready.** Bản trong archive **không render được** trên máy đích (bundle lỗi + browser lỗi) và **có 4 lỗi hiển thị thật** khi đã render được. Sau khi sửa, 3 cảnh đại diện (cảnh 1, 2, 4) và footer/rail hiển thị đúng; **chưa QA được** phần audio, phụ đề karaoke và một số template đồ họa.

## Ảnh bằng chứng

| Ảnh | Nội dung |
|---|---|
| `output/qa/2026-12-10/landscape-frame-000.png` | Trước khi sửa: nửa trái trống, `[object Object]` ở footer, watermark đè lên card |
| `output/qa/2026-12-10/v3-60.png` | Sau khi sửa: cảnh 1, rail `ĐIỂM CHÍNH` / `THÔNG TIN CẦN NHỚ` / `NGUỒN ĐỐI CHIẾU` + `MỨC XÁC MINH` |
| `output/qa/2026-12-10/v3-420.png` | Cảnh 2: số liệu tách dòng, footer nguồn đúng, đếm cảnh 2/8 |
| `output/qa/2026-12-10/v3-1200.png` | Cảnh 4: con số lớn 373.115.468.666 đồng |
| `output/qa/2026-12-10/v3-2000.png` | Cảnh 7: template 2 lớp "người đứng tên / người thao tác" |
| `output/qa/2026-12-10/v3-2339.png` | Frame cuối: fade-out về nền (đúng chủ đích, không phải lỗi) |
| `output/qa/2026-12-10/v4-420.png` | Bản cuối cảnh 2 sau khi thêm `MỨC XÁC MINH` + bộ đếm cảnh |
| `output/qa/2026-12-10/vertical-300-v2.png` | Regression 9:16 `RuaTienExplainer`: tiêu đề không còn bị logo che, footer nguồn đúng |

## Lỗi phát hiện khi render lần đầu (và nguyên nhân)

1. **`[object Object]` ở footer nguồn.** `props.source` trong storyboard là object `{ verificationStatus, items[] }` nhưng type khai báo `source?: string` và renderer nội suy trực tiếp. Lỗi có ở **cả renderer dọc** (`StoryboardVideo.tsx`), không riêng bản ngang.
2. **Nửa trái trống ở frame 0.** Template cảnh vào bằng `spring` nên frame 0 opacity = 0. Không phải lỗi bố cục, nhưng frame mở đầu video sẽ trống — cần biết khi chọn thumbnail/frame đại diện.
3. **Watermark đè lên card rail.** Logo + wordmark chiếm tới y≈204, card `ĐIỂM CHÍNH` bắt đầu ở y=184.
4. **Rail lặp nội dung sân khấu.** `ĐIỂM CHÍNH` in lại đúng `scene.title` đã hiện bên trái; `THÔNG TIN CẦN NHỚ` in lại đúng dòng `body` đã hiện bên trái.
5. **Tiêu đề dọc bị logo che (lỗi có sẵn, không do bản nâng cấp).** `SceneCanvas` cho tiêu đề rộng 920px trong khi logo bắt đầu ở x=904 trên canvas 1080 → chữ "can" bị watermark che.

## Đã sửa trong lần này

| File | Thay đổi |
|---|---|
| `remotion/src/StoryboardVideo.tsx` | Thêm `StoryboardSource`, `sourceNames()`, `sourceText()`, `sourceVerification()`; `source` nhận cả `string` và object; footer dùng `sourceText()` (hết `[object Object]` ở cả 9:16 và 16:9). `SceneCanvas` nhận `headMaxWidth` (mặc định 800) để tiêu đề dọc không bị logo che. |
| `remotion/src/LandscapeStoryboardVideo.tsx` | Rail không lặp `title`/`body`: `ĐIỂM CHÍNH` lấy `kicker` hoặc dòng đầu khác tiêu đề; `THÔNG TIN CẦN NHỚ` lấy các dòng còn lại; thêm card `NGUỒN ĐỐI CHIẾU` (tối đa 4 tên + "+N nguồn khác") và `MỨC XÁC MINH`; hạ rail xuống y=216 để không chạm watermark; footer 2 cột có `CẢNH n/N · 16:9 PREVIEW`; tiêu đề header co giãn đúng. |
| `remotion/src/Root.tsx` | Bỏ 26 static import `data/runtime/*.json` (file sinh theo ngày, archive không kèm) → dùng `loadVoiced()` sẵn có và chỉ đăng ký composition khi props tồn tại. Trước đó bundle **không build được** trên checkout sạch. |
| `remotion/remotion.config.mjs` → `remotion.config.ts` | Remotion chỉ đọc `remotion.config.ts`; file `.mjs` bị bỏ qua nên Remotion tự tải browser cache hỏng (`icudtl.dat not found` → `Target closed`). Đổi tên + cho phép override bằng `REMOTION_BROWSER_EXECUTABLE`. |

## Kiểm chứng sau khi sửa

```bash
cd remotion
npx tsc --noEmit                     # 0 lỗi
npx remotion still src/index.ts YouTubeLongformLandscapeDemo /tmp/f60.png --frame=60
npx remotion still src/index.ts RuaTienExplainer /tmp/v300.png --frame=300   # regression 9:16
```

- Bundle Remotion build thành công (trước đó fail vì 26 import thiếu).
- 5 frame ngang + 1 frame dọc render OK, đúng 1920×1080 / 1080×1920.
- Footer nguồn hiển thị: `Theo cơ quan điều tra · Báo Công an TP.HCM · Tuổi Trẻ · Thanh Niên · +2 nguồn`.
- Rail hiển thị 5 nguồn đối chiếu và trạng thái xác minh; không còn chữ `[object Object]`.

## Chưa xác nhận được (giữ nguyên trạng thái preview)

- **Audio + phụ đề karaoke:** demo dùng storyboard chưa có TTS (`subtitleSegments` rỗng, `audioSrc` trống), nên chưa kiểm tra được khung phụ đề ngang, highlight từ và đồng bộ tiếng. Muốn QA phần này phải chạy `/render-longform-preview` với props voiced thật.
- **Render MP4 liên tục:** chỉ render still; chưa render full 78 s (concurrency=1) để đo thời gian/RAM.
- **Template đồ họa dày:** cảnh 2 và 4 (typography + số liệu) để trống nửa dưới sân khấu; vùng đó là chỗ dành cho phụ đề khi có voice, nhưng khi chưa có voice trông trống. Cảnh 7 (2 lớp) hiển thị đúng khung nhưng nội dung hộp do template dọc quy định.
- **Scene 8 (end card):** frame cuối fade về nền; chưa kiểm tra end card ở frame giữa cảnh.
- **An toàn biên tập:** `youtube-editorial-safety` cho bản ngang vẫn phải chạy trên artifact cụ thể trước khi render production.

## Môi trường render (ghi để tái lập)

- `npx remotion still` cần Chrome Headless Shell; bản cache trong `remotion/node_modules/.remotion` bị thiếu `icudtl.dat` nên không dùng được. `remotion.config.ts` trỏ tới:
  `~/.cache/puppeteer/chrome-headless-shell/mac_arm-157.0.8103.78/chrome-headless-shell-mac-arm64/chrome-headless-shell`
- Nếu chuyển máy: đặt `REMOTION_BROWSER_EXECUTABLE` hoặc sửa đường dẫn mặc định trong `remotion.config.ts`.
- Không chạy song song Playwright + TTS + render; render concurrency=1 theo AGENTS.md.
