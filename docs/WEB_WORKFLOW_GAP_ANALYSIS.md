# Web Dashboard — Phân tích khoảng cách luồng (Phase 1)

Ngày: 2026-12-08 · Nguồn: source thực tế, không dùng tài liệu cũ làm sự thật.

## 1. Xác minh môi trường

| Hạng mục | Kết quả từ source/shell |
|---|---|
| Pwd | `/Users/duongdev/Desktop/yt/vietnam-news-starter` |
| Git | **Vẫn không phải Git repo** (`fatal: not a git repository`) |
| Backup | `backups/workflow-refactor-20261208-050626/` (9 file sẽ sửa) |
| Web server | `127.0.0.1:3100` PID 43207 (đang chạy) |
| OpenCode service | `127.0.0.1:49374` PID 10235 (đang chạy, auth bật) |
| Stack | Next.js 15 App Router, TS, SQLite `node:sqlite`, React 19 |
| Flag | `web/.env.local` → `YOUTUBE_ENABLED=true`; `defaultChannel()` = `youtube`; TikTok vẫn enabled |
| MCP youtube | `opencode.jsonc` `disabled: true` — web không bật |
| key.md | Không đọc nội dung trong audit này (theo yêu cầu). Không dùng `@key`. |

## 2. Đối chiếu lệnh tồn tại

15 command file có thật trong `.opencode/commands/`:
`scan-news`, `daily-pack`, `verify-news`, `research-candidates`, `verify-candidate`, `hold-candidate`, `approve-candidate`, `reject-candidate`, `write-news`, `youtube-safe-check`, `make-storyboard`, `review-video`, `render-video`, `cleanup-day`, `upgrade-visual-ticker`.

`web/lib/allowlist.ts` hiện chỉ có **13** workflow — **thiếu 2 command bảo trì** (`cleanup-day`, `upgrade-visual-ticker`). Không được chèn vào pipeline sản xuất; phải đưa vào registry nhóm Maintenance.

`/scan-news` theo command file có 3 mode hợp lệ `tiktok|youtube|rss` + rỗng (chỉ in help). `argPattern` hiện `/^(tiktok|youtube|rss)?$/` khớp đúng. **Scan mode ≠ destination channel** — source hiện đang gộp: UIOverview gửi `channel = scanMode==="tiktok" ? "tiktok" : "youtube"`, tức suy diễn sai (rss → youtube). Cần tách field.

## 3. Mapping Web action → CLI → artifact → gate → bước kế tiếp

| Web action hiện tại | CLI thật | Args/source | Input artifact | Output artifact | Approval gate | Bước kế tiếp |
|---|---|---|---|---|---|---|
| Overview "Quét tin" | `/scan-news <mode>` | `tiktok|youtube|rss` | ngày/kênh context | `data/scans/<date>/<mode>/{candidates.json,scan-report.md,sources.json,trending-topics.json}` | none | `/daily-pack` |
| Overview "Tạo daily pack" | `/daily-pack` | rỗng / brief | scan output | `data/research/daily-pack*.md` | none | `/research-candidates` hoặc chọn candidate |
| Research "Verify" | `/verify-candidate <id> [date]` | candidate_id | `data/research/<date>/candidates.json` | status_history trong file đó | **candidate** | `/approve-candidate` |
| Research "Hold/Reject" | `/hold-candidate`, `/reject-candidate` | candidate_id | candidates.json | status_history | **candidate** | dừng |
| Research "Approve" | `/approve-candidate <id> human-confirmed` | human confirm | candidates.json | `publication_status=approved` | **candidate** + HUMAN | `/write-news` |
| Script "Viết kịch bản" | `/write-news <topic>` | candidate/slug | hồ sơ research | `data/scripts/<slug>.md` | **script** | `/youtube-safe-check` |
| Safety "Chạy check" | `/youtube-safe-check <slug>` | slug | script/storyboard | `reports/youtube-safety/<date>/<video-id>.md` | none; GREEN/YELLOW/RED | `/make-storyboard` |
| Video storyboard | `/make-storyboard <slug>` | script đã duyệt | script + safety report | `data/storyboards/<slug>.json` | **storyboard** | `/review-video` |
| Video review | `/review-video <slug>` | storyboard/video | storyboard + script | báo cáo review | none | `/render-video` |
| Video render | `/render-video <slug> preview|production` | slug + mode | storyboard, safety, approval | `output/<date>/<slug>.mp4` | **render**, RED chặn, YELLOW watermark | đóng gói thủ công |
| Cleanup page | Web adapter riêng (dry-run + backup) | scope/date | path whitelist | backup + xoá | confirm phrase | — |

