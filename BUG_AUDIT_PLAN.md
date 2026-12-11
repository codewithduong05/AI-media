# BUG_AUDIT_PLAN.md

- **Ngày audit:** 2026-12-11
- **Vai trò:** Software Architect (read-only)
- **Phạm vi đã quét:** `mcp/rss/`, `news_engine/`, `scripts/`, `remotion/src/`, `tools/news-images-mcp/`, `web/` (app, lib, components, tests), `tests/`, `.opencode/commands/`, `opencode.jsonc`, cấu hình build.
- **Loại trừ:** `node_modules/`, `.venv/`, `web/.next/`, `backups/`, `output/`, `data/` (dữ liệu sinh ra), `tmp/`, `reports/` (trừ khi được nội dung nguồn tham chiếu tới).
- **Nguyên tắc:** tài liệu này **không sửa code**. Mọi kết luận đều gắn `file:dòng`. Khi một lỗi chỉ xảy ra trong điều kiện biên, nó được ghi là *(latent)* thay vì khẳng định đang gây lỗi mỗi lần chạy.
- **Đã kiểm chứng trong phiên này:** `python3 -m py_compile` toàn bộ file `.py` lõi (PASS), `cd web && npx tsc --noEmit` (PASS), `cd web && npx vitest run` (17 test PASS). Không chạy render Remotion/TTS vì giới hạn RAM 8GB và không cần để kết luận từ mã nguồn.

**Cách quy ưu tiên (diễn giải yêu cầu):**
- **P0** — làm chết chương trình/không chạy được, treo request vô hạn, mất dữ liệu, hoặc sự cố bảo mật có thể chặn vận hành (rò rỉ credential đang active).
- **P1** — chương trình vẫn chạy nhưng kết quả sai, quyết định biên tập sai, hoặc một tính năng cốt lõi bị chặn.
- **P2** — hiệu năng, rò rỉ tài nguyên nhỏ, khả năng bảo trì, portability, dead code.

---

## 1. Kiến trúc & Luồng dữ liệu (Data Flow)

### 1.1 Sơ đồ tổng quát

```
Nguồn bên ngoài
├─ Google News RSS (VN) + 21 feed quốc tế ──► MCP rss-vietnam
│                                             (mcp/rss/server.py + international.py)
├─ TikTok / YouTube / social công khai ─────► agent thu thập thô (social-listening skill)
├─ YouTube Analytics CSV xuất tay ──────────► scripts/youtube_analytics_audit.py
└─ WeatherAPI / bảng giá vàng-xăng ────────► news_engine/*_provider.py

        ▼
data/scans/<ngày>/<mode>/            scripts/social_scan.py gom trùng + chấm điểm
  candidates.json · scan-report.md
  sources.json · trending-topics.json
        │  /research-candidates → /verify-candidate
        ▼
data/research/<ngày>/candidates.json  ◄── scripts/investigation_desk.py
  (13 trường/candidate + status_history; nguyên tắc không ghi đè)
        │  /write-news
        ▼
data/scripts/<slug>.md ──► scripts/youtube_safety.py ──► reports/youtube-safety/<ngày>/<video-id>.md
        │  /make-storyboard
        ▼
data/storyboards/<slug>.json
        │  /make-storyboard → gen_voice_storyboard.py → scripts/tts-nam.sh (VieNeu-TTS)
        ▼
output/audio/<ngày>/<slug>/voice.wav + voice.json (word timings thật)
        │  scripts/make_voiced_props.py
        ▼
data/runtime/<slug>-voiced.json  (+ data/ticker/<ngày>/<story>.json từ news_engine/ticker_builder.py)
        │
        ▼
Remotion: remotion/src/Root.tsx
  ├─ StoryboardVideo.tsx           (9:16)
  └─ LandscapeStoryboardVideo.tsx  (16:9 experimental)
        ▼
output/<ngày>/*.mp4  → người duyệt → tự đăng (hệ thống không tự đăng)
```

### 1.2 Control plane (Web Dashboard)

```
web/ (Next.js 15 App Router)
├─ app/(dashboard)/*        UI: Overview, News, Research, Script, Safety, Video, Channels, Jobs, System, Cleanup
├─ app/api/*                Route handlers (jobs, approvals, pipeline, cleanup, file, media, news, library, session, system, auth)
├─ lib/allowlist.ts         Allowlist workflow + arg pattern + path guard + redact secret
├─ lib/auth.ts              Session HMAC cookie (8h) + CSRF + rate limit + scrypt admin password
├─ lib/runner.ts            Queue job trong SQLite → spawn `opencode run --auto --archived /<workflow> <args>`
├─ lib/db.ts                node:sqlite tại web/data/web/dashboard.sqlite (jobs, logs, approvals, sessions, artifacts…)
└─ lib/cleanup.ts           Dry-run + backup rồi xoá dữ liệu sinh ra (không đụng path bảo vệ)
        │
        ▼
opencode CLI ──► .opencode/commands/*.md ──► cùng pipeline Python/Remotion ở trên
```

### 1.3 Các file đóng vai trò cốt lõi

| Tầng | File | Vai trò |
|---|---|---|
| Thu thập tin | `mcp/rss/server.py` | 13 tool RSS MCP (VN + quốc tế), health check |
| Chuẩn hoá tin | `mcp/rss/international.py` | parse feed, topic, relevance, dedupe, brief |
| Social scan | `scripts/social_scan.py` | gom event, chấm điểm, đối chiếu research cũ, xuất scan files |
| Research Desk | `scripts/investigation_desk.py` | Store candidate theo ngày, validate 13 trường, status_history |
| Kiểm chứng | `.opencode/agents/fact-checker.md` + `data/research/` | Quy trình, không phải code |
| Kịch bản | `.opencode/agents/scriptwriter.md` | Viết `data/scripts/<slug>.md` |
| Safety | `scripts/youtube_safety.py` | 10 vị trí, lexicon, advertiser-friendly, copyright, AI disclosure, originality |
| TTS / timing | `scripts/gen_voice_storyboard.py` + `scripts/tts-nam.sh` | Tạo audio thật và word timestamps |
| Props runtime | `scripts/make_voiced_props.py` | Ghép storyboard + voice.json + ticker snapshot |
| Ticker | `news_engine/ticker_builder.py` + `ticker_cache.py` + providers | Đóng băng dữ liệu trước render |
| Render | `remotion/src/Root.tsx`, `StoryboardVideo.tsx`, `KaraokeSubtitle.tsx`, `ticker/*` | Dựng hình, phụ đề, ticker |
| Điều phối web | `web/lib/runner.ts`, `db.ts`, `allowlist.ts`, `auth.ts` | Queue job, DB, allowlist, phiên đăng nhập |
| API chính | `web/app/api/jobs/route.ts`, `approvals/route.ts` | Cổng chạy workflow và cổng duyệt |

### 1.4 Hợp đồng dữ liệu chính

