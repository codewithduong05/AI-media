# MẮT KỂ MEDIA — Web Dashboard Audit (Phase 0)

- Ngày audit: 2026-12-08
- Repository: `/Users/duongdev/Desktop/yt/vietnam-news-starter`
- Phạm vi: khảo sát hiện trạng, **không thay đổi pipeline cũ**
- Trạng thái: Phase 0 hoàn tất

## 1. Kiểm tra nền tảng

| Hạng mục | Kết quả thực tế |
|---|---|
| `pwd` | `/Users/duongdev/Desktop/yt/vietnam-news-starter` |
| Git | **Kh phải Git repo** (`fatal: not a git repository`). Không có `git status`, không có checkpoint Git. |
| Checkpoint | Đã tạo backup thủ công tại `backups/web-dashboard-2026-12-08/` (có `opencode.jsonc.bak`, `key.md.bak`) trước khi chạm file. |
| Node | `v22.18.0`, npm `11.21.3` |
| Python | `3.12.11`, `uv 0.13.9` |
| OpenCode CLI | `v2.4.5` |
| RAM | Máy 8GB theo yêu cầu. `vm_stat` đọc được bằng quyền user. Không kill process, không purge RAM. |

### Lưu ý môi trường trong phiên audit
Shell tool bị rơi PATH trong một số lệnh (lỗi `command not found: curl/ls/head` dù lệnh trước đó chạy tốt). Đã xử lý bằng `/usr/bin/python3` với đường dẫn tuyệt đối. Không ảnh hưởng tới mã nguồn, nhưng cần lưu ý khi viết runbook.

## 2. Quy tắc dự án

### `AGENTS.md`
- Có thật, 72 dòng, đầy đủ 4 nhóm quy tắc: báo chí, kịch bản, Dark Newsroom, Global News Desk, Investigation Desk, YouTube Safety, vận hành.
- Giữ nguyên. Web Dashboard phải đọc và tuân thủ, không thay thế.

### `key.md` — phát hiện quan trọng
- Có thật, **65 byte, 3 dòng**, **không có YAML frontmatter**.
- Nội dung gồm một giá trị giống credential và một lệnh `opencode mcp auth context7`.
- **Không phải skill hợp lệ theo cấu trúc** `.opencode/skills/<id>/SKILL.md` hay file skill có frontmatter. OpenCode không thể nhận diện `key` làm skill ID từ file này.
- Theo yêu cầu: **giữ nguyên file, không tự sửa nội dung quy tắc**. Đã backup. Khuyến nghị (chờ xác nhận người dùng): tách credential sang env/secret store và tạo skill riêng có frontmatter nếu muốn dùng `@key`. Không tự thực hiện trong Phase 0.

### Skill thực tế đang có
- `.opencode/skills/social-listening/SKILL.md` — frontmatter hợp lệ.
- `.opencode/skills/youtube-editorial-safety/SKILL.md` — frontmatter hợp lệ.
- Global `~/.config/opencode/skills/` có bộ Firecrawl skill (đã cài sẵn).
- **Không có skill ID `key`** trong danh sách skill đã cài.

## 3. OpenCode

| Hạng mục | Kết quả |
|---|---|
| Config dự án | `opencode.jsonc` (tồn tại; user prompt ghi `opencode.json` — tên thực tế là `.jsonc`) |
| Model trong config | `ollama/qwen-news` |
| Default agent | `mat-ke-media` |
| Agent files | 7 agent có thật: `mat-ke-media`, `news-researcher`, `fact-checker`, `scriptwriter`, `motion-director`, `mcp-doctor`, `qa-reviewer` (kèm các file `.bak`) |
| Commands | 14 command có thật, khớp pipeline: `scan-news`, `daily-pack`, `verify-news`, `research-candidates`, `verify-candidate`, `hold-candidate`, `approve-candidate`, `reject-candidate`, `write-news`, `youtube-safe-check`, `make-storyboard`, `review-video`, `render-video`, `cleanup-day`, `upgrade-visual-ticker` |
| Server | Có sẵn process `opencode serve --service` (PID 10235), bind **127.0.0.1:49374** |
| `/doc` | HTTP 200, trả Swagger UI HTML |
| `/openapi.json`, `/api` | HTTP **401 Unauthorized** khi không có auth → auth đang bật |
| Service auth | `~/.config/opencode/service.json` có khóa `password` (giá trị đã đọc nhưng **không ghi vào audit, log hay frontend**) |
| Spec API | Thử `/openapi.json`, `/api/openapi.json`, `/doc/openapi.json`, `/swagger.json` và nhiều header auth variant: không lấy được JSON schema thật (SPA fallback hoặc 401). **Chưa xác minh được schema/header chính thức** — không tự tạo endpoint, không đoán. |

### Quyết định kiến trúc từ audit
- Web UI **không gọi OpenCode trực tiếp**. Chỉ Backend/Local Runner gọi tới `127.0.0.1:49374` với auth từ env/file cục bộ.
- Phase 1 sẽ dùng **Adapter cô lập** cho OpenCode client: nếu schema chưa xác minh, runner vẫn có thể chạy CLI allowlist (`opencode run` / command đã có) và ghi log thật. Không mô phỏng thành công.
- Không public OpenCode port ra Internet.

## 4. MCP

