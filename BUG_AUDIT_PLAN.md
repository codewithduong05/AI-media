# BUG AUDIT PLAN — MindoMation Local Studio

> Vai trò: Software Architect · Phạm vi: đọc mã nguồn, **không sửa code** · Ngày: 2026-12-11
> Kết quả: 3 nhóm ưu tiên (P0/P1/P2), 20 task sửa lỗi độc lập (mỗi task ≤ 3 file).

## Cách thực hiện audit

- Đã đọc trực tiếp: `pipeline.py`; toàn bộ `studio/server` (`index`, `store`, `jobs`, `episodes`, `pipeline`, `workflow`, `integrations`); `studio/src/App.tsx`; `remotion/scripts/*.mjs`; và các đoạn trọng yếu của `tools/studio_qa.py`, `tools/gen_voice_mindo.py`, `tools/mindo_qa.py`, `tools/mix_sfx.py`, `tools/fetch_wikimedia_assets.py`.
- Đã kiểm chứng bằng lệnh: `cd studio && npm test` → **20/20 pass**; `python3 -m unittest discover -s tools/tests` → **7/7 pass**; `studio/package.json` xác nhận **Express 4** (`^4.21.2`).
- Chưa đọc từng dòng: các shot TSX trong `remotion/src/shots`, thư viện `remotion/src/lib`, các tool legacy ít dùng. Không kết luận gì về chúng.
- **Giới hạn:** bug được xác nhận bằng đọc mã + suy luận luồng thực thi, chưa reproduce end-to-end trong runtime (trừ khi ghi chú khác). Mức tin cậy ghi rõ cho từng mục.

Định nghĩa ưu tiên:

| Mức | Ý nghĩa |
|---|---|
| **P0** | Làm chết tiến trình hoặc treo vĩnh viễn, không tự hồi phục. Xảy ra trong điều kiện cụ thể nhưng hậu quả nghiêm trọng. |
| **P1** | Sai dữ liệu/kết quả, mất dữ liệu, lỗi bảo mật, job kẹt trạng thái, hoặc cache dùng lại output cũ. |
| **P2** | Hiệu năng, UX, hardening, edge case, race nhỏ. |

---

## 1. Kiến trúc & Luồng dữ liệu (Data Flow)

### 1.1 Tổng quan

MindoMation Local Studio là một **controller sản xuất video Shorts** gồm 3 tầng chính:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  INPUT                                                                      │
│  • UI React (studio/src/App.tsx)        • CLI (pipeline.py)                 │
│  • Episode mới: title/slug/topic      • File thủ công trong episodes/<slug>/ │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  CONTROL PLANE — Express API (studio/server/index.ts, cổng 3099)           │
│  • Episodes CRUD + file editing      → episodes.ts                           │
│  • Jobs / SSE log stream            → jobs.ts                                │
│  • Settings, TTS, render, media     → integrations.ts                        │
│  • Stage orchestration             → pipeline.ts                             │
│  • Checkpoint/fingerprint          → workflow.ts                             │
│  • Persistent state                → store.ts → studio/data/studio.json     │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  EXECUTION PLANE (integrations.ts)                                           │
│  OpenCode agent ── research/script/review/storyboard/scene/remotion/QA/SEO   │
│  Kokoro TTS (local) hoặc Edge TTS (network) → narration.wav + alignment      │
│  Remotion render-all.mjs → remotion/out/<name>.mp4                           │
│  FFmpeg/FFprobe mux + tools/studio_qa.py (technical QA)                      │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  ARTIFACTS                                                                  │
│  episodes/<slug>/: episode.json, workflow.json, brief/research/script/      │
│                    storyboard/beats, tts/<cacheKey>/, qa-report.{json,md},   │
│                    seo.md, approval.json, script-version-history.json       │
│  media/projects/<slug>/: narration-<hash>.wav                                │
│  remotion/src/shots.manifest.json + registry.gen.tsx                         │
│  output/final/<slug>/<timestamp>/: video + source + delivery-manifest.json   │
└───────────────────────────────┬─────────────────────────────────────────────┘
                                ▼
                              OUTPUT
              MP4 1080×1920 @30fps + source tái tạo được + QA report