- **Scan candidate:** `event_id`, `title`, `category`, `platforms[]`, `source_urls[]`, `original_source`, `discovered_at`, `published_at`, `engagement_metrics`, `trend_evidence[]`, `corroboration`, 6 điểm 1–5, `verification_status`, `editorial_angle`, `recommended_video_style`, `unresolved_questions[]`, `already_in_research`.
- **Research candidate (13 trường bắt buộc):** `candidate_id`, `event_title`, `category`, `priority_score`, `original_sources[]`, `corroborating_sources[]`, `official_sources[]`, `unresolved_questions[]`, `factual_conflicts[]`, `verification_status` (`confirmed | attributed_claim | disputed | unverified | corrected`), `editorial_angle`, `recommended_style`, `publication_status` (`new | researching | on_hold | verified | approved | rejected`).
- **Storyboard / Remotion props:** `scenes[]` (`scene`, `durationSeconds`, `title`, `body`, `visualType`, `sourceLabel`, `voiceover`, `onScreen`, `metrics`, `nodes`, `layers`, `statusBadges`, `introLabels`, `endCardDate`, `endCardBadge`), `subtitleSegments[]` (`start/end/text/words`), `tickerItems[]` (verified + `validUntil`), `audioSrc`, `edition`, `reviewLabel`, `palette`.
- **SQLite dashboard:** `jobs`, `job_logs`, `audit_log`, `approvals`, `settings`, `workflow_sessions`, `session_artifacts`, `pipeline_runs`, `pipeline_children`, `pipeline_events`.

---

## 2. Danh sách Bug & Điểm nghẽn (Root Cause)

> Ký hiệu: **[xác nhận]** = đọc code thấy rõ; **(latent)** = đúng về code nhưng chỉ kích hoạt trong điều kiện cụ thể.

### A. RSS MCP & dữ liệu tin quốc tế

- **B-01 · P1 · `validate_feed_health` dễ timeout và phá registry** [xác nhận]
  - File: `mcp/rss/server.py:339-385` (đặc biệt 349-351, 376-384), timeout MCP: `opencode.jsonc:27`.
  - **Nguyên nhân gốc:** fetch tuần tự 21 feed, mỗi feed timeout 15s → xấu nhất ~315s trong khi MCP timeout 60s. Mọi exception (kể cả lỗi mạng tạm thời) đều bị ghi `enabled = false` vĩnh viễn vào registry. `REGISTRY_PATH.write_text` không atomic.
  - **Hậu quả:** tool bị kill giữa chừng, registry có thể hỏng hoặc mất nguồn tốt sau một lần mạng rớt.

- **B-02 · P1 · Cắt `limit` trước khi ưu tiên chủ đề** [xác nhận]
  - File: `mcp/rss/server.py:188-190` (collect trả `items[:limit]`), callers `216-248`.
  - **Nguyên nhân gốc:** `_collect_international` áp hạn mức ở tầng thu thập; `get_international_politics/technology/society` chỉ sắp xếp lại các item **đã bị cắt**.
  - **Hậu quả:** tool chuyên mục có thể trả gần như toàn tin không thuộc chuyên mục đó dù kho có tin đúng.

- **B-03 · P2 · Item không có ngày luôn được coi là “mới”** [xác nhận]
  - File: `mcp/rss/international.py:130-137`; bản VN tương tự `mcp/rss/server.py:74-81`.
  - **Nguyên nhân gốc:** `if hours <= 0 or not published_utc: return True`.
  - **Hậu quả:** bộ lọc 6h/24h/48h không lọc được feed thiếu ngày, làm sai cam kết “độ mới”.

- **B-04 · P2 · Bộ lọc “7 ngày” không hoạt động với chuỗi `7 ngày`** [xác nhận]
  - File: `mcp/rss/international.py:143-155`.
  - **Nguyên nhân gốc:** regex bắt `7`, `7` không nằm trong `{6,24,48,168}` → thử `int("7 ngày")` thất bại → fallback 24.
  - **Hậu quả:** người dùng chọn 7 ngày nhưng nhận dữ liệu 24h.

- **B-05 · P2 · Dedupe O(n²)** [xác nhận]
  - File: `mcp/rss/international.py:218-253`.
  - **Nguyên nhân gốc:** mỗi item được so token-overlap với từng group, mỗi lần so lại normalize chuỗi.
  - **Hậu quả:** chậm khi quét nhiều nguồn; trên máy 8GB làm tăng độ trễ tool.

- **B-06 · P2 · `_title_key` xoá mất chữ tiếng Việt thay vì bỏ dấu** [xác nhận]
  - File: `mcp/rss/international.py:213-215`.
  - **Nguyên nhân gốc:** `re.sub(r"[^a-z0-9 ]", "", title.lower())` — `ứ`, `ệ`… bị xoá hẳn, không quy về `u`, `e`.
  - **Hậu quả:** hai tiêu đề khác nghĩa có thể bị coi là trùng hoặc ngược lại; dedupe kém chính xác.

- **B-07 · P2 · Code chết sau `mcp.run()`** [xác nhận]
  - File: `mcp/rss/server.py:388-411`.
  - **Nguyên nhân gốc:** `mcp.run()` chặn vô hạn; phần tự patch `opencode.jsonc` không bao giờ chạy, và nếu chạy thì `json.loads` trên JSONC sẽ lỗi, path lại phụ thuộc cwd.
  - **Hậu quả:** gây hiểu nhầm; không có tác dụng tự động.

- **B-08 · P2 · Đọc feed bị cắt im lặng ở 2–3 MB** [xác nhận]
  - File: `mcp/rss/server.py:46-50`; `mcp/rss/international.py:78-85`.
  - **Nguyên nhân gốc:** `response.read(2_000_000)` / `read(3_000_000)` không kiểm tra dữ liệu còn hay đã hết.
  - **Hậu quả:** feed lớn mất entry cuối mà không cảnh báo.

### B. News engine & ticker

- **B-09 · P2 · `ticker_builder` crash với item thiếu/sai kiểu `validUntil`** [xác nhận]
  - File: `news_engine/ticker_builder.py:64-69`.
  - **Nguyên nhân gốc:** chỉ bắt `(KeyError, ValueError)`; nếu `validUntil` là `None` hoặc number thì `.replace`/`fromisoformat` ném `AttributeError`/`TypeError`.
  - **Hậu quả:** một item provider xấu làm hỏng cả snapshot.

- **B-10 · P2 · Cache ghi không atomic** [xác nhận]
  - File: `news_engine/ticker_cache.py:36-39`.
  - **Nguyên nhân gốc:** mở file đích và ghi JSON trực tiếp, không temp + rename.
  - **Hậu quả:** crash giữa lúc ghi để lại file hỏng; lần đọc sau âm thầm trả `None`.

- **B-11 · P2 · Gold provider fetch mạng rồi luôn trả `[]`** [xác nhận]
  - File: `news_engine/gold_price_provider.py:65-88`.
  - **Nguyên nhân gốc:** nhánh scrape tự động chưa được triển khai, nhưng vẫn request 2 website và chỉ log.
  - **Hậu quả:** tốn thời gian, log gây hiểu nhầm là đã lấy dữ liệu.

### C. Scripts dữ liệu / sản xuất

- **B-12 · P1 · Investigation Desk có thể ghi đè và mất dữ liệu batch** [xác nhận]
  - File: `scripts/investigation_desk.py:74-84`, `185-206`, `240`.
  - **Nguyên nhân gốc:** `save(..., force=True)` được gọi cứng trong `cmd_add`/`cmd_status`, vô hiệu hoá quy tắc “không ghi đè”. Ghi file trực tiếp, không temp+rename. Trong `cmd_add`, nếu item thứ k không hợp lệ thì hàm `return 2` trước khi save → các item hợp lệ trước đó bị mất khỏi output.
  - **Hậu quả:** sai quy tắc dữ liệu nghiên cứu; có thể mất batch khi một item lỗi.