### Cấu hình thực tế trong `opencode.jsonc` (tên + transport, không in secret)
| Server | Transport | Ghi chú |
|---|---|---|
| `rss-vietnam` | local, `uv run --project ./mcp/rss python ./mcp/rss/server.py` | Có thư mục `mcp/rss/`, `server.py`, `international.py`, `pyproject.toml`, `.venv` |
| `fetch` | local, `uvx mcp-server-fetch` | |
| `playwright` | local, `npx @playwright/mcp --headless` | `disabled: true` |
| `context7` | remote OAuth URL | |
| `openverse` | local `npx @mcp/openverse` | `enabled: true`; snapshot người dùng báo **Error** |
| `firecrawl` | local `npx firecrawl-mcp@3` | `enabled: true`; **có credential plaintext trong config** (xem mục 8) |
| `youtube` | local `npx youtube-mcp-server` | `disabled: true` |
| `news-images` | local `node tools/news-images-mcp/server.mjs` | Tool tồn tại (`tools/`) |
| `exa`, `tinyfish` | remote | |
| `duckduckgo` | local `uvx duckduckgo-mcp-server` | |

### Đối chiếu snapshot người dùng
- Connected (theo user): context7, ddg-search, duckduckgo, exa, fetch, firecrawl, free-search, news-images, rss-vietnam, tinyfish.
- Error: openverse. Disabled: playwright, youtube.
- **Config dự án chỉ định nghĩa một phần** (không có `ddg-search`, `free-search` trong `opencode.jsonc`; có thể đến từ config global). **Không coi snapshot là realtime.**
- Không có health endpoint MCP được xác minh. Dashboard sẽ hiển thị `Unknown/Not checked` cho trạng thái chưa kiểm tra, phân biệt local/remote, không tự đoán.

## 5. Pipeline & dữ liệu hiện hữu

### Pipeline (đã xác minh trong command files)
`/scan-news` → `/daily-pack` → `/verify-news` → `/write-news` → `/youtube-safe-check` → `/make-storyboard` → `/review-video` → `/render-video`, cộng `/research-candidates` và 4 lệnh trạng thái candidate.
- `/scan-news` có 3 mode: `tiktok`, `youtube`, `rss`; mode khác chỉ in hướng dẫn, không quét.
- Render command dùng `npx remotion render ... --concurrency=1 --browser-executable="Brave..."`.
- `/approve-candidate` và `/render-video` có điều kiện duyệt rõ;RED chặn production, YELLOW chỉ preview `REVIEW ONLY`.

### Dữ liệu
- `data/research/YYYY-MM-DD/candidates.json`: nhiều ngày, schema có `candidates[]`, mỗi candidate có 16 field kể trên, kèm `status_history`.
- `data/scripts/*.md`, `data/storyboards/*.json`, `data/runtime/*.json`, `reports/youtube-safety/YYYY-MM-DD/*.md`, `output/**/*.mp4` — đều có thật.
- `scripts/investigation_desk.py` từ chối ghi đè và ghi `status_history`.
- Ticker: `news_engine/ticker_builder.py`, `ticker_cache.py` (TTL theo provider), `scripts/qa_ticker.py` — tách biệt API/MCP lúc render.

### Remotion
- `remotion/package.json`: React 18, Remotion 4, scripts `studio`, `render:demo --concurrency=1`.
- `src/index.ts`, `Root.tsx`, `NewsVideo.tsx`, `StoryboardVideo.tsx`, `KaraokeSubtitle.tsx`, `BrandWatermark.tsx`, `TickerDemo.tsx`.
- Logo gốc `assets/logo/logo.png`; bản copy ở `remotion/public/brand/`. Không vẽ lại.

## 6. Kết luận Phase 0

**Có thể triển khai Phase 1 local** với điều kiện:
1. Không đụng pipeline cũ; web là lớp điều khiển tách biệt.
2. Không đọc/ghi secret từ frontend; mọi auth nằm ở Backend/Local Runner.
3. Không tự bật `playwright`, `youtube`, `openverse`, không tự đổi model/router/TTS/render.
4. OpenCode client đi qua adapter, có bước xác minh schema/auth trước khi gọi parse response.
5. Mọi workflow nặng (scan/fetch/render) tuần tự, render concurrency 1, có lock.

**Blocker cần xác minh thêm (không chặn Phase 1 skeleton):**
- Auth scheme/OpenAPI thật của OpenCode v2 service để gọi API thay vì CLI.
- Quyết định của người dùng về việc tách credential khỏi `key.md` và `opencode.jsonc`.

## 7. File đã tạo trong Phase 0
- `docs/WEB_DASHBOARD_AUDIT.md` (file này)
- `backups/web-dashboard-2026-12-08/opencode.jsonc.bak`
- `backups/web-dashboard-2026-12-08/key.md.bak`

**Không file nào trong pipeline cũ bị sửa.**

---

## Cập nhật sau Phase 1 (2026-12-08)

- Đã xây Web MVP local trong `web/` (Next.js 15 App Router, TypeScript, SQLite built-in `node:sqlite`). Không thay pipeline/agent/command/MCP cũ.
- Backend/Local Runner verify: auth session + CSRF, allowlist workflow, path guard, redact, audit log, render lock.
- Workflow scan thật `/scan-news rss` chạy tới `succeeded` qua API; output nằm ở `data/scans/2026-12-08/rss/candidates-2.json` (không ghi đè `candidates.json` cũ).
- Web bind `127.0.0.1:3100`; OpenCode vẫn bind `127.0.0.1:49374`; không public port nào.
- **Chưa tự xóa/sửa credential** trong `opencode.jsonc` và `key.md` — chờ người dùng xác nhận. Web/docs/source code không chứa literal credential. Chi tiết: `docs/WEB_DASHBOARD_TEST_RESULTS.md`.
- Theo yêu cầu mới: ưu tiên **YouTube trước**, TikTok vẫn active song song; `YOUTUBE_ENABLED=true`, MCP `youtube` giữ disabled. Scan YouTube thật chạy `succeeded`. Toàn bộ file ngày 2026-12-08 đã backup rồi xoá — xem `docs/WEB_DASHBOARD_CLEANUP-2026-12-08.md`.
