# Web Dashboard — Kết quả kiểm thử thực tế

Ngày: 2026-12-08 · Phase 1 local MVP

| # | Hạng mục | Lệnh / cách kiểm tra | Kết quả |
|---|---|---|---|
| 1 | Typecheck | `cd web && npm run typecheck` | PASS |
| 2 | Build | `cd web && npm run build` | PASS — 8 static pages, 15 API routes (sau recovery: 16) |
| 3 | Unit test | `cd web && npm test` | PASS — 7/7 test (allowlist, channel flag, path guard, redact, approval metadata) |
| 4 | Web khởi động | `npm run start`, GET `/login` | PASS — HTTP 200, `127.0.0.1:3100` |
| 5 | Auth setup + login | POST `/api/auth/login` với scrypt hash | PASS — cookie `mk_session` + `mk_csrf`, session 8h |
| 6 | API đọc dữ liệu thật | GET `/api/news`, `/api/system`, `/api/library`, `/api/jobs`, `/api/approvals` | PASS — 148 tin từ `data/research/**` và scan mới |
| 7 | CSRF | POST `/api/jobs` sai csrf | PASS — 403 |
| 8 | Path traversal | GET `/api/file?path=../../etc/passwd` | PASS — 400 |
| 9 | Workflow lạ | POST `/api/jobs` workflow `rm -rf` | PASS — 400 allowlist |
| 10 | YouTube flag tắt | channel=youtube | PASS — 400 `YOUTUBE_ENABLED=false` |
| 11 | Render thiếu approval | `/render-video ... production` | PASS — 403 |
| 12 | Approve thiếu human confirm | `/approve-candidate C-03` | PASS — 403 |
| 13 | Scan workflow thật | API POST `/scan-news rss` job `job_mxds6qq0_8wpcmr` | PASS — `succeeded`, 300 dòng log timestamp, tạo `data/scans/2026-12-08/rss/candidates-2.json`, `scan-report-2.md`, `sources-2.json`, `trending-topics-2.json` |
| 14 | Không ghi đè research | so sánh mtime 3 file research | PASS — mtime giữ nguyên (01/12, 06/12, 07/12) |
| 15 | Không secret trong web/docs | grep pattern credential | PASS — không tìm thấy literal |
| 16 | Render lock / concurrency | code review `web/lib/runner.ts` | IMPLEMENTED — `renderLock`, concurrency=1, vm_stat pre-check. Chưa render production thật trong Phase 1 |
| 17 | RED chặn production | API approval gate + code path | IMPLEMENTED — chưa có fixture RED chạy render thật |
| 18 | YELLOW preview | UI ghi rõ + command cũ | IMPLEMENTED — chưa render preview thật |
| 19 | Responsive | CSS media query 1100px/760px | IMPLEMENTED — chưa đo bằng thiết bị thật |
| 20 | Skill `key` | kiểm tra frontmatter + danh sách skill | BLOCKED — `key.md` không có frontmatter, credential dạng plaintext; chờ người dùng quyết định |

## Sự cố đã gặp và xử lý thật

1. `better-sqlite3` build lỗi với Node 26 → bỏ dependency native, dùng `node:sqlite` built-in.
2. `database is locked` lúc `next build` → WAL + `busy_timeout=5000` + singleton.
3. Cookie `Secure` trên HTTP local làm mất session → `COOKIE_SECURE=false` mặc định.
4. CSRF cookie chưa tồn tại ở request đầu → `/api/session` tự issue cookie.
5. Restart Next trong lúc child CLI chạy làm mất callback → lưu `pid`, auto-recover + nút Recover; job cũ được mark `failed` kèm error thật, **không mô phỏng thành công**.
6. Scan output nằm nested `data/scans/<date>/<mode>/` → News adapter cập nhật để đọc cả nested.

## Cập nhật ưu tiên kênh (sau audit)

| Hạng mục | Kết quả |
|---|---|
| `YOUTUBE_ENABLED=true`, default channel = youtube | PASS — `/api/system` trả `youtube_enabled: true`; job không truyền channel dùng youtube |
| MCP `youtube` | PASS — vẫn `disabled`, web không tự bật |
| YouTube active song song TikTok | PASS — cả hai card `LIVE`/`ACTIVE` trong Channel Manager, sidebar |
| Scan YouTube thật | PASS — job `job_mxdso8ij_n8tjz9` → `succeeded`, 237 dòng log, tạo `data/scans/2026-12-08/youtube/*` |
| Dọn file ngày 2026-12-08 | PASS — backup tại `backups/delete-2026-12-08-20261208-043900/`, xoá 12 root + output scan YouTube tạo lại; chỉ giữ file ngày 07 có tên chứa `2026-12-08` |
| Typecheck/Test/Build sau đổi kênh | PASS — typecheck, 8/8 test, build |
| Web bind local | PASS — `127.0.0.1:3100` |

## Bổ sung (4 tính năng mới)

| Hạng mục | Kết quả |
|---|---|
| Nút quét tin 3 lựa chọn | PASS — select `tiktok`/`youtube`/`rss`, ánh xạ đúng channel + args; POST thử `tiktok` → 202 |
| Job Overview clickable → tiến trình | PASS — card "Job đang chạy" và mọi row đều mở panel: status pill, stepper queued/running/succeeded, log polling 2s |
| News Desk phân trang | PASS — `/api/news?page=2&pageSize=5` trả `page=2, pageSize=5, totalPages=29`, 5 items; UI prev/next + page size 5/10/20/50 |
| Cleanup dry-run | PASS — `temporary` 31 path, `day` đúng thư mục theo ngày, `dashboard` 3 file SQLite, `all-generated` 32 path; không có path bảo vệ nào lọt vào |
| Cleanup confirm phrase | PASS — gõ sai → 403 `Gõ chính xác: XOÁ TEMPORARY` |
| Cleanup execute thật | CHƯA chạy — có kiểm soát backup nhưng scope `temporary` chứa script trong `tmp/` và `dashboard` là DB đang mở; chờ người dùng chọn scope cụ thể |
| Typecheck/Test/Build sau 4 tính năng | PASS — typecheck, 8/8 test, build, web `127.0.0.1:3100` |

## Chưa hoàn thành

- Phase 2diff/version UI cho Script Studio (hiện read-only).
- Phase 3 platform-specific TikTok safety adapter, render/preview thật.
- Phase 4 feature flag YouTube đã có, chưa test when enabled.
- Phase 5 remote access.
- Không tự động publish (đúng thiết kế).
- Chưa xác minh OpenCode HTTP API schema; runner dùng CLI được kiểm chứng.