- **B-13 · P1 · `social_scan` giữ trạng thái xác minh của item đầu tiên** [xác nhận]
  - File: `scripts/social_scan.py:158`, `176-182`.
  - **Nguyên nhân gốc:** khi gom nhóm, `corroboration` chỉ lấy từ item đầu; vòng merge chỉ gộp `SCORE_FIELDS`, không gộp corroboration/verification.
  - **Hậu quả:** nếu nguồn thứ hai xác nhận sự kiện, candidate vẫn hiện `unverified`; ngược lại cũng có thể giữ trạng thái sai.

- **B-14 · P2 · `gen_voice_storyboard` chưa guard các biên ffmpeg** [xác nhận]
  - File: `scripts/gen_voice_storyboard.py:78-89`, `141-158`.
  - **Nguyên nhân gốc:** file `.txt` tạm chỉ bị xoá khi TTS thành công (không có `finally`); `amix=inputs=0` nếu không có segment nào; filter_complex tăng tuyến tính theo số câu, nhiều input `amix` tốn RAM.
  - **Hậu quả:** rác file; crash ở kịch bản rỗng; render chậm/OOM khi kịch bản dài trên máy 8GB.

- **B-15 · P2 · `make_voiced_props` KeyError khi thiếu scene timing** [xác nhận]
  - File: `scripts/make_voiced_props.py:29-32`.
  - **Nguyên nhân gốc:** giả định `voice.json.sceneTimings` phủ đủ mọi scene.
  - **Hậu quả:** crash thay vì báo lỗi rõ hoặc bỏ qua scene rỗng.

- **B-16 · P1 · Analytics hiểu `1,234` là `1.234`** [xác nhận]
  - File: `scripts/youtube_analytics_audit.py:30-42`.
  - **Nguyên nhân gốc:** nếu chỉ có dấu phẩy thì luôn coi là dấu thập phân. CSV YouTube bản tiếng Anh dùng dấu phẩy làm phân cách nghìn.
  - **Hậu quả:** views sai 1000×; RPM suy ra từ revenue/views sai 1000×. Test hiện có (`tests/test_youtube_analytics_audit.py`) không phủ trường hợp này.

- **B-17 · P2 · Safety lexicon cộng điểm trùng và tham số chết** [xác nhận]
  - File: `scripts/youtube_safety.py:29-74`, `358-371`, `399`.
  - **Nguyên nhân gốc:** cùng một term nằm nhiều nhóm (`cưỡng hiếp` ở `violence_injury` và `sexual`; `tên lửa` ở `war_conflict` và `FIREARM_TERMS`) nên bị cộng điểm hai lần; `--storyboard` được khai báo nhưng không dùng; term `" chì"` có khoảng trắng đầu không bao giờ match đúng nghĩa.
  - **Hậu quả:** YELLOW/RED giả, làm mất niềm tin vào cổng safety.

- **B-18 · P2 · `qa_ticker` rò file props tạm khi render lỗi** [xác nhận]
  - File: `scripts/qa_ticker.py:53-65`.
  - **Nguyên nhân gốc:** `subprocess.run(check=True)` ném trước `os.remove(path)`; không có `finally`.
  - **Hậu quả:** rác trong thư mục tạm sau mỗi lần QA fail.

### D. Remotion / renderer

- **B-19 · P1 · Phụ đề ngắn làm `interpolate` throw** [xác nhận theo hợp đồng Remotion]
  - File: `remotion/src/KaraokeSubtitle.tsx:45-49`, `75-77`.
  - **Nguyên nhân gốc:** `fade` dùng cứng `len = 6`; nếu segment ngắn hơn ~12 frame, inputRange `[from, from+6, to-6, to]` không tăng dần. `interpolate` yêu cầu inputRange tăng dần.
  - **Hậu quả:** một cụm từ rất ngắn (< 0,4s ở 30fps) có thể làm hỏng cả lần render video.

- **B-20 · P1 · Snapshot ticker mới không bao giờ được nạp** [xác nhận]
  - File: `remotion/src/Root.tsx:34-61`.
  - **Nguyên nhân gốc:** `TICKER_DAYS = ['2026-12-03', '2026-11-30']` hardcode. Ngoài ra `{...props, ...loadTickerSnapshot(...)}` spread cả các field `undefined`, có thể ghi đè `edition`/`tickerMode` hợp lệ của storyboard bằng `undefined`.
  - **Hậu quả:** dữ liệu ticker mới bị bỏ qua âm thầm; metadata có thể bị xoá.

- **B-21 · P1 · Template “generic” chứa nội dung hardcode của tin cũ** [xác nhận]
  - File: `remotion/src/StoryboardVideo.tsx:432-551` (number-boxes), `585-586` (regex số liệu cụ thể), `605-624` (two-box), `668-708` (map), `711-747` (three-columns), `836-850` (split-layer), `487-489` (end-card mặc định `02/12/2026`), `501` (typo “MẮT KẺ”).
  - **Nguyên nhân gốc:** nhãn/nội dung được viết cứng cho một vài storyboard lịch sử; `visualType` chỉ chọn template chứ không truyền dữ liệu.
  - **Hậu quả:** bất kỳ storyboard khác dùng `map`, `three-columns`, `split-layer`, `two-box`, `number-boxes` sẽ hiển thị sai nội dung (ví dụ story kinh tế lại hiện “Myanmar/Thái Lan/Campuchia”).
  - Ghi chú: `templateFor` (`149-176`) không bao giờ trả `big-number` vì `statistics` đã bắt `big-number` trước → nhánh `582-603` là dead code.

- **B-22 · P2 · Ticker chọn sai chủ đề do substring** [xác nhận]
  - File: `remotion/src/ticker/selectTickerForStory.ts:38-49`.
  - **Nguyên nhân gốc:** `WEATHER_RE` chứa `mua`, `bao`, `lu` không có word boundary; `WEATHER_RE` được kiểm tra trước `FINANCE_RE`.
  - **Hậu quả:** tiêu đề kinh tế có “mua bán”, “báo cáo”, “bao gồm” bị gắn ticker thời tiết.

- **B-23 · P2 · Thiếu `tickerSnapshotAt` → tắt kiểm tra hết hạn** [xác nhận]
  - File: `remotion/src/StoryboardVideo.tsx:250`; tương tự `remotion/src/NewsVideo.tsx:45`.
  - **Nguyên nhân gốc:** fallback `new Date(0).toISOString()` khiến mọi `validUntil` đều lớn hơn mốc epoch.
  - **Hậu quả:** ticker stale vẫn được hiển thị thay vì bị ẩn.

- **B-24 · P2 · Palette override có thể làm mất màu chữ** [xác nhận]
  - File: `remotion/src/StoryboardVideo.tsx:215-224`.
  - **Nguyên nhân gốc:** nếu palette có `background` nhưng thiếu `textPrimary`, `fg` bị gán `undefined`.
  - **Hậu quả:** chữ kế thừa màu mặc định, có thể đen trên nền tối.

- **B-25 · P2 · Eager-load toàn bộ runtime props** [xác nhận]
  - File: `remotion/src/Root.tsx:14-23`, `79-107`.
  - **Nguyên nhân gốc:** `require()` ~30 file JSON (gồm word timings) ngay khi module được nạp.
  - **Hậu quả:** giữ nhiều dữ liệu trong RAM trong suốt render; bất lợi trên máy 8GB.

- **B-26 · P2 · Prop `hotNews` chết** [xác nhận]
  - File: `remotion/src/ticker/ContextTicker.tsx:9-20`, `37-49`.
  - **Nguyên nhân gốc:** kiểu `HotNewsTickerData` và prop `hotNews` được khai báo nhưng không dùng trong thân component.
  - **Hậu quả:** API gây hiểu nhầm, code thừa.