Command files xác nhận `/write-news` gọi skill safety, `/make-storyboard` và `/render-video` cũng gọi skill. Web **không được copy rule Markdown sang TS** — registry chỉ lưu metadata (mô tả, args pattern, gate), rule vẫn nằm ở command/agent/skill.

## 4. Điểm rời rạc trong source hiện tại

1. **Không có workflow session id.** DB `jobs` có `candidate_ids` nhưng không có `workflow_session_id`, `scan_mode`, `work_date`, `story_slug`, `output_paths`, `exit_code`, `command_preview`. Reload không giữ ngữ cảnh ngoài job ID.
2. **Channel/scan-mode gộp.** `defaultChannel()` = youtube, UI Overview tự maps mode→channel. Research/Script/Safety/Video/Channels hardcode `channel:"youtube"`; riêng scan TikTok gửi `tiktok`. Không có nơi nào lưu cả hai trường.
3. **State riêng mỗi trang.** Mỗi page tự fetch `/api/news`, `/api/library`, `/api/session`; click candidate không gắn vào context dùng chung; không có liên kết "quay về workspace với candidate đang chọn".
4. **Command bar chưa có.** Không có nơi gõ `/`, gợi ý command, preview cú pháp, lịch sử lệnh.
5. **Timeline chưa có.** Overview chỉ stat card + action buttons; không hiển thị bước nào xong/ready/waiting_approval/blocked/stale.
6. **Approval target mỏng.** `hasApproval(kind,target)` so đúng string; production render kiểm tra target = slug đầu args. Chưa gắn approval với script version/storyboard/safety report cụ thể.
7. **Output không được lưu lại từ log.** `jobs.output_path` luôn NULL; job thành công nhưng artifact panel phải tự đoán từ file system. Cần adapter "found_existing/unverified", không tự gán succeeded cho artifact.
8. **Cancel semantics.** `cancelJob()` chỉ UPDATE status + log ("cancel requested by admin"); process CLI có thể còn chạy. UI hiện chưa nói rõ điều này. Không kill process.
9. **Recovery.** `recoverStaleJobs()` mark failed sau 5 phút; `recoverOrphanJobs()` check `process.kill(pid,0)`. Hành vi này đúng và giữ lại.
10. **Duplicate/race.** `rateLimit` 20 job/phút nhưng chưa chặn double-click cùng context khi job trước còn running; cần guard theo `(session, workflow, args)`.
11. **CLI ngoài Dashboard.** Chưa có cơ chế phát hiện artifact tạo từ terminal; chỉ có read-only file listing. Phải hiển thị "Không theo dõi được process ngoài Dashboard" và chỉ attach sau xác nhận.
12. **Stale artifact.** Chưa so sánh thời gian artifact với job/script gốc; cần đánh dấu stale khi input thay đổi thay vì tự render lại.

## 5. Quyết định thiết kế

- **Không tạo route mới trùng.** Nâng cấp `/` (Overview) thành **Workflow Workspace/Command Center**. Giữ các page chuyên sâu nhưng dùng chung `workflow_session_id` qua query param/context.
- Thêm DB tables an toàn (CREATE IF NOT EXISTS + ALTER), **không reset DB**: `workflow_sessions`, `session_artifacts`, mở rộng `jobs` với các cột context.
- Command registry lấy từ `WORKFLOWS` + bổ sung 2 maintenance command, có `source: "command-file"` và `group: production|maintenance`; không hardcode danh sách rời rạc trong UI.
- Tách riêng `scanMode` và `channel` trong session + job. Preview command hiển thị đúng `/scan-news rss` và `destination channel = youtube` độc lập.
- Chế độ "Tiếp tục đến checkpoint" chạy tuần tự từng job CLI thật (mỗi job có log riêng), dừng ngay khi gặp approval/RED/YELLOW/error/lock. Không tự approve.
- Console giữ polling 2–3s (đủ ổn định), phân biệt stdout/stderr/system, copy log đã redact, link output thật.
- Không chạy render/TTS/Playwright trong nghiệm thu; chỉ scan nhẹ nếu cần và báo trước rõ command/args/date/output.

## 6. Phase 1 kết luận

Đủ điều kiện chuyển Phase 2 (session model + registry) và Phase 3 (UI). Không có thay đổi code nào trong Phase 1 ngoài backup.