```

### 1.2 Luồng một episode

1. **Tạo episode** — `POST /api/episodes` → `createEpisode()` (`studio/server/episodes.ts:197-236`) tạo `episodes/<slug>/` với `episode.json`, `brief.md`, `research.md`, `script.md`, `storyboard.md`, `approval.json`, `script-version-history.json`.
2. **Chạy pipeline** — `POST /api/episodes/:slug/run-pipeline` → `runProductionPipeline()` (`studio/server/pipeline.ts:550-571`).
3. **Chọn stage còn thiếu** — `stageIsCached()` (`pipeline.ts:352-394`) đối chiếu `episode.json` + `workflow.json` + `stageInputHash()` (`workflow.ts:131-179`).
4. **Chạy từng stage** — `executePipeline()` (`pipeline.ts:414-548`): `recordStageStart()` → `startStage()` → chờ job con → validate artifact → `recordStageFinish()` → cập nhật `episode.json`.
5. **Thực thi thật** — `startStage()` (`pipeline.ts:288-324`) rẽ nhánh:
   - TTS → `runTtsGeneration()` (`integrations.ts:365-540`)
   - Render → `runRemotionRender()` (`integrations.ts:542-627`)
   - QA → `runTechnicalQa()` (`integrations.ts:629-667`) rồi agent semantic QA
   - Các stage AI → `runOpenCodeStage()` (`integrations.ts:316-363`) spawn `opencode run`.
6. **Quản lý process** — `JobManager.runCommand()` (`studio/server/jobs.ts:188-322`) spawn process group, timeout, log redaction, parse token usage; log/usage ghi debounce xuống `studio.json`.
7. **Render** — `remotion/scripts/render-all.mjs` bundle `remotion/src/index.ts` (publicDir = `media/`), render composition từ `shots.manifest.json`.
8. **QA** — `tools/studio_qa.py` đo kỹ thuật (resolution, fps, codec, decode, loudness, silence, black/freeze, sample frame) → `qa-report.json` + `qa-report.md`; agent QA cập nhật semantic verdict.
9. **Đóng gói** — `python3 pipeline.py package <slug>` (`pipeline.py:349-406`) chỉ cho phép khi QA `PASS`, copy episode + video + `remotion/src` + media vào `output/final/<slug>/<timestamp>/` kèm `delivery-manifest.json` (SHA-256 từng file).

### 1.3 File cốt lõi

| File | Vai trò | Điểm nóng |
|---|---|---|
| `studio/server/pipeline.ts` | Điều phối stage, cache, validate, retry | `stageIsCached`, `executePipeline` |
| `studio/server/integrations.ts` | Adapter OpenCode/TTS/Remotion/QA | tạo job rồi mới setup |
| `studio/server/jobs.ts` | Vòng đời process + log + usage | trim job, async `close` handler |
| `studio/server/workflow.ts` | Checkpoint + input hash | `stageInputHash` |
| `studio/server/episodes.ts` | Metadata, file editing, duplicate/delete | cache invalidation, `duplicateEpisode` |
| `studio/server/store.ts` | `studio.json`, path safety, redaction | renders không giới hạn |
| `studio/server/index.ts` | HTTP API | async handler, media file API |
| `studio/src/App.tsx` | UI 1 file | async onClick không catch |
| `pipeline.py` | CLI + doctor + report + package | `wait_for_job` không timeout |
| `remotion/scripts/render-all.mjs` | Bulk render | scale không validate |
| `tools/studio_qa.py` | Technical QA | nguồn PASS/FAIL của pipeline |
| `tools/gen_voice_mindo.py` | Kokoro TTS + alignment | cache `narration.wav` |

---

## 2. Danh sách Bug & Điểm nghẽn (Root Cause)

### 2.1 P0 — chết tiến trình / treo vĩnh viễn

#### P0-01 · Async Express handler có thể làm sập server

- **File:dòng:** `studio/server/index.ts:41-108` (`/api/status` — đường nguy hiểm chính), `:171-174` (`/api/opencode/models`), `:222-225` (`/api/tts/voices`).
- **Triệu chứng:** `loadState()` ném lỗi khi `studio/data/studio.json` hỏng (được thiết kế fail-fast tại `store.ts:124-126`); `listEpisodes()`/`getToolAvailability()` có thể ném lỗi FS. Vì handler là `async` và không có `try/catch`/`next(error)`, Express 4 **không bắt** rejected promise → Node `unhandledRejection` → mặc định **kill process**. UI gọi `/api/status` mỗi lần mở trang và mỗi lần có job update, nên server có thể chết ngay sau khi state hỏng. Hai route còn lại hiện được các hàm được gọi tự catch nội bộ, nên rủi ro thấp hơn, nhưng vẫn thiếu ranh giới lỗi phòng thủ.
- **Root cause:** Express 4 không await handler; code giả định Express 5 tự bắt lỗi (thực tế `studio/package.json` dùng `express ^4.21.2`).
- **Độ tin cậy:** Cao (hành vi Express 4 đã biết; đường throw xác nhận trong code).

#### P0-02 · Job đang chạy bị cắt khỏi state khi vượt 200 job → pipeline treo

- **File:dòng:** `studio/server/jobs.ts:132-134`; nạn nhân chờ: `studio/server/pipeline.ts:326-344`; hệ quả leak: `studio/server/jobs.ts:171-186`.
- **Triệu chứng:** `createJob()` giữ 200 job mới nhất bằng `state.jobs.slice(-200)` mà không loại trừ job `running`. Khi job cha/con đang chờ bị cắt, `finishJob()` tìm không thấy → return sớm (không xoá `activeProcesses`, không emit `job:update`). `waitForJob()` trong pipeline đăng ký listener và sẽ **chờ mãi mãi** vì không còn event nào cho job đó.
- **Root cause:** trim theo số lượng, không theo trạng thái; thiếu xử lý "job disappeared" trong `waitForJob`.
- **Độ tin cậy:** Cao.

#### P0-03 · Chuỗi `.then()` fire-and-forget không có `.catch` → unhandled rejection giết Node

- **File:dòng:** `studio/server/integrations.ts:354-360` (OpenCode), `:456-459` (Kokoro), `:531-537` (Edge TTS), `:602-624` (render); `studio/server/jobs.ts:286-320` (async handler của sự kiện `close`).
- **Triệu chứng:** Trong callback có `getEpisodeMeta()`/`updateEpisodeMeta()`/`loadState()`/`saveState()`/`finishJob()`. Nếu các hàm này throw (episode bị xoá giữa chừng, đĩa đầy, state lock/parse lỗi), promise con reject mà không ai bắt → trong Node hiện đại, `unhandledRejection` mặc định **throw và kill process**. Riêng `child.on("close", async () => ...)` là async listener: lỗi trong `finishJob()` cũng thành unhandled rejection.
- **Root cause:** thiếu `.catch`/`try/catch` ở ranh giới async không được await.
- **Độ tin cậy:** Cao về đường code; trung bình về tần suất kích hoạt.

---

### 2.2 P1 — sai dữ liệu / mất dữ liệu / lỗi bảo mật / job kẹt

#### P1-01 · `script_review` được coi là cache hit dù thiếu `script_review.md`

- **File:dòng:** `studio/server/pipeline.ts:372-380` (nhánh `scriptApprovalIsCurrent`).
- **Triệu chứng:** Với cả `script_writing` và `script_review`, chỉ cần `script.md` tồn tại là nhánh này gọi `recordStageSkipped()` và trả `true`. `script_review.md` có thể không tồn tại, chưa có verdict PASS, nhưng stage được đánh dấu completed và các stage sau (visual_direction…) được chạy tiếp.
- **Root cause:** dùng chung một điều kiện tối thiểu cho hai stage có contract khác nhau; bỏ qua `validateStageArtifacts()`.
- **Độ tin cậy:** Cao.

#### P1-02 · `input_hash` rỗng được coi là hợp lệ → cache dùng lại output cũ

- **File:dòng:** `studio/server/pipeline.ts:390-392`.
- **Triệu chứng:** Điều kiện `(record.input_hash && record.input_hash !== stageInputHash(...))` chỉ so sánh khi `input_hash` truthy. Record cũ/thiếu hash (hoặc `""`) → stage được coi là cached nếu `status === "completed"` và output tồn tại; input đã đổi (script, research, model…) vẫn bị bỏ qua.
- **Root cause:** thiếu hash bị hiểu là "không cần kiểm tra" thay vì "cache miss".
- **Độ tin cậy:** Cao.

#### P1-03 · `duplicateEpisode` copy luôn `approval.json` + `workflow.json` → bản copy tự được coi là đã duyệt

- **File:dòng:** `studio/server/episodes.ts:253-270` (`fs.cpSync` dòng 259; reset `meta.stages` dòng 265).
- **Triệu chứng:** Copy nguyên thư mục, gồm `approval.json` có `status: approved` + `version_hash` khớp `script.md` được copy, và `workflow.json` của episode gốc. `scriptApprovalIsCurrent()` (`pipeline.ts:145-156`) trả `true` cho bản copy → P1-01 kích hoạt → stage viết/duyệt script bị bỏ qua dù episode mới là `draft`.
- **Root cause:** reset metadata nhưng không reset các artifact trạng thái đi kèm.
- **Độ tin cậy:** Cao.

#### P1-04 · `script-version-history.json` không phải object → crash khi lưu/duyệt script

- **File:dòng:** `studio/server/episodes.ts:71-78`.
- **Triệu chứng:** `history = JSON.parse(...)` có thể là `null`, string hoặc number (array thì vô tình chạy được vì vẫn gán được thuộc tính `versions`). `catch` bắt lỗi khi truy cập `history.versions`, nhưng `history` đã bị gán giá trị hỏng; dòng 78 gọi `history.versions.some(...)` → `TypeError` không được bắt → request lưu script/duyệt script thất bại 500.
- **Root cause:** catch không khôi phục giá trị mặc định.
- **Độ tin cậy:** Cao (đã lần theo từng nhánh).

#### P1-05 · Prompt Remotion dùng sai đường dẫn `staticFile()` cho narration

- **File:dòng:** `studio/server/pipeline.ts:304-317` (cụ thể dòng 316).
- **Triệu chứng:** `audioAsset` là path relative repo, dạng `media/projects/<slug>/narration-<hash>.wav` (`integrations.ts:106-118`). Remotion bundle có `publicDir = remotion/../media` (`remotion/scripts/render-all.mjs:33-34`), nên `staticFile()` phải nhận `projects/<slug>/...`. Prompt hiện tại sinh `staticFile("media/projects/...")` → trỏ tới `media/media/projects/...` → audio không load được khi agent làm đúng hướng dẫn. Nhánh fallback (`projects/<slug>/...`) lại đúng.
- **Root cause:** trộn hai hệ path (repo-relative vs public-root-relative).
- **Độ tin cậy:** Cao.

#### P1-06 · Chỉ kiểm tra lệch thời lượng khi render **không có** audio stream

- **File:dòng:** `studio/server/integrations.ts:578-585`.
- **Triệu chứng:** Nếu composition đã nhúng narration (đúng như prompt yêu cầu), `hasAudioStream()` trả `true` → bỏ qua toàn bộ `muxNarrationVideo()` và phép so sánh `|videoDuration − audioDuration| > 0.75` (`integrations.ts:149-156`). Video lệch tiếng/khung hình vẫn được ghi nhận `completed`; QA chỉ kiểm tra duration tổng 30–60s, không so với narration.
- **Root cause:** validation duration nằm trong nhánh mux thay vì nhánh chung.
- **Độ tin cậy:** Cao.

#### P1-07 · `/api/media/file` cho phép đọc và **xoá** mọi file trong repo

- **File:dòng:** `studio/server/index.ts:430-439` (GET), `:441-451` (DELETE).
- **Triệu chứng:** `safeResolve(REPO_ROOT, rel)` chỉ chặn path traversal, không giới hạn vào thư mục media. `GET /api/media/file?path=studio/data/opencode-auth.json` trả về API key plaintext; `DELETE` cùng path xoá file cấu hình/nguồn. UI chỉ dùng path media nhưng API là bề mặt tấn công (mọi process local/browser extension gọi được 127.0.0.1:3099; CORS không bảo vệ non-browser client).
- **Root cause:** thiếu allowlist thư mục cho thao tác đọc/xoá.
- **Độ tin cậy:** Cao.

#### P1-08 · Tạo job xong mới setup; setup throw → job kẹt `running`

- **File:dòng:** `studio/server/integrations.ts:323-337` (`runOpenCodeStage`), `:400-421` (Kokoro cache), `:471-487` (Edge cache); cập nhật episode: `:406-408`, `:473-475`.
- **Triệu chứng:** `createJob()` chạy trước `updateEpisodeMeta()`, `persistNarrationAsset()`, `buildKokoroVoiceSource()`… Nếu một trong các bước sau throw, request trả lỗi nhưng job đã nằm trong `studio.json` với `status: running` và không có process nào kết thúc nó. UI/CLI thấy job chạy mãi; `runningJobs` sai; token/usage không bao giờ được chốt.
- **Root cause:** không có `try/catch` bao quanh phần setup sau khi tạo job để `finishJob(..., "failed")`.
- **Độ tin cậy:** Cao.

---

### 2.3 P2 — hiệu năng, UX, hardening, edge case

#### A. Tài nguyên & hiệu năng

| ID | File:dòng | Vấn đề | Root cause |
|---|---|---|---|
| P2-01 | `studio/server/integrations.ts:588-598`, `:605-615`; `studio/server/store.ts:72-78` | Mảng `renders` chỉ `unshift`, không bao giờ cắt; `studio.json` phình mãi, mỗi lần `/api/status`/`/api/renders` load toàn bộ. | Thiếu retention policy (job đã có cap 200). |
| P2-02 | `studio/server/pipeline.ts:390`, `:392`, `:420`, `:555` | `stageInputHash()` được tính lặp lại (mỗi lần đọc nhiều file + `workflow.json`), `stageIsCached()` gọi cho toàn bộ stage khi start pipeline. | Thiếu memoize theo `(slug, stage, settingsVersion)`. |
| P2-03 | `studio/server/integrations.ts:47-68`, `:182-193` | `/api/status` gọi `getToolAvailability()` → lần đầu chạy `execFileSync` dò Python/Kokoro cho từng candidate, có thể chặn event loop tới ~15s mỗi candidate. | Probe đồng bộ trong request path, chỉ cache sau lần đầu. |
| P2-04 | `studio/server/jobs.ts:46`; `studio/server/index.ts:400-418` | Mỗi SSE client thêm 2 listener vào `JobManager`; quá 5 client → cảnh báo MaxListenersExceeded (không phải leak nhưng nhiễu, và listener không được đếm). | Không `setMaxListeners` / không quản lý theo client. |
| P2-05 | `studio/server/integrations.ts:238-254` | `probeAudioDuration()` gọi `execFileAsync` không timeout; file/media lỗi có thể treo vô hạn. | Thiếu `timeout` + kill. |
| P2-06 | `studio/server/index.ts:177-188` | `fetch("https://openrouter.ai/api/v1/models")` không timeout/không kiểm tra `r.ok`; mất mạng → request treo tới khi TCP timeout. | Thiếu `AbortSignal.timeout`. |

#### B. Đúng đắn dữ liệu & trạng thái

| ID | File:dòng | Vấn đề | Root cause |
|---|---|---|---|
| P2-07 | `studio/server/episodes.ts:112-125` (dòng 122) | `inferStagesFromFiles()` đánh dấu `tts_generation: completed` chỉ vì có bất kỳ `.wav/.mp3` trong thư mục episode (kể cả file rác/audio không liên quan). | Suy luận quá rộng, không kiểm tra tên/alignment. |
| P2-08 | `studio/server/episodes.ts:161-170`, `:238-250` | `getEpisodeMeta()` trả `parsed` từ `episode.json` mà không xác nhận `parsed.slug === slug`; `updateEpisodeMeta()` giữ `existing.slug` → có thể ghi đè metadata chéo episode nếu file bị copy/sửa tay. | Thiếu invariant kiểm tra slug. |
| P2-09 | `studio/server/episodes.ts:96-97` | Đếm từ trên toàn `script.md` (gồm heading/markdown) để chặn approve script rỗng → script gần rỗng vẫn có thể approve. | Đếm sai nguồn (phải dùng narration đã extract). |
| P2-10 | `studio/server/pipeline.ts:522-528` | Chạy 1 stage (`finalizeEpisode=false`) luôn set episode `in_progress` + `completed: pending`, kể cả khi stage đó là stage cuối và mọi stage đã completed. | Không kiểm tra trạng thái tổng thể. |
| P2-11 | `studio/server/integrations.ts:629-634` | `runTechnicalQa()` lấy `renders.find(... completed)` đầu tiên; nếu render mới nhất **failed**, QA chạy trên render cũ hơn (vẫn có thể pass). | Không chọn theo mtime/createdAt mới nhất. |
| P2-12 | `studio/server/integrations.ts:277-285` | Nếu script không có heading và không có bảng, `extractNarrationText()` trả nguyên file (cả tiêu đề/markdown) cho TTS. | Fallback quá rộng. |
| P2-13 | `tools/gen_voice_mindo.py:302-303` | `narration.wav` được tái sử dụng nếu file tồn tại, không kiểm tra text/voice/speed đã đổi → khi chạy CLI ngoài thư mục cache của Studio có thể ghép metadata mới với audio cũ. | Cache key không gắn với content của narration. |
| P2-14 | `tools/mix_sfx.py:70-78` | Parse tham số thủ công: `--end 60` → giá trị `"60"` vẫn lọt vào `positional` vì so sánh với `str(end_override)` = `"60.0"`; `python tools/mix_sfx.py --end 60` cố mở plan tên `60`. | Thiếu argparse và lọc theo index của option. |
| P2-15 | `tools/mindo_qa.py:55`, `:93`, `:195` | Dùng `eval(fps_s)` trên output ffprobe; Gate 2 `PASS` chỉ dựa vào `manifest` khác rỗng, không kiểm tra từng frame tồn tại/non-empty; biến `clip` (dòng 93) được tính nhưng không dùng. | Code cũ chưa hardening. |
| P2-16 | `tools/fetch_wikimedia_assets.py:344-350`, `:368-370` | Nếu `dest` và `dest-2` đã tồn tại, `open(dest-2, "wb")` ghi đè asset cũ; manifest ghi trực tiếp, crash giữa chừng làm hỏng manifest. | Đặt tên không loop; thiếu atomic write. |
| P2-27 | `studio/server/index.ts:271-278`; `studio/server/episodes.ts:197-236` | `POST /api/episodes` chuyển thẳng body vào `createEpisode()`, chỉ validate slug; `targetRuntime` (hay `language`) không được validate kiểu/range, có thể lưu `NaN`/chuỗi/giá trị âm rồi dùng cho timing TTS và QA. | Thiếu schema validation ở API boundary. |
| P2-28 | `studio/server/index.ts:38`, `:458-461` | Middleware lỗi `/api` luôn trả HTTP 500 và bỏ qua `error.status`; body JSON sai cú pháp (body-parser ném lỗi 400) bị báo thành 500. | Error handler không tôn trọng status của lỗi. |

#### C. UI / UX

| ID | File:dòng | Vấn đề | Root cause |
|---|---|---|---|
| P2-17 | `studio/src/App.tsx:240-244`, `:487-499`, `:639-643`, `:685-691`, `:711-718`, `:780-782`, `:829-832` | Các handler async không `try/catch`; API lỗi → unhandled rejection, không toast, UI im lặng. | Thiếu xử lý lỗi thống nhất. |
| P2-18 | `studio/src/App.tsx:932-941`; `studio/server/index.ts:157-160` | Input `defaultRuntime` PATCH mỗi lần gõ phím; giá trị trung gian (<30) bị 400 → unhandled rejection, input bị controlled value kéo về giá trị cũ, gần như không sửa được. | Thiếu debounce/onBlur + validation trước khi gọi. |
| P2-19 | `studio/src/App.tsx:170-174` | Fetch chi tiết episode khi `selectedSlug` đổi không có `AbortController`; response cũ có thể về sau và ghi đè episode mới. | Thiếu cancel/stale guard. |
| P2-20 | `studio/src/App.tsx:137-162` | `JSON.parse` dữ liệu SSE không bọc try/catch; payload lạ làm listener throw. | Thiếu guard. |

#### D. Build / script / CLI

| ID | File:dòng | Vấn đề | Root cause |
|---|---|---|---|
| P2-21 | `remotion/scripts/render-all.mjs:17-20` | `Number(scaleArg)` có thể là `NaN`/0/âm → `renderMedia` lỗi khó hiểu. | Không validate input. |
| P2-22 | `remotion/scripts/frames.mjs:13-15`, `:31-34` | `frames` có thể chứa `NaN`; `Math.min(duration-1, NaN)` = `NaN` → `renderStill` lỗi. | Không validate input. |
| P2-23 | `remotion/scripts/gen-registry.mjs:24-32` | `walk()` dùng `statSync` (follow symlink) → symlink vòng lặp gây đệ quy vô hạn/stack overflow. | Không dùng `lstat`/visited set. |
| P2-24 | `studio/server/index.ts:227-258` | `/api/tts/test` luôn ghi vào một `studio/data/tts-test.mp3` cố định; 2 request đồng thời ghi đè lên nhau, URL cache-buster `?t=...` có thể phát file của request khác. | Thiếu output path riêng hoặc serialize. |
| P2-25 | `studio/server/index.ts:206-219` | Ghi `opencode-auth.json` trực tiếp, không atomic; crash giữa chừng làm hỏng toàn bộ API key đã lưu. | Thiếu tmp + rename. |
| P2-26 | `pipeline.py:252-271` | `wait_for_job()` poll vô hạn; nếu job kẹt `running` (xem P0-02/P1-08), CLI treo mãi, chỉ Ctrl-C được. | Thiếu deadline/overall timeout. |

---

## 3. Đánh giá mức độ ưu tiên

| Mức | Số lượng | ID | Nhận định |
|---|---:|---|---|
| **P0** | 3 | P0-01, P0-02, P0-03 | Đều là đường dẫn gián tiếp: cần điều kiện (state hỏng, >200 job, episode bị xoá giữa chừng/đĩa lỗi). Không xảy ra trong happy path nhưng hậu quả là sập process hoặc treo pipeline vô hạn. Sửa trước vì chi phí thấp và bảo vệ toàn hệ thống. |
| **P1** | 8 | P1-01 … P1-08 | Ảnh hưởng trực tiếp chất lượng/đúng đắn của sản phẩm: bỏ qua review, dùng cache cũ, episode copy tự duyệt, mất script history, sai audio path, bỏ qua mismatch thời lượng, lộ/xoá file repo, job kẹt. |
| **P2** | 28 | P2-01 … P2-28 | Không chặn pipeline ngay, nhưng làm tăng rủi ro vận hành dài hạn, khó debug và UX kém. Ưu tiên nhóm A (tài nguyên) và B (dữ liệu) trước C/D. |

### Điểm nghẽn kiến trúc (không phải bug đơn lẻ)

1. **`studio.json` là single source of truth cho job/log/usage/render** (`store.ts:72-78`). Mọi lô log đều đọc–sửa–ghi toàn bộ file (debounce 250ms). Khi job nhiều hoặc renders lớn, chi phí ghi tăng tuyến tính và tạo cửa sổ race giữa các writer. Đề xuất dài hạn: tách `jobs`, `renders`, `usage` ra file riêng hoặc dùng append-only log + snapshot.
2. **Trạng thái được ghi ở 3 nơi**: `episode.json` (stages/status), `workflow.json` (checkpoint/hash), `studio.json` (jobs/renders). Không có transaction chung; mỗi writer tự đọc–ghi. Đây là nguồn gốc của P1-01/P1-02/P1-03/P1-08 và nhiều P2.
3. **Không có ranh giới lỗi giữa "tạo job" và "setup job"** trong `integrations.ts`. Job nên được tạo sau khi mọi thứ có thể throw đã xong, hoặc phải có `try/catch → finishJob`.
4. **Không validate output theo contract trước khi đánh dấu completed**: `stageIsCached()` có nhánh bỏ qua validation (P1-01) và tin `input_hash` rỗng (P1-02).

### Những điểm ĐÃ kiểm tra và KHÔNG phải bug

- `app.get("*")` trong `index.ts:467` hợp lệ vì dự án dùng Express 4 (`studio/package.json`), không phải Express 5.
- `saveState()` dùng tmp + rename là atomic trong cùng filesystem (`store.ts:148-153`).
- `flushStream()` trong `jobs.ts:234-252`: nhánh `final=true` không làm mất dòng cuối (dòng cuối đã nằm trong `lines` trước khi buffer bị reset).
- `safeResolve()` chặn path traversal đúng (`store.ts:159-166`).
- `extractNarrationText()` xử lý section Voiceover/Narration và bỏ bảng markdown đúng (`integrations.ts:277-314`).
- 20 test Studio và 7 test Python hiện đều pass; các test này chưa cover những đường lỗi nêu trên.

---

## 4. Lộ trình sửa lỗi từng bước (Step-by-step Fix Plan)

> Quy ước: mỗi task chỉ động vào **1–3 file**. Task cùng file nên chạy tuần tự hoặc tách nhánh rồi rebase; ghi chú "song song" khi có thể.
> Lệnh kiểm tra chung: `cd studio && npm test` · `cd studio && npx tsc --noEmit` · `python3 -m unittest discover -s tools/tests`.

### Phase 0 — P0 (làm ngay, ưu tiên cao nhất)

#### T01 · Không cắt job đang chạy; chịu được "job disappeared"  `[P0-02]`
- **Files:** `studio/server/jobs.ts` (bắt buộc); `studio/server/tests/studio.test.ts` (test).
- **Bước:**
  1. Trong `createJob()`, chỉ trim các job đã terminal (`completed|failed|cancelled`), giữ nguyên job `pending|running|waiting_approval`; nếu vượt cap, cắt terminal cũ nhất trước.
  2. Trong `finishJob()`, nếu không tìm thấy job trong state, vẫn `activeProcesses.delete(jobId)` và `pipelineChildren` liên quan để không leak.
  3. Thêm test: tạo 1 job running + 250 job terminal → running còn tồn tại sau `createJob` kế tiếp.
- **Verify:** `npm test`; mô phỏng `waitForJob` không treo khi job bị thiếu bằng unit test.
- **Done khi:** không còn `slice(-200)` mù quáng; running job bất biến.

#### T02 · Bọc async route handler  `[P0-01]`
- **Files:** `studio/server/index.ts`; `studio/server/tests/status.test.ts`.
- **Bước:**
  1. Thêm helper nhỏ `const asyncHandler = (fn) => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);` (hoặc `try/catch` từng handler).
  2. Áp dụng cho `/api/status`, `/api/opencode/models`, `/api/tts/voices`.
  3. Đảm bảo error middleware `/api` (`index.ts:458-461`) trả JSON 500.
  4. Test: mock/giả lập lỗi đọc state → response 500 JSON, process không chết.
- **Verify:** `npm test`; `npx tsc --noEmit`.
- **Done khi:** mọi async handler trong `index.ts` có đường bắt lỗi.

#### T03 · Thêm `.catch` cho mọi chuỗi fire-and-forget  `[P0-03]`
- **Files:** `studio/server/integrations.ts`; `studio/server/jobs.ts`.
- **Bước:**
  1. Mỗi `.then(...)` tại `integrations.ts:354`, `:456`, `:531`, `:602` thêm `.catch((error) => { try { jobManager.finishJob(job.id, "failed", String(error)); } catch {} })`.
  2. Trong `jobs.ts` `child.on("close", async ...)`, bọc thân handler trong `try/catch`; `finally` đảm bảo `resolve()` luôn được gọi.
  3. Không nuốt lỗi im lặng: ghi log qua `appendLog` trước khi finish.
- **Verify:** `npm test`; rà soát mọi `.then(` trong 2 file không còn thiếu catch.
- **Done khi:** không còn unhandled rejection từ các luồng này.

### Phase 1 — P1 (đúng dữ liệu & an toàn)

#### T04 · Sửa `stageIsCached()`  `[P1-01, P1-02]`
- **Files:** `studio/server/pipeline.ts`; `studio/server/tests/workflow.test.ts`.
- **Bước:**
  1. Nhánh approval: thay điều kiện `files.includes(script.md)` bằng validation theo stage:
     - `script_writing` → `validateStageArtifacts(slug, "script_writing")`.
     - `script_review` → bắt buộc `script_review.md` tồn tại + verdict PASS (dùng lại logic `validateStageArtifacts(slug, "script_review")`).
  2. Đổi điều kiện hash thành: `if (record.status !== "completed" || record.input_hash !== stageInputHash(...)) return false;` (hash rỗng ⇒ miss).
  3. Thêm test: record completed không có input_hash + input đổi → `stageIsCached` false; script_review thiếu report → false.
- **Verify:** `npm test`.
- **Done khi:** không còn đường bypass validation.

#### T05 · Reset trạng thái khi duplicate episode  `[P1-03]`
- **Files:** `studio/server/episodes.ts`; `studio/server/tests/studio.test.ts`.
- **Bước:**
  1. Sau `fs.cpSync`, ghi đè `approval.json` = pending, `workflow.json` = state rỗng (`stages: {}`, `history: []`), `script-version-history.json` = `{ versions: [] }`.
  2. Xoá/khởi tạo lại `qa-report.json`, `qa-report.md`, `seo.md`, thư mục `tts/` và `qa-evidence` trong bản copy (chỉ trong thư mục đích).
  3. Test: duplicate episode đã approve → bản copy có approval pending và workflow rỗng.
- **Verify:** `npm test`.
- **Done khi:** bản copy không thể thừa kế quyết định của bản gốc.

#### T06 · Parse an toàn `script-version-history.json`  `[P1-04]`
- **Files:** `studio/server/episodes.ts`; `studio/server/tests/studio.test.ts`.
- **Bước:**
  1. Đọc vào biến tạm kiểu `unknown`; chỉ chấp nhận object không null và `versions` là array; nếu không → `{ versions: [] }`.
  2. Validate từng entry (`version` number, `sha256` string) trước khi dùng.
  3. Test với file chứa `null`, `"x"`, `42` và `{ "versions": "bad" }`.
- **Verify:** `npm test`.
- **Done khi:** mọi JSON hợp lệ về cú pháp nhưng sai schema đều không làm crash.

#### T07 · Sửa `staticFile()` cho narration  `[P1-05]`
- **Files:** `studio/server/pipeline.ts`.
- **Bước:**
  1. Thêm helper `publicMediaPath(repoRelative)`: nếu bắt đầu bằng `media/` thì bỏ prefix đó; trả path còn lại.
  2. Dùng helper cho cả câu prose và `<Audio src={staticFile(...)} />`; giữ fallback `projects/<slug>/...`.
  3. Rà các chỗ khác dùng `staticFile` trong prompt.
- **Verify:** kiểm tra bằng mắt prompt sinh ra; `npm test`.
- **Done khi:** `staticFile` luôn nhận path relative với `media/`.

#### T08 · Kiểm tra thời lượng cho mọi render có narration  `[P1-06]`
- **Files:** `studio/server/integrations.ts`.
- **Bước:**
  1. Trước khi quyết định mux, đo `probeAudioDuration(renderedFile)` và duration narration (nếu tìm thấy).
  2. Nếu render đã có audio: so sánh duration video với duration narration/alignment; lệch > 0.75s → throw để job fail.
  3. Chỉ mux khi thiếu audio stream; giữ nguyên thông báo lỗi hiện tại.
- **Verify:** `npm test`; thử với một render lệch tiếng (nếu có asset).
- **Done khi:** không có video lệch tiếng nào được đánh dấu completed.

#### T09 · Giới hạn media file API  `[P1-07]`
- **Files:** `studio/server/index.ts`; `studio/server/tests/api.test.ts`.
- **Bước:**
  1. Với GET: allowlist `media/`, `remotion/out/`, `episodes/` (hoặc chỉ media + out nếu UI không cần episode file).
  2. Với DELETE: chỉ cho phép trong `media/` và `remotion/out/`.
  3. Từ chối absolute path, `..`, và path ngoài allowlist bằng 403.
  4. Test: `GET ?path=studio/data/opencode-auth.json` → 403; `DELETE ?path=AGENTS.md` → 403.
- **Verify:** `npm test`.
- **Done khi:** không thể đọc/ghi/xoá ngoài vùng media.

#### T10 · Không để job kẹt khi setup lỗi  `[P1-08]`
- **Files:** `studio/server/integrations.ts`.
- **Bước:**
  1. Bao phần sau `createJob()` (updateEpisodeMeta, persistNarrationAsset, buildKokoroVoiceSource, runCommand setup) trong `try/catch`.
  2. Catch → `jobManager.finishJob(job.id, "failed", message)` rồi `throw` (để API trả lỗi) hoặc trả job failed nhất quán.
  3. Áp dụng cho 3 nhánh: OpenCode, Kokoro, Edge.
- **Verify:** `npm test`; kiểm tra không còn job running sau khi giả lập lỗi.
- **Done khi:** mọi job tạo ra đều được kết thúc ở một nhánh.

### Phase 2 — P2 (hardening, hiệu năng, UX)

#### T11 · UI: xử lý lỗi async + debounce runtime  `[P2-17, P2-18, P2-19, P2-20]`
- **Files:** `studio/src/App.tsx` (1 file).
- **Bước:**
  1. Thêm helper `runSafe(fn)` hoặc bọc try/catch cho các handler tại dòng 240, 487, 639, 685, 711, 780, 829.
  2. `defaultRuntime`: chuyển sang `onBlur` hoặc debounce 500ms; validate `Number.isInteger` và 30–60 trước khi PATCH.
  3. `selectedSlug` fetch: dùng `AbortController` hoặc so sánh slug hiện tại trước khi `setEpDetail`.
  4. Bọc `JSON.parse` SSE trong try/catch.
- **Verify:** `npm run build`; thao tác tay: nhập runtime sai, tắt server giữa chừng.
- **Done khi:** không còn unhandled rejection trong console.

#### T12 · Validate tham số script Remotion  `[P2-21, P2-22]`
- **Files:** `remotion/scripts/render-all.mjs`; `remotion/scripts/frames.mjs`.
- **Bước:** parse scale bằng `Number`, kiểm tra `Number.isFinite && > 0`; frame list lọc `Number.isInteger(n) && n >= 0`, báo lỗi rõ nếu rỗng.
- **Verify:** chạy `node scripts/render-all.mjs <id> --scale=abc` → lỗi rõ ràng, không render.

#### T13 · Cache narration theo nội dung  `[P2-13]`
- **Files:** `tools/gen_voice_mindo.py`.
- **Bước:** tính hash `(lines.text, voice, speed, sample rate)`; lưu vào sidecar hoặc so sánh metadata; nếu khác → regenerate `narration.wav` dù file tồn tại.
- **Verify:** chạy 2 lần với text khác nhau trong cùng `--out`; lần 2 phải tạo audio mới.

#### T14 · Hardening tool Python  `[P2-14, P2-15]`
- **Files:** `tools/mix_sfx.py`; `tools/mindo_qa.py`.
- **Bước:** `mix_sfx`: dùng `argparse` (hoặc lọc option theo index) để `--end/--out/--preview` không lọt vào positional. `mindo_qa`: thay `eval` bằng parse `a/b`; Gate 2 kiểm tra từng frame tồn tại và `size > 0`; xoá biến `clip` không dùng (dòng 93).
- **Verify:** `python3 -m unittest discover -s tools/tests`; chạy `mix_sfx.py --end 60 --print`.

#### T15 · Giới hạn renders + timeout probe + python QA  `[P2-01, P2-05]`
- **Files:** `studio/server/integrations.ts`; `studio/server/store.ts`.
- **Bước:** cap `state.renders` (ví dụ 200, giữ mới nhất) tại mọi chỗ `unshift`; thêm `timeout` + `signal` cho `probeAudioDuration`; trong `runTechnicalQa` dùng `executablePathOnPath("python3") ?? executablePathOnPath("python") ?? "python3"` thay cho `bin: "python3"` cố định.
- **Verify:** `npm test`; `studio.json` không tăng vô hạn sau nhiều render.

#### T16 · SSE listener & timer  `[P2-04]`
- **Files:** `studio/server/jobs.ts`.
- **Bước:** `this.setMaxListeners(0)` hoặc đếm client; trước khi gán `killTimer` mới thì `clearTimeout(killTimer)` cũ (`jobs.ts:246`, `:259`).
- **Verify:** mở 10 SSE client, không còn warning.

#### T17 · CLI wait có deadline  `[P2-26]`
- **Files:** `pipeline.py`.
- **Bước:** thêm `--wait-timeout` (mặc định ví dụ 3600s) hoặc deadline theo stage; hết hạn → in trạng thái job và trả exit code lỗi, không treo.
- **Verify:** chạy với job giả lập không kết thúc → CLI thoát đúng hạn.

#### T18 · API: timeout OpenRouter + ghi auth atomic  `[P2-06, P2-25]`
- **Files:** `studio/server/index.ts`.
- **Bước:** `fetch(url, { signal: AbortSignal.timeout(10000) })` + kiểm tra `r.ok`; ghi `opencode-auth.json` qua tmp + `renameSync`.
- **Verify:** `npm test`; ngắt mạng → endpoint trả lỗi nhanh thay vì treo.

#### T19 · `gen-registry` chống symlink loop  `[P2-23]`
- **Files:** `remotion/scripts/gen-registry.mjs`.
- **Bước:** dùng `lstatSync`, bỏ qua symlink hoặc theo dõi `realpath` đã thăm; giữ sort ổn định.
- **Verify:** `npm run gen` trong `remotion/`.

#### T20 · Wikimedia asset ghi an toàn  `[P2-16]`
- **Files:** `tools/fetch_wikimedia_assets.py`.
- **Bước:** vòng lặp chọn hậu tố `-2`, `-3`… đến khi chưa tồn tại; ghi manifest qua tmp + `os.replace`.
- **Verify:** chạy 2 lần cùng spec, không ghi đè file cũ; manifest luôn là JSON hợp lệ.

### Các task phụ cho bug P2 mới

#### T21 · Validate input tạo episode  `[P2-27]`
- **Files:** `studio/server/index.ts`; `studio/server/episodes.ts`.
- **Bước:** kiểm tra `targetRuntime` là số 30–60, `language` đúng regex, `title/topic` là string có độ dài hợp lý trước khi gọi `createEpisode()`; trả 400 nếu sai.
- **Verify:** `npm test`; `POST /api/episodes` với `targetRuntime: "abc"` → 400.

#### T22 · Error middleware tôn trọng status  `[P2-28]`
- **Files:** `studio/server/index.ts`.
- **Bước:** đọc `(error as { status?: number }).status` và trả đúng 400 cho lỗi body-parser, 500 cho lỗi thật; không lộ stack.
- **Verify:** gửi JSON sai cú pháp tới `/api/settings` → 400 JSON.

#### T23 · Chọn render mới nhất cho QA  `[P2-11]`
- **Files:** `studio/server/integrations.ts`.
- **Bước:** sort `renders` theo `createdAt` giảm dần và chỉ chấp nhận render `completed` mới nhất của episode; nếu render mới nhất failed → báo lỗi rõ thay vì dùng render cũ.
- **Verify:** `npm test` với 2 render (mới failed, cũ completed).

#### T24 · Invariant slug cho episode metadata  `[P2-08]`
- **Files:** `studio/server/episodes.ts`.
- **Bước:** `getEpisodeMeta()` bỏ qua/khôi phục `episode.json` nếu `parsed.slug !== slug`; `updateEpisodeMeta()` ghi `slug` đúng theo tham số và log cảnh báo khi mismatch.
- **Verify:** copy `episode.json` sang thư mục khác tên → không ghi đè chéo.

#### T25 · Runtime stage đơn lẻ không kéo episode về `in_progress`  `[P2-10]`
- **Files:** `studio/server/pipeline.ts`.
- **Bước:** chỉ set `completed: pending` khi thực sự còn stage chưa xong; sau khi stage hoàn tất, nếu mọi stage automated đã completed thì đặt `completed: completed`.
- **Verify:** `npm test`.

#### T26 · `tts_generation` infer chặt hơn  `[P2-07]`
- **Files:** `studio/server/episodes.ts`.
- **Bước:** chỉ infer completed khi có file narration khớp pattern và có `narration-alignment.json` cùng thư mục (giống `validateStageArtifacts`).
- **Verify:** thêm file rác `.wav` vào episode → stage vẫn pending.

### Thứ tự thực thi đề xuất

```
Phase 0:  T01 → T02 → T03
Phase 1:  T04 → T05 → T06 → T07 → T08 → T09 → T10
Phase 2:  T11 (UI)  ‖  T12 (remotion)  ‖  T13, T14, T20 (tools)
          T15 → T16 → T18 → T22 → T23 (studio server, tuần tự vì cùng file)
          T17 (CLI)  ‖  T19 (remotion registry)  ‖  T21, T24, T25, T26 (studio server, tách nhánh)
```

### Tiêu chí hoàn tất toàn audit

- [ ] Tất cả task P0 merge, có test hồi quy.
- [ ] `cd studio && npm test` và `npx tsc --noEmit` pass.
- [ ] `python3 -m unittest discover -s tools/tests` pass.
- [ ] Một pipeline end-to-end giả lập (hoặc episode sandbox) hoàn tất mà không tạo job `running` mồ côi.
- [ ] `studio.json` và `renders` không tăng vô hạn qua nhiều lần chạy.