- **B-27 · P2 · Đường dẫn tuyệt đối theo máy phát triển** [xác nhận]
  - File: `remotion/remotion.config.ts:14-20`; `scripts/gen_voice_storyboard.py:38`.
  - **Nguyên nhân gốc:** hardcode `/Users/duongdev/...` (browser và VOICE_TOOLS_DIR mặc định).
  - **Hậu quả:** máy khác im lặng fallback browser hoặc `SystemExit`; không portable nếu không đọc README/env.

### E. Web Dashboard / runner / API

- **B-28 · P0 (bảo mật) · Credential và state nhạy cảm nằm trong git** [xác nhận]
  - File: `opencode.jsonc:73-75` (Firecrawl API key dạng plaintext — **không in lại giá trị**); `.gitignore` (không ignore các path dưới); `git ls-files` xác nhận `key.md`, `opencode.jsonc`, `web/data/web/dashboard.sqlite{,-shm,-wal}` đang được track.
  - **Nguyên nhân gốc:** secret đặt trực tiếp trong config MCP; SQLite dashboard (chứa `admin_password_hash`, audit, job logs, approvals) bị commit; `key.md` được track dù chứa credential (theo `docs/WEB_DASHBOARD_AUDIT.md` mục 2).
  - **Hậu quả:** key đang active có thể bị lạm dụng; hash mật khẩu admin và lịch sử vận hành bị lộ qua git history; conflict/corruption DB khi merge.

- **B-29 · P1 (bảo mật) · Mật khẩu xoá dữ liệu hardcode `123`** [xác nhận]
  - File: `web/app/api/cleanup/route.ts:47`; `web/app/(dashboard)/cleanup/page.tsx:170`.
  - **Nguyên nhân gốc:** placeholder chưa thay; client và server cùng so literal.
  - **Hậu quả:** “mật khẩu xác nhận” không bảo vệ gì; bất kỳ ai có session đều có thể xoá dữ liệu (vẫn có bước backup + câu xác nhận).

- **B-30 · P1 · Render production bị khoá vĩnh viễn do 3 định nghĩa target khác nhau** [xác nhận]
  - File: `web/app/api/jobs/route.ts:78-87` và `104-109`; `web/app/(dashboard)/safety/page.tsx:89-92`; `web/lib/db.ts:141-145`.
  - **Nguyên nhân gốc:** gate 1 kiểm `hasApproval("render", args)` với `args = "<slug> production"`; gate 2 kiểm `hasApproval("render", "<slug>")`; Safety Desk lại ghi approval với `target = "reports/youtube-safety/<ngày>/<id>.md"`. Ba target không bao giờ khớp nhau bằng một approval.
  - **Hậu quả:** không thể chạy render production qua dashboard dù người dùng đã “Xác nhận render”.

- **B-31 · P1 · Duyệt ứng viên đơn lẻ bị chặn và args bị ghép sai** [xác nhận]
  - File: `web/app/api/jobs/route.ts:78-97`; caller `web/app/(dashboard)/research/page.tsx:52-66`.
  - **Nguyên nhân gốc:** (1) gate `needsApproval = "candidate"` chạy trước nhánh approve, trong khi không UI nào ghi bảng `approvals` cho candidate → bị 403. (2) nếu đã có approval, `dateArg = args.split(/\s+/)[1]` lấy `"human-confirmed"` từ args `"<id> human-confirmed"` → `runArgs = "human-confirmed <id> approve ..."` thay vì ngày.
  - **Hậu quả:** nút Approve đơn lẻ không dùng được; nếu lọt thì lệnh investigation_desk nhận sai tham số ngày.

- **B-32 · P1 · Batch approve dùng sai ngày và treo request** [xác nhận]
  - File: `web/app/api/approvals/route.ts:52-71` (đặc biệt 62-69); UI `web/app/(dashboard)/research/page.tsx:68-75`.
  - **Nguyên nhân gốc:** API tự lấy “hôm nay” thay vì ngày research người dùng đang xem; `while` poll 700ms trong chính request handler, query DB 2 lần mỗi vòng, không timeout, không kiểm tra client abort, không rate limit.
  - **Hậu quả:** duyệt hồ sơ ngày cũ → `NOT FOUND`; request có thể giữ kết nối nhiều giờ; nếu client đóng, các job vẫn tiếp tục chạy ngoài tầm kiểm soát.

- **B-33 · P1 · Recovery lúc import đánh failed job đang chạy thật** [xác nhận]
  - File: `web/lib/runner.ts:15-27`, `44-45`; logic trùng lặp ở `web/app/api/jobs/recover/route.ts:19-39`.
  - **Nguyên nhân gốc:** `recoverStaleJobs()` chạy như side effect khi module được import; nó dựa vào `created_at < now-5m` mà **không kiểm tra pid còn sống** (khác với route recover có kiểm tra). `next build` cũng import route module.
  - **Hậu quả:** job render/opencode dài hơn 5 phút bị ghi `failed` khi Next restart/HMR/build, dù process con vẫn chạy; trạng thái sau đó có thể bị ghi đè chéo.

- **B-34 · P1 · Huỷ job không dừng process và bị ghi đè** [xác nhận]
  - File: `web/lib/runner.ts:163-187`.
  - **Nguyên nhân gốc:** `cancelJob` chỉ `UPDATE jobs SET status='cancelled'`; không giữ tham chiếu `ChildProcess` để kill; khi child đóng, `executeJob` vẫn chạy `UPDATE ... succeeded/failed` vô điều kiện.
  - **Hậu quả:** UI báo “đã huỷ” nhưng process vẫn tiếp tục và trạng thái cuối cùng có thể là succeeded; lãng phí RAM/CPU trên máy 8GB.

- **B-35 · P0 · `executeJob` có thể gây unhandled rejection** [xác nhận về code, phụ thuộc cấu hình Node]
  - File: `web/lib/runner.ts:117-121`.
  - **Nguyên nhân gốc:** `void executeJob(...).finally(...)` không có `.catch`; nếu `executeJob` reject (DB busy quá timeout, lỗi đồng bộ khi spawn/ghi DB) thì promise trả về từ `.finally` bị reject mà không ai bắt.
  - **Hậu quả:** Node 22 mặc định coi unhandled rejection là lỗi nghiêm trọng và có thể kết thúc process Next → toàn bộ dashboard chết.

- **B-36 · P2 · Race của `renderLock`** [xác nhận]
  - File: `web/lib/runner.ts:91-96`.
  - **Nguyên nhân gốc:** check `if (renderLock)` rồi `await checkResources()` rồi mới `renderLock = true`; hai request đồng thời cùng lọt qua bước check.
  - **Hậu quả:** có thể chạy 2 render song song, phá quy tắc concurrency=1 trên máy 8GB.

- **B-37 · P1 · API news/library crash khi thiếu file và nuốt lỗi thành 401** [xác nhận (latent về dữ liệu)]
  - File: `web/lib/news.ts:157-172` (đặc biệt 171); `web/app/api/news/route.ts:42-44`; `web/app/api/library/route.ts:19-21`; tương tự `web/app/api/session/route.ts:44-46`.
  - **Nguyên nhân gốc:** `fs.statSync(file)` nằm ngoài `try` của `readFileSync`; route bắt mọi exception rồi trả `{error:"Unauthorized"}` với 401.
  - **Hậu quả:** một thư mục ngày thiếu `candidates.json` làm hỏng cả News Desk; người dùng thấy 401 sai sự thật thay vì lỗi dữ liệu.

