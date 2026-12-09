# MẮT KỂ MEDIA — Web Dashboard Runbook

Cập nhật: 2026-12-08 · Phase 1 local · **YouTube triển khai trước, TikTok active song song**

## 1. Chuẩn bị

```bash
cd /Users/duongdev/Desktop/yt/vietnam-news-starter/web
cp ../.env.example .env.local
# Điền SESSION_SECRET (>=16 ký tự). Giữ COOKIE_SECURE=false khi chạy http://127.0.0.1
npm install
npm run typecheck
npm run build
npm run start          # bind 127.0.0.1:3100 (không public)
```

Dev mode: `npm run dev` (cùng port 3100).

OpenCode service đã chạy sẵn (`opencode serve --service`, `127.0.0.1:49374`). Kiểm tra:
```bash
lsof -nP -iTCP:49374 -sTCP:LISTEN
```
Không khởi tạo thêm service trùng. Không public port này.

## 2. Đăng nhập lần đầu

1. Mở `http://127.0.0.1:3100/login`.
2. Trang sẽ tạo CSRF cookie. Nhập mật khẩu khởi tạo (>=12 ký tự).
3. Session 8 giờ. Đăng xuất ở sidebar.

Mật khẩu được hash scrypt trong `web/data/web/dashboard.sqlite`, không plaintext. Nếu quên, xóa file DB này (**không xóa** `data/research/**`).

## 3. Màn hình

| Màn hình | Công dụng chính |
|---|---|
| Overview | Stat cards, nút quét/daily-pack/research/write/render preview, job gần đây, trạng thái OpenCode |
| News Desk | Tin từ file nghiên cứu thật; lọc category/window/tìm kiếm; không tạo dữ liệu mẫu |
| Research Desk | ứng viên theo ngày, status, verify/hold/reject/approve có confirm |
| Script Studio | đọc kịch bản thật (read-only), chạy `/write-news` và `/youtube-safe-check` |
| Safety | báo cáo safety thật, 10 vị trí, duyệt script/xác nhận render |
| Video Studio | storyboard thật, render preview/production, xem video trong `output/` |
| Channels | YouTube ưu tiên/đang chạy, TikTok active song song, cả hai đóng gói thủ công |
| Overview | quét tin 3 chế độ (`tiktok`/`youtube`/`rss`), job đang chạy nhấn để xem tiến trình + log polling 2s |
| News Desk | phân trang server-side, 5/10/20/50 tin mỗi trang, prev/next, lọc category/window/q |
| Jobs & Logs | polling 3s, log timestamp/redact, cancel an toàn, audit trail |
| Dọn dẹp dự án | 4 scope, preview dry-run, xác nhận bằng phrase, backup trước khi xoá |
| System Health | MCP từ config + snapshot user, port OpenCode, flag YouTube, concurrency |

## 4. Chạy workflow thật

Từ Overview bấm nút, hoặc API:

```bash
# lấy CSRF từ /api/session hai lần (lần đầu cookie được tạo), login, rồi lấy CSRF mới
curl -c /tmp/mk.cookie -b /tmp/mk.cookie http://127.0.0.1:3100/api/session
curl -c /tmp/mk.cookie -b /tmp/mk.cookie -X POST http://127.0.0.1:3100/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"password":"<mật-khẩu>","csrf":"<từ-session>"}'
curl -c /tmp/mk.cookie -b /tmp/mk.cookie -X POST http://127.0.0.1:3100/api/jobs \
  -H 'Content-Type: application/json' \
  -d '{"workflow":"scan-news","args":"rss","channel":"tiktok","csrf":"<csrf-mới>"}'
```

Workflow allowlist: xem `web/lib/allowlist.ts`. Lệnh không hợp lệ bị chặn 400.
`scan-news` chỉ nhận `tiktok`, `youtube`, `rss` hoặc rỗng.

## 5. Render an toàn

1. Chạy `/youtube-safe-check`, đọc báo cáo trong `reports/youtube-safety/YYYY-MM-DD/`.
2. Nếu RED → dừng. Nếu YELLOW → chỉ preview `REVIEW ONLY`.
3. Tại Safety bấm **Duyệt kịch bản**, sau đó **Xác nhận render**.
4. Tại Video Studio bấm **Render preview** hoặc **Render production**.
5. File nằm trong `output/`; tải và đăng thủ công. Web không upload.

Render concurrency=1. Trước render runner gọi `vm_stat` và ghi log. Nếu RAM thấp, tự giải phóng trên máy (web **không** kill app/purge RAM).

## 6. Dữ liệu & không ghi đè

