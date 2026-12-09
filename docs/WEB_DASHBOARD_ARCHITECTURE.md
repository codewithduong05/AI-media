# MẮT KỂ MEDIA — Web Dashboard Architecture

Phiên bản: 2026-12-08 · Phase 1 (local MVP)

## 1. Nguyên tắc kiến trúc

```
Browser (UI)
   │  HTTPS/local HTTP + session cookie + CSRF
   ▼
Next.js App Router (Backend/API)  ── web/app/api/**
   │  allowlist + path guard + audit + rate limit
   ▼
Local Runner (trong cùng process Next.js server) ── web/lib/runner.ts
   │  spawn: opencode run --auto --archived /<command> <args>
   ▼
OpenCode CLI/Server (existing, 127.0.0.1:49374)
   │  agents + commands + MCP
   ▼
RSS/Search/Fetch/Remotion/TTS/scripts (hiện hữu)
```

- **Web không gọi MCP trực tiếp.** MCP chỉ do OpenCode dùng.
- **Không public OpenCode port.** Chỉ Backend/Local Runner được phép gọi.
- **Không arbitrary shell.** Chỉ workflow nằm trong `WORKFLOWS` allowlist.
- **Không tự publish.** Mọi output nằm trong `output/`.
- **Không thay pipeline cũ.** Web là lớp điều khiển, CLI vẫn chạy độc lập như trước.

## 2. Lớp và file chính

| Lớp | File | Vai trò |
|---|---|---|
| UI | `web/app/(dashboard)/**`, `web/components/Shell.tsx` | Overview, News Desk, Research, Script, Safety, Video, Channels, Jobs, System |
| API | `web/app/api/**` | auth, session, jobs, logs, cancel, news, library, file, media, system, approvals |
| Auth | `web/lib/auth.ts` | HMAC-SHA256 session, scrypt password, CSRF cookie, rate limit |
| DB | `web/lib/db.ts` | SQLite built-in (`node:sqlite`), jobs/logs/audit/approvals/settings |
| Allowlist | `web/lib/allowlist.ts` | workflow whitelist, channel flag, path guard, redact |
| Runner | `web/lib/runner.ts` | spawn CLI, lock, resource check, cancel (DB-only) |
| News adapter | `web/lib/news.ts` | đọc `data/research/**`, scripts, storyboards, videos, safety reports |
| System adapter | `web/lib/system.ts` | đọc `opencode.jsonc` (tên/transport), probe port, snapshot MCP user |
| Cleanup adapter | `web/lib/cleanup.ts` | dry-run plan theo 4 scope, path bảo vệ, backup trước xoá, audit |

## 3. Authentication & authorization

- Single-admin. Password hash `scrypt:salt:digest` lưu trong SQLite (`settings.admin_password_hash`), không plaintext.
- Lần đầu đăng nhập đặt mật khẩu ≥ 12 ký tự.
- Session cookie `mk_session` = `base64url(payload).base64url(HMAC-SHA256)`; HttpOnly, SameSite=Lax; `Secure` chỉ khi `COOKIE_SECURE=true`.
- CSRF cookie `mk_csrf` (readable bởi client) và mọi mutation bắt buộc gửi giá trị này.
- `requireUser()` cho mọi API trừ `/api/session` và `/api/auth/login`.
- Rate limit: login 10/phút/IP, job 20/phút/admin.
- Audit log cho login, logout, job_started, job_rejected, approval, cancel.

## 4. Job lifecycle

`queued → running → succeeded | failed | cancelled | blocked`

- Mỗi job có `id`, `workflow`, `channel`, `args`, `requested_by`, timestamp, `output_path`, `error`, `candidate_ids`.
- Log ghi timestamp + level, mọi secret bị `redact()` trước khi lưu.
- Cancel an toàn: chỉ đổi status DB + ghi log; **không kill process hiện tại** (tránh gián đoạn render).
- Heavy workflow (verify, research, write, storyboard, review, render) bị chặn khi đang có job running.
- Render: `renderLock` riêng, concurrency=1, resource check bằng `vm_stat` trước khi render.

### Approval gates
| Workflow | Yêu cầu |
|---|---|
| `verify/hold/approve/reject-candidate` | approval `candidate` + approve cần `human-confirmed` |
| `write-news` | approval `script` |
| `make-storyboard` | approval `storyboard` |
| `render-video` | approval `render`; production cần target approval khớp slug |

Web **không tự approve**. UI approve dùng `window.confirm` + flag `human-confirmed`, ghi audit.

## 5. Channel model

- `youtube`: **kênh mặc định hiện tại**, `YOUTUBE_ENABLED=true`, Shorts 9:16 + landscape 16:9 experimental (chưa QA production), dùng đầy đủ `youtube-editorial-safety` (10 vị trí). MCP `youtube` vẫn giữ disabled; web không tự bật.
- `tiktok`: vẫn **active song song**, 9:16, preset render hiện hữu; chưa làm platform-specific safety adapter riêng.
- `defaultChannel()` trả `youtube`; API jobs dùng kênh này khi client không truyền.
- Không gọi API TikTok/YouTube. Đóng gói file trong `output/` để đăng thủ công.

## 6. Safety & ticker

- Safety adapter dùng skill `youtube-editorial-safety` qua command `/youtube-safe-check`; 10 vị trí check riêng.
- RED → chặn production render; YELLOW → chỉ preview `REVIEW ONLY`; GREEN → vẫn cần duyệt.
- TikTok safety là adapter riêng trong thiết kế; giai đoạn này dùng chung editorial/copyright guard, **không tuyên bố** YouTube safety tự động bảo đảm TikTok.
- Ticker snapshot được tạo trước render bởi `news_engine/ticker_builder.py`; Remotion không gọi network lúc render. Thiếu dữ liệu hợp lệ → tắt ticker.

## 7. Bảo mật

- Frontend không chứa API key/token/password. Mọi secret nằm ở env phía server hoặc OpenCode auth store.
- `safeRelativePath()` chỉ cho `output/`, `data/`, `reports/`; chặn path traversal và absolute path.
- `/api/file` giới hạn 512KB text; `/api/media` streamRange cho MP4, `Cache-Control: private, no-store`.
- Security headers: nosniff, DENY frame, no-referrer, Permissions-Policy.
- **Phát hiện tồn dư cần xử lý có xác nhận:** `opencode.jsonc` có Firecrawl key plaintext và `key.md` có credential. Đã backup; chưa tự xóa.

## 8. Quyết định OpenCode API

OpenCode v2.4.5 service chạy với auth (401 khi không có header). `/doc` là Swagger UI nhưng JSON spec không truy cập được bằng các path/header đã thử. Do đó runner dùng **CLI allowlist là execution path đã xác minh**. Không tự tạo endpoint không tồn tại. Khi có schema chính thức, chỉ thay adapter trong `web/lib/runner.ts`, không đụng UI/API contract.

## 9. Từ xa (Phase 5, chưa làm)

Thiết kế: backend public có auth/TLS → outbound connection tới Local Runner → OpenCode local. Không port-forward OpenCode/MCP. Chưa triển khai khi chưa xác nhận.