- **B-38 · P2 (bảo mật) · Path guard không resolve symlink** [xác nhận]
  - File: `web/lib/allowlist.ts:144-158`.
  - **Nguyên nhân gốc:** chỉ so sánh chuỗi `path.resolve`, không `fs.realpathSync`; `fs.statSync` đi theo symlink.
  - **Hậu quả:** nếu có symlink trong `data/`, `output/`… trỏ ra ngoài repo, API `file`/`media`/`cleanup` có thể đọc/xoá ngoài ý muốn.

- **B-39 · P2 · Parse JSONC thủ công** [xác nhận (latent)]
  - File: `web/lib/system.ts:25-43`.
  - **Nguyên nhân gốc:** chỉ xoá comment nguyên dòng `//`; không xử lý `/* */`, comment cuối dòng, trailing comma.
  - **Hậu quả:** `opencode.jsonc` hợp lệ nhưng parse fail → danh sách MCP rỗng, không báo lỗi.

- **B-40 · P2 · Bộ lọc thời gian ở News Desk không được áp dụng** [xác nhận]
  - File: `web/app/api/news/route.ts:13`, `18`, `33`; UI `web/app/(dashboard)/news/page.tsx:17`, `82-84`.
  - **Nguyên nhân gốc:** `window` được nhận và trả lại trong response nhưng không hề lọc `items`.
  - **Hậu quả:** người dùng chọn 6h/48h/7 ngày nhưng dữ liệu không đổi.

- **B-41 · P2 · Map rate-limit tăng vô hạn** [xác nhận]
  - File: `web/lib/auth.ts:133-145`.
  - **Nguyên nhân gốc:** entry hết hạn chỉ được ghi đè khi cùng key được gọi lại; không có sweep định kỳ.
  - **Hậu quả:** process sống lâu với nhiều IP/actor khác nhau sẽ giữ memory không cần thiết.

- **B-42 · P2 · Đường dẫn SQLite phụ thuộc cwd** [xác nhận]
  - File: `web/lib/db.ts:12-13`; đối chiếu `web/lib/cleanup.ts:104-109`.
  - **Nguyên nhân gốc:** `process.cwd()` + `data/web`, trong khi cleanup giả định `<repo>/web/data/web`.
  - **Hậu quả:** chạy Next từ thư mục khác sẽ tạo DB mới ở chỗ khác, dashboard “mất dữ liệu” và cleanup xoá nhầm chỗ.

- **B-43 · P2 · Cast Node stream thành ReadableStream** [xác nhận về kiểu]
  - File: `web/app/api/media/route.ts:38-59`.
  - **Nguyên nhân gốc:** `NextResponse` nhận `BodyInit`; code dùng `as unknown as ReadableStream` cho `fs.createReadStream`.
  - **Hậu quả:** tuỳ runtime có thể lỗi khi trả body hoặc không đóng file descriptor đúng cách; cần `Readable.toWeb()` và test range request.

- **B-44 · P2 · Polling chồng chéo trên Overview** [xác nhận]
  - File: `web/app/(dashboard)/page.tsx:28-34`.
  - **Nguyên nhân gốc:** 3 interval (5s system, 2.5s pipeline, 2s logs) không dùng `AbortController`, không có in-flight guard; pipeline V1 đã read-only nhưng vẫn poll liên tục.
  - **Hậu quả:** request chồng nhau, response cũ có thể ghi đè state mới; tốn tài nguyên trên máy yếu.

- **B-45 · P2 · Lockfile bị gitignore** [xác nhận]
  - File: `.gitignore` (cuối file: `package-lock.json`, `yarn.lock`); đối chiếu `web/package.json`, `remotion/package.json`.
  - **Nguyên nhân gốc:** lockfile không được commit.
  - **Hậu quả:** `npm install` ở máy khác có thể lấy Remotion/Next/React khác phiên bản → lỗi kiểu “xung đột thư viện” khó tái lập.

- **B-46 · P2 · Nút “Đóng gói nội dung YouTube” chạy daily-pack thường** [xác nhận]
  - File: `web/app/(dashboard)/channels/page.tsx:21-34`; đối chiếu `.opencode/commands/daily-pack.md` (không dùng `$ARGUMENTS`).
  - **Nguyên nhân gốc:** UI truyền `youtube-pack` nhưng command bỏ qua tham số.
  - **Hậu quả:** người dùng tưởng đã tạo gói YouTube riêng, thực chất chỉ chạy daily-pack.

- **B-47 · P2 · `nextStep` với step lạ trả về bước đầu** [xác nhận]
  - File: `web/lib/pipeline-state.ts:3`.
  - **Nguyên nhân gốc:** `Math.min(indexOf(step)+1, …)`; `indexOf` trả `-1` → `Math.min(0, …) = 0`.
  - **Hậu quả:** âm thầm quay về `scan-news` thay vì báo lỗi.

- **B-48 · P2 · Approval không có cơ chế one-time** [xác nhận]
  - File: `web/lib/db.ts:141-145`; `web/app/api/approvals/route.ts:39-43`.
  - **Nguyên nhân gốc:** `hasApproval` chỉ kiểm tra sự tồn tại; approval không gắn với artifact hash hay lần chạy.
  - **Hậu quả:** một approval được tái sử dụng vĩnh viễn cho mọi job sau đó cùng target (đã được ghi nhận một phần trong `docs/WEB_DASHBOARD_ARCHITECTURE.md`/pipeline V1 note).

---

## 3. Đánh giá mức độ ưu tiên

### P0 — phải xử lý trước khi chạy tiếp (2 mục)

| ID | Vấn đề | Vì sao P0 |
|---|---|---|
| B-28 | Firecrawl key + SQLite dashboard + `key.md` trong git | Credential đang active bị lộ; hash admin và log vận hành đã vào lịch sử git. Phải rotate key và dọn history, không chỉ sửa file. |
| B-35 | Unhandled rejection từ `executeJob` | Có thể kết thúc process Next, làm dashboard chết toàn bộ. |

> B-29 (mật khẩu `123`) là lỗi bảo mật nghiêm trọng nhưng không làm chết chương trình, nên xếp P1 theo đúng định nghĩa của yêu cầu.

### P1 — sai dữ liệu / chặn tính năng (15 mục)

| ID | Vấn đề |
|---|---|
| B-01 | `validate_feed_health` timeout + phá registry |
| B-02 | Cắt limit trước khi ưu tiên chủ đề quốc tế |
| B-12 | Investigation Desk ghi đè / mất batch |
| B-13 | `social_scan` sai `verification_status` |
| B-16 | Analytics hiểu sai phân cách nghìn |
| B-19 | Phụ đề ngắn làm hỏng render |
| B-20 | Snapshot ticker mới bị bỏ qua |
| B-21 | Template Remotion hiển thị nội dung tin cũ |
| B-29 | Mật khẩu xoá hardcode `123` |
| B-30 | Render production deadlock approval |
| B-31 | Approve đơn lẻ bị chặn / args sai |
| B-32 | Batch approve sai ngày + treo request |
| B-33 | Recovery đánh failed job đang chạy |
| B-34 | Cancel không dừng process |
| B-37 | API crash / 401 giả |

### P2 — tối ưu, ổn định, bảo trì (31 mục)

B-03, B-04, B-05, B-06, B-07, B-08, B-09, B-10, B-11, B-14, B-15, B-17, B-18, B-22, B-23, B-24, B-25, B-26, B-27, B-36, B-38, B-39, B-40, B-41, B-42, B-43, B-44, B-45, B-46, B-47, B-48.

**Tổng:** 48 mục — 2 P0, 15 P1, 31 P2.