- Research: `data/research/YYYY-MM-DD/candidates.json` do `scripts/investigation_desk.py` quản lý, có `status_history`.
- Script gốc `data/scripts/*.md` chỉ đọc trên web; bản chỉnh do CLI lưu riêng `-safe.md`.
- Safety report `reports/youtube-safety/**` chỉ đọc.
- DB web `web/data/web/dashboard.sqlite` là state riêng của dashboard, không thay dữ liệu research.

## 7. Xử lý sự cố

| Triệu chứng | Kiểm tra |
|---|---|
| `/api/*` trả 401 | session hết hạn; đăng nhập lại |
| 403 CSRF | lấy CSRF mới từ `/api/session` sau khi login |
| Job failed | mở Jobs & Logs xem dòng `error` + log cuối |
| MCP status `unknown` | đúng thiết kế; không có health endpoint thì không tự đoán |
| OpenCode offline | kiểm tra `lsof -nP -iTCP:49374 -sTCP:LISTEN`; không tự bật server trùng |
| Build lỗi `database is locked` | đã fix bằng `busy_timeout=5000` + WAL + singleton |
| Cookie không lưu trên HTTP | đảm bảo `COOKIE_SECURE=false` trong `.env.local` |

## 8. Kiểm thử đã chạy (2026-12-08)

- `npm run typecheck` — pass.
- `npm run build` — pass (8 static pages, 15 API routes).
- Web start + login thật — pass.
- API đọc news/system/library/jobs/approvals — pass.
- CSRF sai → 403; path traversal → 400; workflow lạ → 400; YouTube flag tắt → chặn; render thiếu approval → chặn.
- Workflow `/scan-news rss` thật chạy tới `succeeded` (job `job_mxds6qq0_8wpcmr`), 300 dòng log timestamp, tạo `data/scans/2026-12-08/rss/candidates-2.json`, `scan-report-2.md`, `sources-2.json`, `trending-topics-2.json`. Không ghi đè file research cũ.
- Job bị mất callback do restart server được tự đánh dấu `failed` kèm error thật; có nút **Recover job mất process** trong Jobs page. Không mô phỏng thành công.
- Chi tiết: `docs/WEB_DASHBOARD_TEST_RESULTS.md`.

## 8b. Dọn dữ liệu ngày 2026-12-08

Theo yêu cầu người dùng, toàn bộ file sinh ra ngày 2026-12-08 đã được backup tại
`backups/delete-2026-12-08-20261208-043900/` rồi xoá. Chi tiết:
`docs/WEB_DASHBOARD_CLEANUP-2026-12-08.md`.

Chạy workflow tạo output ngày 08 sẽ tạo lại file ngày 08; nếu muốn sạch, xoá tiếp thư mục tương ứng sau khi đã backup. Không tự xoá file của ngày khác.

## 8c. Dọn dẹp dự án trên Web

Mở `/cleanup` (sidebar hoặc nút trên Overview).

1. Chọn scope:
   - `temporary` — file trong `tmp/`.
   - `day` — scan/audio/daily-pack của một ngày.
   - `dashboard` — chỉ 3 file SQLite state của web.
   - `all-generated` — gộp temporary + day.
2. Bấm **Preview (dry run)** — liệt kê path, số file, dung lượng, danh sách path được bảo vệ. Không xoá gì.
3. Gõ chính xác `XOÁ <SCOPE>` (ví dụ `XOÁ TEMPORARY`) rồi bấm **Xoá có backup**.
4. Mọi path được copy sang `backups/cleanup-<timestamp>/` trước khi xoá. Audit ghi actor/scope/số path/backup path.

**Không bao giờ nằm trong plan:** `AGENTS.md`, `README.md`, `key.md`, `opencode.jsonc`, `.env*`, `assets/`, `remotion/src/`, `remotion/public/brand/`, `.opencode/`, `mcp/`, `news_engine/`, `scripts/`, `tools/`, `data/research/`, `data/scripts/`, `data/storyboards/`, `data/runtime/`, `output/`, `reports/`, `web/` (trừ `web/data/web/dashboard.sqlite*`), `docs/`.

Lưu ý: scope `dashboard` xoá file SQLite đang được server mở — nên dừng web (`npm run start`) trước khi execute nếu muốn tránh ghi đè sau khi xoá. Web không tự dừng.

## 9. Giới hạn hiện tại

- OpenCode HTTP API schema chưa xác minh → runner dùng CLI. Không gọi endpoint đoán.
- Cancel job chưa kill process (chỉ mark DB) để tránh gián đoạn render; process CLI có thể vẫn chạy đến hết.
- Script editor web read-only; chưa có diff/version UI (Phase 2).
- Safety check chưa có platform-specific TikTok adapter riêng (Phase 3).
- Chưa remote access (Phase 5).
- `key.md` chưa được OpenCode nhận diện là skill (không có frontmatter) — chờ quyết định người dùng.
