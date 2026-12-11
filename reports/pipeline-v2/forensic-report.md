# Báo cáo năng chính (forensic) — Pipeline V2, MẮT KỂ MEDIA

**Ngày báo cáo:** 2026-12-10  
**Khu vực:** Dashboard, job runner, OpenCode CLI, command parser, DB, MCP  
**Mục tiêu:** Chẩn đoán tại sao 3 job gần nhất báo `succeeded` nhưng cột Output/Error trên dashboard hiển thị `"-"`. Không suy đoán; chỉ nêu bằng chứng từ DB, log job, mã nguồn runner/parser/API.

---

## 1. Tóm tắt kết quả chẩn đoán

| Vấn đề | Kết quả |
|--------|---------|
| 3 job gần nhất trạng thái | `succeeded` (exit code CLI = 0) |
| Cột `output_path` trên DB | `NULL` ở cả 3 job → dashboard render `"-"` |
| Cột `error` trên DB | `NULL` ở cả 3 job → dashboard render `"-"` |
| Log job có nội dung thực | Có — OpenCode CLI đã ghi log đầy đủ vào bảng `job_logs`, nhưng log **không được cấu trúc lại** thành `output_path` / `error` / artifact manifest |
| Nguyên nhân gốc | `runner.ts` coi `exit code === 0` của OpenCode CLI là "job thành công" và dừng lại. Không thu thập artifact đầu ra, không kiểm tra file tồn tại/không rỗng, không kiểm tra schema, không ghi vào `session_artifacts`. Do đó DB không biết đường dẫn đầu ra, dashboard không có gì để hiển thị. |
| Pipeline V1 | Bảng `pipeline_runs` / `pipeline_children` **trống**. API `/api/pipeline` trả `503 PIPELINE_V1_DISABLED_UNSAFE_GATES`. V1 đã bị khóa, không liên quan đến lỗi 3 job này. |
| MCP | `rss-vietnam` được cấu hình nhưng trong lượt chạy `scan-news` (job `job_mxgjbb6b_5gho0g`) **tất cả tool đều timeout** (`Request timed out`). Trạng thái MCP trên dashboard là snapshot cứng (`system.ts`), **không phải health check realtime**. Không mặc định MCP nào hoạt động. |

**Kết luận:** "succeeded nhưng Output/Error = -" không phải lỗi CLI hay OpenCode. Là lỗi thiết kế runner: thành công được định nghĩa chỉ là "proses kết thúc mã 0", không kèm ràng buộc đầu ra. Ba job này thực sự đã tạo file artifact (xem phần 3), nhưng runner không ghi lại đường dẫn đó.

---

## 2. Chi tiết 3 job báo lỗi/hiển thị "-"

Lấy từ bảng `jobs` và `job_logs` trong `web/data/web/dashboard.sqlite`.

### Job 1 — `/scan-news youtube`

| Trường | Giá trị |
|--------|---------|
| `job_id` | `job_mxgjbb6b_5gho0g` |
| Workflow / lệnh | `scan-news` → `opencode run --auto --archived /scan-news youtube` |
| Channel | `youtube` |
| Tham số (args) | `youtube` |
| `requested_by` | `admin` |
| Bắt đầu (`started_at`) | `2026-12-09T19:42:06.421Z` |
| Kết thúc (`finished_at`) | `2026-12-09T19:48:54.678Z` |
| Thời gian xử lý | ~6 phút 48 giây |
| `exit_code` | `0` (ghi trong log: `runner finished successfully`) |
| Trạng thái cuối | `succeeded` |
| `output_path` | `NULL` → dashboard: `-` |
| `error` | `NULL` → dashboard: `-` |
| PID | `69065` |
| Session | `NULL` (không gán `workflow_session_id` lúc chạy qua Overview) |

**Artifact thực tế đã tạo** (xem log, không phải từ DB):  
`data/scans/2026-12-10/youtube/candidates.json` (10 ứng viên), `scan-report.md`, `trending-topics.json`, `sources.json`, `raw-youtube-20261210.json`.  
Log ghi rõ: **"Files mới (không ghi đè)"** và liệt kê đường dẫn. Nhưng đường dẫn này không bao giờ được ghi vào `jobs.output_path` hay `session_artifacts`.