---

## 4. Lộ trình sửa lỗi từng bước (Step-by-step Fix Plan)

> Mỗi task giới hạn **1–3 file**. Task cùng file được xếp tuần tự để hai model không sửa chồng lên nhau. Không task nào đụng `AGENTS.md` hay thay đổi quy tắc biên tập.
>
> **Lệnh kiểm tra chung:**
> - Web: `cd web && npx tsc --noEmit && npx vitest run`
> - Python: `python3 -m py_compile <file>` (+ `python3 -m unittest tests/test_youtube_analytics_audit.py` cho analytics)
> - Remotion: render một `still` ở frame đại diện, sau đó `--concurrency=1` cho preview ngắn.

### Phase 0 — Chặn rò rỉ & crash (làm ngay)

**T-01 · [P0] Đưa Firecrawl key ra khỏi config và rotate** → B-28 — ✅ DONE 2026-12-11
- Files: `opencode.jsonc`, `.env.example` (2 file).
- Việc cần làm: thay `{file:./.env.firecrawl}` bằng `${FIRECRAWL_API_KEY}`; cập nhật placeholder trong `.env.example`; thêm comment về rotation.
- Kết quả: opencode.jsonc dùng biến env; .env.example có placeholder; .env.firecrawl vẫn gitignore (đã có sẵn).

**T-02 · [P0] Bỏ state nhạy cảm khỏi git** → B-28
- Files: `.gitignore`, `web/data/web/` (git rm --cached), `key.md` (git rm --cached; giữ bản local hoặc chuyển sang secret store).
- Việc cần làm: thêm `web/data/web/` và mọi `*.sqlite*` vào `.gitignore`; `git rm --cached` các file đã track (không xoá bản local); quyết định riêng cho `key.md` (nếu là credential, chuyển vào `.env`/secret store trước khi untrack).
- Acceptance: `git ls-files` không còn DB/WAL/SHM hay `key.md`; app vẫn chạy với file local; ghi chú bước purge history nếu cần.
- Phụ thuộc: xác nhận người dùng về `key.md`.

**T-03 · [P0] Bọc lỗi cho background job** → B-35
- Files: `web/lib/runner.ts` (1 file).
- Việc cần làm: thay `void executeJob(...).finally(...)` bằng `executeJob(...).catch(err => { log(id,'error',...); UPDATE jobs SET status='failed' ... }).finally(...)`; đảm bảo mọi nhánh đều cập nhật trạng thái cuối.
- Acceptance: test giả lập `db.prepare(...).run` ném lỗi → process không unhandled rejection, job ở `failed`, log có message; `npx tsc --noEmit` + `vitest run` pass.

### Phase 1 — Sửa đúng dữ liệu & mở khoá tính năng

**T-04 · [P1] Chuẩn hoá một target duy nhất cho approval render** → B-30 — ✅ DONE 2026-12-11
- Files: `web/app/api/jobs/route.ts`, `web/app/(dashboard)/safety/page.tsx` (2 file).
- Việc cần làm: định nghĩa target = `slug` (hoặc artifact id) ở một helper dùng chung; gate production chỉ kiểm tra target đó; Safety Desk ghi approval theo đúng target đó; bỏ gate trùng ở dòng 104-109 hoặc cho cả hai gate dùng cùng giá trị.
- Acceptance: approve ở Safety Desk → render production chạy; preview vẫn không cần approval; viết test route cho 2 trường hợp.
- Không làm: không nới lỏng gate thành “không cần approval”.

**T-05 · [P1] Sửa ghép args cho approve đơn lẻ** → B-31 — ✅ DONE 2026-12-11
- Files: `web/app/api/jobs/route.ts` (1 file, sau T-04).
- Việc cần làm: không suy ngày từ `args.split()[1]`; dùng `workDate` của workflow session (hoặc regex `\d{4}-\d{2}-\d{2}` nếu có trong args); giữ `human-confirmed` chỉ như cờ xác nhận, không đưa vào lệnh `investigation_desk`.
- Acceptance: với args `C-03 human-confirmed` và session date `2026-12-10`, job chạy `2026-12-10 C-03 approve --note ...`; test.
- Ghi chú: cần thống nhất với T-07 (approval candidate) để nút Approve đơn lẻ thực sự chạy được.

**T-06 · [P1] Batch approve đúng ngày và trả về ngay** → B-32 — ✅ DONE 2026-12-11
- Files: `web/app/api/approvals/route.ts`, `web/app/(dashboard)/research/page.tsx` (2 file).
- Việc cần làm: thêm `date` vào `BatchSchema` và gửi từ trang Research; bỏ hoàn toàn vòng `while` chờ; trả `202` ngay sau khi queue từng job (hoặc dùng một job tổng nếu có); thêm rate limit; audit từng target.
- Acceptance: duyệt candidate ngày `2026-12-10` từ trang đang xem ngày đó → job args đúng ngày; API phản hồi < 2s; không còn busy-wait; test route.

**T-07 · [P1] Vòng đời job: recovery, cancel, lock** → B-33, B-34, B-36 — ✅ DONE 2026-12-11
- Files: `web/lib/runner.ts`, `web/app/api/jobs/recover/route.ts` (2 file).
- Việc cần làm: (1) chuyển recovery ra khỏi import side effect — chỉ chạy khi server khởi động tường minh hoặc qua route; kiểm tra `pid` trước khi đánh failed; (2) giữ `Map<jobId, ChildProcess>`; `cancelJob` gửi `SIGTERM` (và `SIGKILL` sau timeout), đánh dấu `cancel_requested` để close handler không ghi đè; (3) set `renderLock` đồng bộ trước `await` hoặc dùng mutex.
- Acceptance: job >5 phút không bị failed khi chỉ reload module; cancel → process dừng, trạng thái cuối là `cancelled`; hai request render đồng thời → một bị 409; test.

**T-08 · [P1] API đọc dữ liệu không crash và không trả 401 giả** → B-37 — ✅ DONE 2026-12-11
- Files: `web/lib/news.ts`, `web/app/api/news/route.ts`, `web/app/api/library/route.ts` (3 file).
- Việc cần làm: kiểm tra `existsSync` trước `statSync`/`readFileSync`; bọc `readResearch` bằng try/catch trả lỗi có ngữ nghĩa; trong route, phân biệt `UNAUTHORIZED` (401) với lỗi dữ liệu (500) và trả message thật.
- Acceptance: tạo tạm thư mục `data/research/2099-01-01/` không có file → `/api/news` và `/api/library` không crash; response lỗi không phải “Unauthorized”; test.
- Không làm: không xoá dữ liệu thật để test.

**T-09 · [P1] RSS health check có giới hạn và không phá registry** → B-01 — ✅ DONE 2026-12-11
- Files: `mcp/rss/server.py` (1 file).
- Việc cần làm: dùng `ThreadPoolExecutor` (max 4) hoặc timeout ngắn hơn cho từng feed; chỉ ghi registry khi có ít nhất một check thành công; không set `enabled=false` cho lỗi mạng/timeout (chỉ set khi HTTP 4xx/5xx lặp lại hoặc feed rỗng lâu ngày); ghi atomic (temp + `os.replace`).
- Acceptance: 21 feed hoàn tất dưới 60s; mô phỏng một feed lỗi mạng → `enabled` giữ nguyên, `feed_status` chỉ ghi nhận; registry parse lại được sau khi giả lập crash giữa ghi.
- Ghi chú: giữ nguyên hành vi “HTTP 200 chưa chắc có dữ liệu mới”.

