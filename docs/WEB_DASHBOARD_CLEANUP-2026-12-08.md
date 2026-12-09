# Dọn dữ liệu ngày 2026-12-08 — báo cáo

Thời gian: 2026-12-08 · theo yêu cầu người dùng: **xoá toàn bộ file ngày 2026-12-08**.

## Phạm vi đã backup trước khi xoá

Backup: `backups/delete-2026-12-08-20261208-043900/`

Các root đã backup rồi xoá:
- `data/research/daily-pack-2026-12-08.md`
- `data/research/scan-2026-12-08.md`
- `data/runtime/ban-tin-5-tin-2026-12-08-preview-review-only.json`
- `data/runtime/ban-tin-5-tin-2026-12-08-voiced.json`
- `data/scans/2026-12-08/` (scan RSS thử nghiệm + sau này scan YouTube thử nghiệm)
- `data/scripts/ban-tin-5-tin-2026-12-08.md`
- `data/storyboards/ban-tin-5-tin-2026-12-08.json`
- `output/2026-12-08/` (2 MP4 + `tiktok-pack/`)
- `output/audio/2026-12-08/` (toàn bộ wav + words json + voice.json)
- `remotion/public/audio/2026-12-08/voice.wav`
- `reports/youtube-safety/2026-12-08/ban-tin-5-tin-2026-12-08.md`
- `output/PRODUCTION-SUMMARY-2026-12-08.md`

## File ngày 08 còn lại (cố ý giữ)

- `output/2026-12-07/ban-tin-5-tin-2026-12-07-voiced-render-2026-12-08.mp4` — nằm trong thư mục **ngày 07**, chỉ tên chứa chuỗi `2026-12-08`. Không xoá để tránh mất sản phẩm ngày 07.

## Ghi chú

- Không đụng `data/research/<ngày>/candidates.json`, script/safety report/output của các ngày khác.
- Không tự xoá `backups/web-dashboard-2026-12-08/` (backup cấu hình).
- Có thể khôi phục bằng cách copy từ thư mục backup above.
- Sau khi đổi ưu tiên sang YouTube, workflow scan YouTube thử nghiệm tạo lại `data/scans/2026-12-08/youtube/`; thư mục này cũng đã được backup rồi xoá theo đúng lựa chọn của người dùng.

Tài liệu Phase 1 (`WEB_DASHBOARD_TEST_RESULTS.md`) giữ lại như lịch sử kiểm thử; kết quả scan ngày 08 hiện chỉ còn trong backup.