**Vấn đề MCP trong job này:** log dòng 5929 ghi `rss-vietnam` **mọi tool đều Request timed out** (4× `get_youtube_channel_videos`, 3× `get_latest_news`, `get_global_trending`, `get_world_news`). Scan chạy bằng phương án dự phòng (`free-search.fetch` đọc trực tiếp 5 feed YouTube công khai). MCP không healthy, nhưng job vẫn `succeeded` vì runner không hỏi MCP.

### Job 2 — `/daily-pack`

| Trường | Giá trị |
|--------|---------|
| `job_id` | `job_mxgjnm1i_l4qrvg` |
| Workflow / lệnh | `daily-pack` → `opencode run --auto --archived /daily-pack` |
| Channel | `youtube` |
| Tham số (args) | `(trống)` |
| `requested_by` | `admin` |
| Bắt đầu | `2026-12-09T19:51:40.375Z` |
| Kết thúc | `2026-12-09T19:54:41.263Z` |
| Thời gian xử lý | ~3 phút 1 giây |
| `exit_code` | `0` |
| Trạng thái cuối | `succeeded` |
| `output_path` | `NULL` → dashboard: `-` |
| `error` | `NULL` → dashboard: `-` |
| PID | `74691` |
| Session | `NULL` |

**Artifact thực tế:** `data/research/daily-pack-2026-12-10.md` (đã tạo mới, không ghi đè). Log job chứa toàn bộ nội dung gói tin (2 đề tài: VN–Tajikistan, UK cyber action plan). Đường dẫn không được ghi vào DB.

### Job 3 — `/research-candidates`

| Trường | Giá trị |
|--------|---------|
| `job_id` | `job_mxgjyvbf_pqkece` |
| Workflow / lệnh | `research-candidates` → `opencode run --auto --archived /research-candidates` |
| Channel | `youtube` |
| Tham số (args) | `(trống)` |
| `requested_by` | `admin` |
| Bắt đầu | `2026-12-09T20:00:25.612Z` |
| Kết thúc | `2026-12-09T20:05:30.440Z` |
| Thời gian xử lý | ~5 phút 5 giây |
| `exit_code` | `0` |
| Trạng thái cuối | `succeeded` |
| `output_path` | `NULL` → dashboard: `-` |
| `error` | `NULL` → dashboard: `-` |
| PID | `81179` |
| Session | `NULL` |

**Artifact thực tế:**  
- `data/research/2026-12-10/candidates.json` (9 ứng viên, đủ 13 trường + `status_history`, file mới không ghi đè ngày 08/12)  
- `data/research/research-report-2026-12-10.md`  
- `tmp/research-candidates-2026-12-10.json` (input trung gian)  
Log ghi rõ `**OUTPUT FILES:**` và `**EVIDENCE:**` nhưng không ghi vào DB.

**Lưu ý chất lượng dữ liệu trong job 3:**  
- `SN20261210-YO-vn-tajikistan` đánh dấu `verification_status = confirmed` nhưng `independent_origin_count = 0` (chỉ 1 nguồn chính thức VNA; VOV/VTV24 là đăng lại cùng văn bản → wire_derived, không cộng nguồn độc lập). The_quy tắc AGENTS.md yêu cầu `confirmed` phải có "nguồn chính thức + ít nhất một báo độc lập". → **vi phạm hợp đồng dữ liệu**, thấy trong phần 4.

---

## 3. Đối chiếu thành phần