**T-10 · [P1] Sửa thứ tự ưu tiên, bộ lọc giờ và dedupe tiếng Việt** → B-02, B-03, B-04, B-06 — ✅ DONE 2026-12-11
- Files: `mcp/rss/server.py`, `mcp/rss/international.py` (2 file).
- Việc cần làm: (1) `_collect_international` trả nhiều item hơn (hoặc không cắt), caller sort theo `topic` rồi mới cắt `limit`; (2) `within_hours` trả `False` (hoặc gắn `date_unknown=true`) khi thiếu ngày và `hours>0`; (3) `hours_to_int` map `7 ngày`/`7d`/`1 tuần` → 168; (4) `_title_key` dùng normalize NFD bỏ dấu như `scripts/social_scan.py`.
- Acceptance: unit test với fixture: limit=3 có đủ item politics; `"7 ngày"` → 168; tiêu đề tiếng Việt có dấu gom đúng; item không ngày bị loại khỏi cửa sổ 24h.
- Không làm: không đổi schema output của `brief`.

**T-11 · [P1] Investigation Desk: ghi atomic, tôn trọng no-overwrite, batch không mất dữ liệu** → B-12 — ✅ DONE 2026-12-11
- Files: `scripts/investigation_desk.py` (1 file).
- Việc cần làm: `save()` ghi temp + `os.replace`; `cmd_add`/`cmd_status` chỉ `force=True` khi người dùng truyền `--force`; validate toàn bộ batch trước khi mutate store; nếu có item lỗi, in lỗi và **không ghi** (hoặc ghi các item hợp lệ theo quyết định rõ ràng, có log); thêm `--force` vào parser cho `add`/`status` nếu cần.
- Acceptance: chạy add 2 item (1 lỗi) → file không bị ghi, exit 2, không mất item cũ; chạy add hợp lệ → file mới parse được; mô phỏng kill giữa ghi → file cũ còn nguyên; test.

**T-12 · [P1] `social_scan` gộp đúng corroboration/verification** → B-13 — ✅ DONE 2026-12-11
- Files: `scripts/social_scan.py` (1 file).
- Việc cần làm: khi merge nhóm, gộp `corroboration.official_sources` (union), chọn status theo mức mạnh nhất có bằng chứng (`confirmed` > `attributed_claim` > `disputed` > `unverified`), hoặc giữ trạng thái thận trọng nhất nếu có `disputed`; không tự nâng thành confirmed chỉ vì một item khai báo.
- Acceptance: test 2 item cùng `event_id`, item sau có corroboration confirmed → output có union nguồn và status theo quy tắc đã chọn; `corrected` vẫn hạ credibility ≤2.

**T-13 · [P1] Parse số Analytics đúng theo định dạng CSV** → B-16 — ✅ DONE 2026-12-11
- Files: `scripts/youtube_analytics_audit.py`, `tests/test_youtube_analytics_audit.py` (2 file).
- Việc cần làm: quy tắc: nếu có cả `.` và `,` → dấu xuất hiện sau là thập phân; nếu chỉ có `,`: coi là nghìn khi phần sau dấu phẩy có đúng 3 chữ số và có ≥1 dấu phẩy nhóm, ngược lại coi là thập phân; có thể ưu tiên suy từ header/locale nếu có. Thêm test `"1,234" → 1234`, `"12,5" → 12.5`, `"1.234,5" → 1234.5`.
- Acceptance: các test cũ vẫn pass; RPM suy ra không còn sai 1000×.

**T-14 · [P1] Clamp fade phụ đề theo độ dài segment** → B-19 — ✅ DONE 2026-12-11
- Files: `remotion/src/KaraokeSubtitle.tsx` (1 file).
- Việc cần làm: `const len = Math.max(1, Math.min(6, Math.floor((to - from) / 3)))`; đảm bảo inputRange luôn tăng; với segment 1–2 frame trả opacity 1 (không fade).
- Acceptance: render still với segment 0.1s không throw; segment dài giữ nguyên hiệu ứng fade cũ.

**T-15 · [P1] Tự động khám phá ticker snapshot và spread an toàn** → B-20 — ✅ DONE 2026-12-11
- Files: `remotion/src/Root.tsx` (1 file).
- Việc cần làm: bỏ `TICKER_DAYS` hardcode; dùng `fs.readdirSync` tại thời điểm bundle (Remotion cho phép đọc file khi bundle) hoặc `require.context` để lấy mọi thư mục `data/ticker/*`, sắp xếp mới nhất trước; chỉ spread các field `!== undefined`.
- Acceptance: thêm thư mục `data/ticker/2026-12-11/<story>.json` → composition dùng snapshot mới; storyboard không có `edition` không bị ghi đè bởi `undefined`.

**T-16a · [P1] Data-driven hoá các template kể chuyện** → B-21 (phần 1) — ✅ DONE 2026-12-11
- Files: `remotion/src/StoryboardVideo.tsx` (1 file).
- Việc cần làm: với `map`, `three-columns`, `split-layer`, `two-box`: đọc nhãn/nội dung từ `scene.layers`, `scene.nodes`, `scene.metrics`, `scene.onScreen`, hoặc `scene.title/body`; nếu không có dữ liệu thì fallback về template `typography` chung thay vì hiện nhãn của tin cũ. Ví dụ map chỉ vẽ các label do scene cung cấp; three-columns lấy `layers[].label`.
- Acceptance: một storyboard giả lập không liên quan (ví dụ kinh tế) dùng `visualType: "map"` không hiển thị Myanmar/Thái Lan/Campuchia; storyboard cũ có layers vẫn hiển thị đúng.

**T-16b · [P1] Bỏ index/ngày/số liệu hardcode trong template đặc biệt** → B-21 (phần 2) — ✅ DONE 2026-12-11
- Files: `remotion/src/StoryboardVideo.tsx` (1 file, sau T-16a).
- Việc cần làm: `number-boxes` xác định intro/end bằng vị trí tương đối hoặc `scene.layout`/`visualType` con thay vì `scene.scene === 1|7`; `num` lấy từ thứ tự item thực; end-card dùng `scene.endCardDate ?? source` thay vì `02/12/2026`; `big-number` lấy phần tử đầu tiên trước `/` thay vì regex danh sách số liệu cụ thể; sửa typo “MẮT KẺ” → “MẮT KỂ”.
- Acceptance: storyboard 5 tin khác số scene vẫn đúng thứ tự; big-number không khớp số liệu của tin khác; end card không hiển thị ngày cũ khi không có dữ liệu.

**T-17 · [P1] Thay mật khẩu xoá placeholder bằng cơ chế thật** → B-29 — ✅ DONE 2026-12-11
- Files: `web/app/api/cleanup/route.ts`, `web/app/(dashboard)/cleanup/page.tsx` (2 file).
- Việc cần làm: server dùng `verifyAdminPassword` (hoặc setting `cleanup_password_hash` riêng) thay `!== "123"`; client không hardcode, chỉ gửi input; thêm rate limit đã có; audit lý do thất bại mà không log mật khẩu.
- Acceptance: mật khẩu sai → 403; mật khẩu admin đúng → xoá được; grep không còn `"123"` trong `web/app`.
- Không làm: không lưu mật khẩu plaintext trong DB.

