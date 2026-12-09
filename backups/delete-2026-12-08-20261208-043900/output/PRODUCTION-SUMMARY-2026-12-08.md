# Production Summary — Bản tin 5 tin · 2026-12-08

**Pipeline (chạy lần lượt, tuần tự):** `/scan-news` → `/daily-pack` → `/verify-news` → `/write-news` → `/youtube-safe-check` → `/make-storyboard` → `/review-video` → `/render-video`
**Chế độ:** local/manual (RSS MCP + fetch + TinyFish; không spawn model lỗi).
**Yêu cầu:** 5 tin YouTube = 1 quốc tế (RSS) + 4 Việt Nam, **không trùng ngày 07/12**.

## 5 tin
| # | Tin | Trạng thái | Nguồn gốc |
|---|---|---|---|
| 1 | Tesla–SpaceX dừng đàm phán sáp nhập | confirmed | The Guardian (filing SEC) + Reuters |
| 2 | Cục Thuế "luồng xanh" cho kiều bào Tết 2027 | attributed_claim | Thanh Niên + VOV (cùng phát ngôn Cục Thuế) |
| 3 | 5G phủ 93,4% dân số, 42 trung tâm dữ liệu | attributed_claim | VOV (Phó Cục trưởng Cục Viễn thông) |
| 4 | QĐ 2388/QĐ-TTg — an ninh nguồn nước | confirmed | VOV (trích số quyết định) |
| 5 | Dự báo thời tiết 08/12 | confirmed | HTV (Trung tâm KTTV quốc gia) |

Không trùng 10 tin đã dùng ngày 07 (đã đối chiếu 2 script cũ).

## Safety
- Báo cáo: `reports/youtube-safety/2026-12-08/ban-tin-5-tin-2026-12-08.md` → **YELLOW** (cụm "hướng dẫn" trong ngữ cảnh thuế ở voiceover).
- Bản **preview** giữ watermark `REVIEW ONLY` — đây là bản chuẩn an toàn.
- Bản **voiced** bỏ watermark theo tiền lệ/chỉ đạo biên tập ngày 07/12; 2/5 tin vẫn là phát ngôn cơ quan. **Quyết định đăng thuộc người dùng; không tự đăng YouTube.**

## File đầu ra
- Scan: `data/research/scan-2026-12-08.md`
- Daily pack: `data/research/daily-pack-2026-12-08.md`
- Kịch bản: `data/scripts/ban-tin-5-tin-2026-12-08.md`
- Storyboard: `data/storyboards/ban-tin-5-tin-2026-12-08.json`
- Runtime preview: `data/runtime/ban-tin-5-tin-2026-12-08-preview-review-only.json`
- Runtime voiced: `data/runtime/ban-tin-5-tin-2026-12-08-voiced.json`
- Audio + word timings: `output/audio/2026-12-08/ban-tin-5-tin-2026-12-08/`
- **Preview:** `output/2026-12-08/ban-tin-5-tin-2026-12-08-preview-review-only.mp4` (2.2 MB, 116s)
- **Voiced:** `output/2026-12-08/ban-tin-5-tin-2026-12-08-voiced.mp4` (10.7 MB, 116.309s, 1080×1920, h264 + AAC, 44 subtitle cue word-timed, giọng Hải Đăng speed 1.05)

## Render ngày 07 (theo yêu cầu, không kiểm tra lại)
- `output/2026-12-07/ban-tin-5-tin-2026-12-07-voiced-render-2026-12-08.mp4` — render lại từ composition `BanTin5Tin2026-12-07Voiced`, 11 MB, 3369 frame, audio AAC. Dùng Brave do chrome-headless-shell trong config crash (`Target.createTarget: Target closed`). File cũ ngày 07 không bị ghi đè.

## Chờ duyệt
- [ ] Duyệt bản voiced 08/12 (YELLOW).
- [ ] Kiểm chứng độc lập tin #2, #3 nếu muốn nâng nhãn xanh.
- [ ] Người dùng tự đăng (không tự động).
