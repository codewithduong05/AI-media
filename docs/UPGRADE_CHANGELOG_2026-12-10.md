# MẮT KỂ MEDIA — nâng cấp 2026-12-10

## Đã thay đổi

1. **An toàn pipeline:** khóa POST của Pipeline V1; giữ GET lịch sử. Dashboard hiển thị read-only, không còn nút Tiếp tục/Thử lại ở checkpoint cũ. Lý do: V1 chưa xác thực approval theo đúng artifact và có đường bypass guard của job API.
2. **Sửa sai định dạng:** YouTube hiện ghi đúng 9:16 Shorts và 16:9 experimental; Channel Manager/YouTube Pack không còn khẳng định renderer ngang đã production-ready.
3. **Renderer ngang:** thêm `LandscapeStoryboardVideo.tsx` và composition `YouTubeLongformLandscapeDemo` (1920×1080), tái dùng scene visual templates, evidence rail bên phải, subtitle canvas ngang, source footer và REVIEW ONLY overlay. Chưa render/visual QA trên máy đích.
4. **Đường biên tập tách đôi:** `/write-news` và `/make-storyboard` được xác định là Shorts 9:16; thêm `/write-longform`, `/make-longform-storyboard`, `/render-longform-preview` cho Watch Page.
5. **Kiểm soát artifact:** `/render-video` và `/youtube-safe-check` yêu cầu artifact xác định, không tự chọn file mới nhất; `/verify-news` không chấp nhận `daily-pack` mơ hồ.
6. **RPM intelligence:** thêm skill `youtube-growth-intelligence`, command `/youtube-growth-audit`, script `scripts/youtube_analytics_audit.py` và report xuất từ Analytics hiện có.
7. **TTS portability:** `gen_voice_storyboard.py` nhận `VOICE_TOOLS_DIR`, đồng thời fail-fast với thông báo rõ khi helper hoặc adapter không tồn tại.

## Kiểm thử đã chạy

- `python -m unittest discover -s tests -p 'test_youtube_analytics_audit.py' -v`: 3/3 passed.
- Python bytecode compile: `gen_voice_storyboard.py`, `make_voiced_props.py`, `youtube_analytics_audit.py` passed.
- TypeScript `transpileModule` syntax check: 8 file TS/TSX đã chỉnh sửa đều không có syntax diagnostics.

## Chưa thể xác nhận

- Chưa chạy `npm test`, Next.js build, Remotion Studio hoặc render MP4: archive không kèm `web/node_modules` và `remotion/node_modules`.
- Renderer ngang chưa có visual QA trên Mac đích. Chỉ render preview, concurrency=1, trước khi xem xét production.
- YouTube Analytics upload chưa có revenue/RPM/CPM/geography/engaged views/stayed-to-watch; không thể xác minh RPM thực tế hay đảm bảo đạt mục tiêu.
- Trang kênh công khai không tải được trong phiên kiểm toán; audit không kết luận về subscribers, video công khai hoặc thương hiệu hiển thị hiện tại.

## Ghi nhớ

Không bật lại Pipeline V1. Không gọi renderer ngang production-ready khi chưa qua preview QA. Không coi điểm thương mại là điểm tin cậy. Không cam kết RPM.

---

# Addendum — áp lên máy đích và QA lại (2026-12-10, Asia/Ho_Chi_Minh)

Phần trên là changelog của bản archive. Mục này ghi những gì đã chạy lại **trên Mac đích** sau khi áp vào repo, và những lỗi phát hiện thêm.

## Đã áp vào repo

- 17 file sửa + 16 file mới (kèm `remotion.config.mjs` → `remotion.config.ts`) thuộc code, command, skill, docs, test, report (bỏ `output/`, `data/`, `backups/`, `remotion/public/audio/`, `mcp/rss/.venv` của archive). Không tính `web/.next` được build lại.
- Không ghi đè dữ liệu sản xuất; không có thay đổi nào trong `data/` hay `output/` cũ.

## Đã chạy được (trước đó archive ghi "chưa thể xác nhận")

| Kiểm tra | Kết quả |
|---|---|
| `python -m unittest discover -s tests` | 3/3 passed |
| `python -m py_compile` 3 script | passed |
| `cd web && npx vitest run` | 17/17 passed (thêm 6 test cho Pipeline V1) |
| `cd web && npx tsc --noEmit` | 0 lỗi |
| `cd web && npx next build` | build thành công, 27 route |
| `cd remotion && npx tsc --noEmit` | 0 lỗi (sau khi bỏ 26 import `data/runtime` thiếu) |
| `npx remotion still` cả 16:9 và 9:16 | render thành công |
| `scripts/youtube_analytics_audit.py` với CSV Analytics thật | tái lập đúng report đã lưu (5.734 views, 98,54% Shorts feed, RPM không có trong CSV) |
| `gen_voice_storyboard.py` với `VOICE_TOOLS_DIR` sai | dừng ngay, thông báo rõ đường dẫn và cách sửa |

## Lỗi phát hiện khi QA renderer ngang (đã sửa)

1. Footer nguồn in `[object Object]` — `source` là object nhưng type khai báo `string`; lỗi có ở **cả renderer dọc**. Đã thêm `sourceText()`/`sourceNames()`/`sourceVerification()` và type `StoryboardSource`.
2. Rail phải lặp lại `title`/`body` của scene; đã đổi `ĐIỂM CHÍNH` sang `kicker`/dòng đầu và thêm card `NGUỒN ĐỐI CHIẾU` + `MỨC XÁC MINH`.
3. Watermark đè card rail; đã hạ rail xuống y=216.
4. Tiêu đề 9:16 bị logo che (lỗi có sẵn); `SceneCanvas` nay nhận `headMaxWidth` (mặc định 800).

## Lỗi hạ tầng render (đã sửa)

- `Root.tsx` static-import 26 file `data/runtime/*.json` sinh theo ngày → bundle không build được trên checkout sạch, kể cả khi chỉ render composition demo. Nay dùng `loadVoiced()` và chỉ đăng ký composition khi props tồn tại.
- `remotion.config.mjs` không được Remotion đọc (chỉ đọc `.ts`) → Remotion tự tải browser cache thiếu `icudtl.dat` và mọi render chết với `Target closed`. Đổi thành `remotion.config.ts`, hỗ trợ `REMOTION_BROWSER_EXECUTABLE`.

## Vẫn chưa xác nhận

- **Audio, phụ đề karaoke, render MP4 đầy đủ** của renderer ngang: demo chưa có TTS/props voiced.
- Renderer ngang **vẫn là preview-only**, chưa production-approve.
- RPM/revenue: CSV Analytics hiện tại vẫn không có revenue, RPM, CPM, geography, engaged views, stayed-to-watch → không kết luận RPM.
- Trang kênh công khai: không kiểm tra lại trong phiên này.

Chi tiết QA: `reports/youtube-qa/2026-12-10/landscape-preview-qa.md`.