| Thành phần | Đường dẫn | Vai trò trong lỗi | Tình trạng xác minh |
|------------|-----------|-------------------|---------------------|
| DB | `web/data/web/dashboard.sqlite` | Bảng `jobs` cột `output_path`/`error` đều NULL; bảng `pipeline_runs`/`pipeline_children` trống | Xem bằng SQL (phần 2) |
| Job runner | `web/lib/runner.ts` (`executeJob`) | Chỉ branch `finished.code === 0` → `status='succeeded'`; không thu thập artifact, không xác nhận output tồn tại/không rỗng, không ghi `session_artifacts` | Đọc mã nguồn |
| OpenCode CLI | `opencode run --auto --archived <command>` | Đã chạy thành công, in output ra stdout, runner ghi vào `job_logs` nhưng không parse | Xem log job |
| Command parser | `web/lib/allowlist.ts` (`validateWorkflow`) | Chỉ kiểm tra workflow nằm allowlist + args khớp pattern; không kiểm tra artifact đầu ra | Đọc mã nguồn |
| Dashboard API | `web/app/api/jobs/route.ts` | Trả các cột `output_path`, `error` trực tiếp từ DB → NULL hiển thị `"-"` | Đọc mã nguồn |
| Dashboard UI | `web/app/(dashboard)/page.tsx` | Hiển thị `detail.output_path` và `error`; NULL render `"-"` | Đọc mã nguồn |

---

## 4. Vấn đề hợp đồng dữ liệu (data contract) phát hiện thêm

Dùng cho Phase 2 (audit) và Phase 4 (quality gate).

1. **`output_path` không ghi** sau mỗi job → dashboard không biết artifact nào là đầu ra chính thức. Phải sửa ở Phase 3.
2. **Không kiểm tra output tồn tại / không rỗng / schema hợp lệ** → một job `succeeded` có thể không tạo artifact. Sửa ở Phase 3.
3. **`vn-tajikistan`** được đánh dấu `confirmed` với `independent_origin_count = 0` (chỉ nguồn chính thức, không có báo độc lập). Rule AGENTS.md: `confirmed` = nguồn chính thức + ít nhất 1 báo độc lập. → Ứng viên này **không đủ điều kiện confirmed** theo quy tắc, nhưng đã bị promoted. Không tự chuyển thành kịch bản trước khiduyệt.
4. **MCP `rss-vietnam` timeout toàn bộ** trong lượt scan, nhưng dashboard hiển thị `status: unknown` (snapshot) chứ không phải kết quả health check thực. Phải gọi `validate_feed_health` trước khi dựa vào RSS.

---

## 5. Khẳng định và hạn chế

- Không suy đoán nguyên nhân: nguyên nhân được dẫn trực tiếp từ mã `runner.ts` và nội dung `job_logs`.
- Không khởi động lại hay purge RAM, không tắt process nào.
- Pipeline V1 stays disabled (read-only history). Không bật lại.
- Ba job này đã tạo artifact thật trên filesystem; lỗi chỉ là **không ghi lại artifact vào DB/dashboard**, không phải lỗi sinh nội dung.

---

## 6. Khuyến nghị ngắn hạn (đầu vào cho Phase 3)

1. Sửa `runner.ts`: sau khi CLI close code 0, quét stdout/artifact, xác nhận file đầu ra tồn tại + không rỗng, tính sha256, ghi `output_path` + ghi vào `session_artifacts`; nếu thiếu → đánh dấu `failed` kèm lỗi cụ thể.
2. Thêm bảng `pipeline_v2_stages` / `pipeline_v2_artifacts` để theo dõi từng stage và artifact đầu vào/đầu ra (DB migration).
3. Không coi `exit code 0` là đủ; job thành công cần đủ 5 điều kiện (exit 0, output tồn tại, output không rỗng, schema hợp lệ, artifact trong manifest).
4. Health-check MCP thật (`validate_feed_health`) thay vì dùng snapshot cứng; hiển thị `unknown` cho MCP chưa kiểm tra.

---
*Nguồn bằng chứng: `web/data/web/dashboard.sqlite` (bảng jobs, job_logs), `web/lib/runner.ts`, `web/lib/allowlist.ts`, `web/app/api/jobs/route.ts`, `web/app/(dashboard)/page.tsx`, nội dung log job `job_mxgjbb6b_5gho0g`, `job_mxgjnm1i_l4qrvg`, `job_mxgjyvbf_pqkece`. Không tự chế số liệu, URL hoặc mốc thời gian.*