**T-18 · [P1] Path guard chống symlink escape** → B-38 — ✅ DONE 2026-12-11
- Files: `web/lib/allowlist.ts`, `web/tests/allowlist.test.ts` (2 file).
- Việc cần làm: sau `path.resolve`, dùng `fs.realpathSync.native` (nếu tồn tại) hoặc realpath từng parent gần nhất, rồi kiểm tra lại prefix; từ chối nếu target thật ra ngoài repo hoặc ngoài allowlist.
- Acceptance: test tạo `data/tmp-link` → `/etc` (trong thư mục tạm của test) bị từ chối; path thường vẫn pass; `vitest run` pass.

### Phase 2 — Ổn định & hiệu năng

**T-19 · [P2] Hardening ticker engine** → B-09, B-10, B-11
- Files: `news_engine/ticker_builder.py`, `news_engine/ticker_cache.py`, `news_engine/gold_price_provider.py` (3 file).
- Việc cần làm: bắt thêm `TypeError`, `AttributeError`, validate `validUntil` là string ISO; cache ghi temp + `os.replace`; gold provider chỉ gọi mạng khi có parser thật (nếu chưa, bỏ request và trả `[]` ngay).

**T-20 · [P2] Ticker relevance dùng ranh giới từ và đúng thứ tự** → B-22
- Files: `remotion/src/ticker/selectTickerForStory.ts` (1 file).
- Việc cần làm: dùng `matches_keyword`/word-boundary; kiểm tra FINANCE trước WEATHER nếu có tín hiệu tài chính mạnh; thêm test case “mua bán”, “báo cáo”.

**T-21 · [P2] Parse JSONC đúng và map lỗi session rõ ràng** → B-39
- Files: `web/lib/system.ts`, `web/app/api/session/route.ts` (2 file).
- Việc cần làm: strip cả `//` cuối dòng và `/* */` (hoặc thư viện JSONC có sẵn), bỏ trailing comma an toàn; session route trả 400 cho lỗi validate, 401 chỉ khi `UNAUTHORIZED`.

**T-22 · [P2] Rate limit có dọn dẹp** → B-41
- Files: `web/lib/auth.ts` (1 file).
- Việc cần làm: khi map vượt ngưỡng hoặc mỗi N lần gọi, xoá entry hết hạn; giữ hành vi window cũ.

**T-23 · [P2] Nối bộ lọc thời gian và giảm polling** → B-40, B-44
- Files: `web/app/api/news/route.ts`, `web/app/(dashboard)/page.tsx` (2 file).
- Việc cần làm: parse `window` (6h/24h/48h/7 ngày) và lọc theo `published_utc` khi có; dừng poll pipeline/logs khi tab ẩn hoặc job đã kết thúc; thêm in-flight guard/AbortController.

**T-24 · [P2] Serve media/file đúng cách** → B-43
- Files: `web/app/api/media/route.ts`, `web/app/api/file/route.ts` (2 file).
- Việc cần làm: dùng `Readable.toWeb(fs.createReadStream(...))` thay cast; đảm bảo đóng stream khi client abort; file route từ chối file nhị phân (hoặc trả base64 có giới hạn) thay vì đọc utf8 mù.

**T-25 · [P2] Commit lockfile để tái lập dependency** → B-45
- Files: `.gitignore`, `web/package-lock.json`, `remotion/package-lock.json` (3 file).
- Việc cần làm: bỏ ignore lockfile, commit lock hiện có; ghi chú dùng `npm ci`.

**T-26 · [P2] Lexicon safety không cộng trùng** → B-17
- Files: `scripts/youtube_safety.py` (1 file).
- Việc cần làm: chuẩn hoá theo term duy nhất khi scoring (hoặc gộp group); sửa term `" chì"`; dùng `--storyboard` hoặc xoá khỏi parser; thêm test cho “cưỡng hiếp” không bị 2 điểm.

**T-27 · [P2] Bỏ hardcode đường dẫn máy** → B-27
- Files: `remotion/remotion.config.ts`, `scripts/gen_voice_storyboard.py` (2 file).
- Việc cần làm: ưu tiên env, tiếp theo path tương đối/`homedir`, cuối cùng mới fallback; in cảnh báo rõ khi không tìm thấy thay vì im lặng.

**T-28 · [P2] Guard voice pipeline** → B-14, B-15
- Files: `scripts/gen_voice_storyboard.py`, `scripts/make_voiced_props.py` (2 file).
- Việc cần làm: `try/finally` xoá txt tạm; nếu `segments` rỗng → tạo file im lặng hoặc exit rõ; giới hạn/stream amix; `make_voiced_props` skip scene thiếu timing kèm cảnh báo thay vì KeyError.

**T-29 · [P2] RSS perf/dead code/truncation** → B-05, B-07, B-08
- Files: `mcp/rss/international.py`, `mcp/rss/server.py` (2 file).
- Việc cần làm: cache `_title_key` theo item trong dedupe; xoá block chết sau `mcp.run()`; kiểm tra `Content-Length`/dữ liệu còn lại và cảnh báo khi truncate.

**T-30 · [P2] Remotion minor fixes** → B-23, B-24, B-26
- Files: `remotion/src/StoryboardVideo.tsx`, `remotion/src/NewsVideo.tsx`, `remotion/src/ticker/ContextTicker.tsx` (3 file).
- Việc cần làm: khi thiếu snapshot time → tắt ticker thay vì epoch; palette fallback từng field về theme; xoá `hotNews`/`HotNewsTickerData` nếu không dùng hoặc triển khai nó.

**T-31 · [P2] Web minor fixes** → B-46, B-47, B-48
- Files: `web/app/(dashboard)/channels/page.tsx`, `web/lib/pipeline-state.ts`, `web/lib/db.ts` (3 file).
- Việc cần làm: nút channel gọi đúng workflow/args hoặc đổi label trung thực; `nextStep` throw khi step lạ; ghi chú/giới hạn approval one-time (hoặc thêm cột `consumed_at` nếu chấp nhận migration).

**T-32 · [P2] Dọn temp file `qa_ticker`** → B-18
- Files: `scripts/qa_ticker.py` (1 file).
- Việc cần làm: `try/finally` quanh `subprocess.run` để luôn `os.remove(path)`.

---

## Phụ lục A — Thứ tự thực hiện & phụ thuộc

```
Wave 0 (ngay):            T-01 → T-02 → T-03
Wave 1 (web đúng dữ liệu): T-04 → T-05 → T-06 → T-07 → T-08 → T-17 → T-18
Wave 2 (pipeline Python): T-09 → T-10 → T-11 → T-12 → T-13
Wave 3 (renderer):        T-14 → T-15 → T-16a → T-16b
Wave 4 (P2):              T-19 … T-32 (độc lập, có thể giao song song theo file)
```

- T-04 và T-05 cùng file → bắt buộc tuần tự.
- T-16a và T-16b cùng file → bắt buộc tuần tự.
- T-07 nên làm trước T-05 để xác định rõ hành vi approval/cancel.
- Mọi task P2 trong Wave 4 chỉ nên bắt đầu sau khi Wave 0–1 ổn định, trừ khi được giao cho nhánh/worktree riêng.

## Phụ lục B — Không nằm trong phạm vi sửa

- Không đổi nội dung `AGENTS.md`, quy tắc báo chí, quy tắc xác minh, hay chính sách “không tự đăng”.
- Không đổi giọng TTS, mô hình, hay pipeline model khi sửa bug.
- Không xoá dữ liệu trong `data/research/`, `data/scripts/`, `data/storyboards/`, `output/`, `reports/`.
- Không sửa file trong `backups/`.
- Các quyết định biên tập (GREEN/YELLOW/RED, approve candidate) vẫn do con người; code chỉ được làm cho cổng đó **đúng và nhất quán**, không được tự động duyệt thay người.
