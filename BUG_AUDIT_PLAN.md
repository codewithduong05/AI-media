# BUG_AUDIT_PLAN

> **Vai trò:** Software Architect · **Chế độ:** chỉ đọc mã nguồn, không sửa code.
> **Ngày:** 2026-12-11 · **Repo:** `claude-faceless-shorts-creator-vietnam`
> **Phạm vi đã quét:** `studio/server/*` (control plane), `studio/src/*` (UI), `studio/agent`, `remotion/scripts/*`, `remotion/src` (typecheck toàn bộ + các file logic chính), `tools/*.py` (TTS, alignment, SFX, Wikimedia), `animated-test-human`, `animated-studio/tools`, cấu hình dependency và `.gitignore`.
> **Bằng chứng chính:**
> - `cd studio && tsc --noEmit` → **5 lỗi**, tất cả ở `studio/server/tsxGenerator.ts`.
> - `cd remotion && tsc --noEmit` → **10 lỗi** ở 5 file shot.
> - `cd studio && npm test` → **27/27 test pass** (các bug dưới đây chưa có test bao phủ).
> - Quét `staticFile(...)` trong `remotion/src`: **12 tham chiếu, 11 file không tồn tại**.
> - `git ls-files media` → chỉ có **4 file JSON catalog**; toàn bộ media thật đang bị ignore.
>
> **Quy ước:** `Bxx` = bug/điểm nghẽn, `Txx` = task sửa độc lập. Mức ưu tiên theo định nghĩa của yêu cầu: **P0** chết chương trình/không build/chạy được; **P1** sai dữ liệu hoặc sai kết quả; **P2** tối ưu hiệu năng/độ bền.

---

## 1. Kiến trúc & Luồng dữ liệu (Data Flow)

### 1.1 Sơ đồ tổng quát

```text
┌─────────────────────────────┐
│  studio/src (React + Vite)  │  IdeaLab · ProjectWorkspace · PipelineView · ModelsCenter
└──────────────┬──────────────┘
               │ HTTP/JSON + SSE (/api/jobs/stream)
┌──────────────▼──────────────────────────────────────────────────────┐
│  studio/server/app.ts  (Express control plane, 127.0.0.1)          │
│  ├─ store.ts        : JSON store + validation + path sandbox        │
│  ├─ models.ts       : provider catalog, router ZERO_COST, usage     │
│  ├─ workflow.ts     : state machine 20 stage + approval gates       │
│  ├─ pipeline.ts     : executor của từng stage                       │
│  ├─ tsxGenerator.ts : storyboard → Remotion TSX                     │
│  ├─ remotionRoutes   : gen-registry, ffprobe, spawn render          │
│  ├─ supervisor.ts   : retry classifier + checkpoint reconcile      │
│  └─ agentRoutes.ts  : heartbeat của Mac agent                      │
└──────────────┬──────────────────────────────────────────────────────┘
               │ spawn / fetch
     ┌─────────┼───────────────┬──────────────────┬──────────────────┐
     ▼         ▼               ▼                  ▼                  ▼
 Ollama    OpenCode CLI    Python TTS        Remotion CLI        FFprobe/FFmpeg
 (local)   (free model)    gen_voice_vieneu   render-one.mjs      QA + mux audio
     │         │               │                  │                  │
 research.md script.md     voice/voice.wav    output/*.mp4        qa.json
                           + words.json       + registry.gen.tsx
```

### 1.2 Luồng dữ liệu từ đầu vào đến đầu ra

1. **Nạp ý tưởng:** người dùng dán markdown vào IdeaLab → `POST /api/ideas/parse` → `ideaParser.ts` → `POST/PATCH /api/ideas` → `validateIdea()` trong `store.ts` → `studio/data/ideas.json`.
2. **Duyệt & tạo tập:** `POST /api/ideas/:id/approve` rồi `POST /api/ideas/:id/create-project` → `createProjectFromIdea()` tạo `shorts/<slug>/` gồm `project.json`, `research.json`, `storyboard.json`, `qa.json`, `seo.json`, `beats.json`, `script.md`, `idea-link.json` và cập nhật ý tưởng thành `converted`.
3. **Điều phối workflow:** trạng thái nằm ở `studio/.data/workflows/<track>--<slug>.json`; 20 stage từ `IDEA_DISCOVERY` đến `COMPLETED`, có 3 approval gate (`SCRIPT_APPROVAL`, `STORYBOARD_APPROVAL`, `FINAL_APPROVAL`).
4. **Thực thi stage:** `runPipeline()` gọi `executeStage()` cho từng stage:
   - Stage LLM (`RESEARCH`, `SCRIPT_GENERATION`, `SCRIPT_REVIEW`, `SEO_GENERATION`) chọn model qua `resolveZeroCostModelForTask()` rồi gọi Ollama `/api/generate` hoặc `opencode run --format json`.
   - `VOICE_GENERATION` spawn `tools/gen_voice_vieneu.py`; `AUDIO_ALIGNMENT` sinh `subtitles.srt`.
   - `REMOTION_IMPLEMENTATION` gọi `generateRemotionSceneFromStoryboard()` → ghi TSX vào `remotion/src/shots/<slug>/` → chạy `gen-registry.mjs` → cập nhật `registry.gen.tsx` + `shots.manifest.json`.
   - `PREVIEW_RENDER`/`FINAL_RENDER` spawn `remotion/scripts/render-one.mjs` → `output/<slug>-<comp>-<mode>-<stamp>.mp4` → `probeMediaFile()`.
   - `TECHNICAL_QA` ghi `qa.json`; `SEO_GENERATION` ghi `seo.json`; `PACKAGE` ghi `package/manifest.json`.
5. **Theo dõi trạng thái:** UI đọc `/api/dashboard`, `/api/projects`, `/api/jobs`; job log và trạng thái cuối đẩy qua SSE; `jobs.json` lưu tối đa 100 job gần nhất.
6. **Render Remotion:** `gen-registry.mjs` quét mọi `*.tsx` trong `remotion/src/shots`, parse `compositionConfig`, sinh `Root` → `render-one.mjs` bundle entry `src/index.ts`, `selectComposition(id)`, `renderMedia`, tùy chọn mux `voice.wav` bằng FFmpeg, rồi `ffprobe` xác nhận.

### 1.3 Các file cốt lõi

| File | Vai trò |
|---|---|
| `studio/server/index.ts` | Bootstrap Express, `repoRoot` suy ra từ vị trí file, bind `127.0.0.1`. |
| `studio/server/app.ts` | Toàn bộ HTTP API, SSE, sandbox origin, quản lý job voice, static UI. |
| `studio/server/store.ts` | Nguồn sự thật cho ideas/jobs/project JSON; validation và path sandbox. |
| `studio/server/pipeline.ts` | Executor của chuỗi stage; nơi tập trung nhiều lỗi trạng thái/process nhất. |
| `studio/server/models.ts` | Catalog provider, mã hóa API key, router ZERO_COST, usage. |
| `studio/server/workflow.ts` | State machine và approval gate. |
| `studio/server/tsxGenerator.ts` | Sinh TSX từ storyboard + beats; điểm giao giữa dữ liệu và render. |
| `studio/server/remotionRoutes.ts` | Registry refresh, FFprobe, spawn render. |
| `studio/server/supervisor.ts` | Phân loại lỗi retry và đối soát checkpoint khi timeout. |
| `studio/src/App.tsx` | Shell UI, refresh/polling, SSE client, định tuyến trang. |
| `studio/src/components/ProjectWorkspace.tsx` | Editor project; polling 4s và các form script/research/storyboard/qa/seo. |
| `remotion/scripts/gen-registry.mjs` | Sinh registry + manifest từ các shot TSX. |
| `remotion/scripts/render-one.mjs` | Render 1 composition, mux audio, probe output. |
| `tools/gen_voice_vieneu.py` | Driver TTS tiếng Việt (VieNeu + faster-whisper alignment). |
| `tools/gen_voice_local.py` | Thư viện alignment/whisper dùng chung + TTS edge-tts legacy. |
| `tools/auto_sfx.py` | Sinh `sfx-plan.json` từ beats + title. |
| `tools/mix_sfx.py` | Trộn SFX vào preview theo `sfx-plan.json`. |
| `tools/fetch_wikimedia_assets.py` | Tải/validate/ghi manifest asset Wikimedia. |
| `animated-test-human/src` | Rig narrator SVG tái sử dụng. |

### 1.4 Nhận xét kiến trúc

**Điểm mạnh**
- Tách control plane (`studio`) và render plane (`remotion`) rõ; mỗi phần có entry độc lập.
- Path sandbox cho API file, atomic write ở `store.ts`, validation đầu vào tương đối tốt.
- ZERO_COST policy được kiểm tra tập trung ở `models.ts`.
- Có test cho store/API/models/supervisor; 27/27 pass.

**Điểm yếu cấu trúc (root cause của nhiều bug)**
1. **JSON file store có nhiều writer mà không có lock dùng chung:** `jobs.json` (qua lock nội bộ của store), `models-center.json`, `workflow/*.json`, `auto-mode.json`, `beats.json` được nhiều route/process ghi đan xen. Hai file dùng tmp cố định nên có thể ghi đè/đọc phải file dở.
2. **Schema bị lặp ở 3 nơi:** `types.ts` (type), `store.ts` (validator), `pipeline.ts`/`tsxGenerator.ts` (người ghi). Chúng đã lệch nhau (SEO, QA, beats).
3. **Trạng thái job sống ở hai nơi:** `activeRuns`/`running` (RAM) và `jobs.json` (đĩa). Restart hoặc exception làm hai nguồn này lệch nhau; không có bước đối soát lúc khởi động.
4. **"Thành công" của một stage được đo bằng `ok` của executor, không phải bằng artifact đã validate.** Ví dụ QA vẫn trả `ok: true` dù kết quả `NEEDS_REVIEW`.
5. **Asset media nằm ngoài git:** `.gitignore` toàn cục bỏ `*.mp3/*.wav/*.mp4/*.png/*.jpg`, nên composition tham chiếu file không tồn tại trên máy khác.

---

## 2. Danh sách Bug & Điểm nghẽn (Root Cause)

> Mỗi mục ghi **vị trí chính xác**, **root cause** và **hướng sửa** để có thể giao độc lập.

### A. Studio backend

#### B01 · P0 · `tsxGenerator` sinh cue với biến `offset` không tồn tại và gọi sai arity
- **Vị trí:** `studio/server/tsxGenerator.ts:51, 78, 85, 145`
- **Root cause:** `loadWordCues(projectDir, sceneIndex, fps, sceneStartFrame, fallback)` dùng `offset` ở dòng 78/85 nhưng `offset` không phải tham số, cũng không được khai báo. Dòng 145 chỉ truyền 4 tham số (`divided` được truyền vào vị trí `sceneStartFrame`, còn `fallback` = `undefined`).
- **Ảnh hưởng:** `cd studio && tsc --noEmit` fail 5 lỗi → `npm run build` (`vite build && tsc --noEmit`) không chạy được. Nếu có file `*.words.json`, runtime ném `ReferenceError: offset is not defined`; nếu không có file, `cues = undefined` → `JSON.stringify` bỏ key → `SafeSubtitle` đọc `cues.length` và ném TypeError khi render.
- **Hướng sửa:** truyền `sceneStartFrame` (frame bắt đầu của scene) và dùng `offset = sceneStartFrame / fps`; gọi `loadWordCues(projectDir, idx, fps, scene.from, divided)`. Thêm guard `cues ?? []`.

#### B02 · P0 · Route render chạy IIFE không có `catch`/`finally`
- **Vị trí:** `studio/server/pipeline.ts:689-694`
- **Root cause:** `void (async () => { const result = await executeStage(...); await finishJob(...); activeRuns.delete(key); })();` — nếu `executeStage` hoặc `finishJob` reject, không ai bắt promise, và `activeRuns.delete` không chạy.
- **Ảnh hưởng:** Node mặc định coi unhandled rejection là lỗi fatal → tiến trình Studio có thể thoát. Nếu không thoát, project bị kẹt `409 "đang có job chạy"` vĩnh viễn đến khi restart. Điều kiện kích hoạt: lỗi đĩa/JSON khi append log, `fs.mkdir` lỗi, project bị xoá giữa chừng.
- **Hướng sửa:** bọc `try/catch/finally`, luôn `activeRuns.delete` khi đúng `jobId`, log lỗi và `finishJob(..., false, message)`.

#### B03 · P1 · "Duyệt & tiếp tục" luôn thất bại 409
- **Vị trí:** `studio/server/workflow.ts:138-151`, `studio/server/pipeline.ts:770-776`, `studio/src/components/Operations.tsx:82-83`
- **Root cause:** UI gọi `/workflow/approve` trước; route này đã chuyển `currentStage` sang stage kế. Sau đó UI gọi `/pipeline/continue`; route này chỉ chấp nhận khi `currentStage` vẫn là approval gate → luôn 409.
- **Ảnh hưởng:** approval gate không thể resume bằng nút trên UI; người dùng buộc phải bấm "Chạy toàn bộ".
- **Hướng sửa:** cho `/pipeline/continue` tự thực hiện approve nếu đang ở gate rồi chạy tiếp, và UI chỉ gọi một endpoint; hoặc bỏ lời gọi approve ở UI và để continue xử lý cả hai.

#### B04 · P1 · QA đọc sai FPS và có thể PASS video thiếu audio / preview nửa độ phân giải
- **Vị trí:** `studio/server/pipeline.ts:391, 419, 424` (nguồn `fps` tại `studio/server/remotionRoutes.ts:52`)
- **Root cause:** `probeMediaFile()` trả `r_frame_rate` dạng phân số `"30/1"`; `Number("30/1")` = `NaN` nên check `Number(probe.fps) === 30` gần như luôn false. `status` chỉ dựa vào `width/height`, bỏ qua `audioCodec` và `fps`. `PREVIEW_RENDER` dùng `scale = 0.5` nhưng `VISUAL_QA` vẫn kiểm tra `1080x1920`.
- **Ảnh hưởng:** checklist QA luôn báo sai FPS; video câm vẫn PASS nếu đúng độ phân giải; QA preview luôn `NEEDS_REVIEW`.
- **Hướng sửa:** parse phân số FPS (`num/den`), đưa audio/fps vào điều kiện status, và truyền scale/kỳ vọng độ phân giải theo loại render.

#### B05 · P1 · Schema SEO lệch giữa pipeline, validator và UI
- **Vị trí:** `studio/server/pipeline.ts:520-530`, `studio/server/store.ts:531-537`, `studio/src/components/ProjectWorkspace.tsx:167`
- **Root cause:** pipeline ghi `title/titles/description/tags`; validator và UI dùng `titleOptions/hashtags/tags`. Pipeline ghi thẳng `writeProjectJson()` nên bỏ qua `validateSeo()`.
- **Ảnh hưởng:** SEO do AI sinh không hiển thị ở các ô UI tương ứng (mất kết quả). Với project có `seo.json` thiếu mảng `titleOptions`/`hashtags`, tab SEO ném `TypeError: cannot read properties of undefined (reading 'join')` → trắng màn hình. Hiện các project trong repo đều có đủ mảng nên lỗi crash chưa xảy ra, nhưng dữ liệu pipeline ghi vẫn sai.
- **Hướng sửa:** dùng chung một hàm normalize SEO; pipeline phải map về `titleOptions/hashtags`; UI thêm fallback `?? []`.

#### B06 · P1 · `getOllamaBaseUrl()` đọc sai file khi server chạy từ `studio/`
- **Vị trí:** `studio/server/models.ts:653-663` (dòng 656 `dataFile(process.cwd())`), caller `studio/server/pipeline.ts:86`, `studio/server/app.ts:248`
- **Root cause:** `dataFile()` cần `repoRoot`; hàm lại truyền `process.cwd()`. `npm run dev`/`npm start` chạy với cwd = `studio/`, nên đường dẫn thành `studio/studio/.data/models-center.json` → không tồn tại → luôn fallback `http://127.0.0.1:11434`.
- **Ảnh hưởng:** user cấu hình Ollama ở host/port khác trong Models Center thì pipeline và idea research vẫn gọi port mặc định → sai endpoint, fail stage.
- **Hướng sửa:** đổi signature thành `getOllamaBaseUrl(repoRoot)` và cập nhật 2 caller; hoặc đọc qua `loadData(repoRoot)`.

#### B07 · P1 · Ghi `models-center.json` không lock, tmp cố định → mất dữ liệu/500
- **Vị trí:** `studio/server/models.ts:158-164`
- **Root cause:** hai request đồng thời (connect/refresh/test) cùng `loadData` → cùng ghi `${file}.tmp` → cùng `rename`. Request sau `rename` có thể `ENOENT`, hoặc rename file đang ghi dở của request kia → JSON hỏng.
- **Ảnh hưởng:** mất provider/catalog/usage vừa lưu; lần đọc sau hỏng JSON lại bị B08 nuốt lỗi và reset.
- **Hướng sửa:** dùng writeAtomic với tmp duy nhất (UUID) + một promise queue/mutex cho toàn bộ read-modify-write của `models-center.json`.

#### B08 · P1 · `loadData()` nuốt mọi lỗi, kể cả JSON hỏng
- **Vị trí:** `studio/server/models.ts:143-156`
- **Root cause:** `catch { return default }` bắt cả `SyntaxError`, `EACCES`, `EISDIR`.
- **Ảnh hưởng:** file hỏng/quyền lỗi bị coi là "chưa cấu hình"; lần `saveData` kế tiếp ghi đè mất toàn bộ credentials/catalog cũ.
- **Hướng dẫn sửa:** chỉ fallback khi `ENOENT`; JSON hỏng thì throw `HttpError(500)` kèm tên file, hoặc backup `.bak` rồi mới reset có chủ đích.

#### B09 · P1 · Một key không giải mã được làm hỏng toàn bộ `/api/models/providers`
- **Vị trí:** `studio/server/models.ts:345` (và 411, 532)
- **Root cause:** `decryptSecret()` ném lỗi nếu `STUDIO_SECRET` đổi hoặc dữ liệu hỏng; vòng `map` providers không có try/catch riêng.
- **Ảnh hưởng:** toàn bộ Models Center trả 500, không provider nào hiển thị.
- **Hướng sửa:** bọc từng provider, trả `status: "Error"`, `lastError` thay vì ném; hoặc migrate key cũ.

#### B10 · P1 · Ghi `workflow.json` không lock, tmp cố định
- **Vị trí:** `studio/server/workflow.ts:88-96`
- **Root cause:** giống B07; `pipeline` và các route approve/advance/pause cùng read-modify-write một file, tmp `${file}.tmp`.
- **Ảnh hưởng:** mất tiến độ stage, history ghi đè, JSON hỏng; kết hợp B11 thành reset về RESEARCH.
- **Hướng sửa:** writeAtomic tmp duy nhất + mutex theo đường dẫn workflow; hoặc một `WorkflowStore` duy nhất.

#### B11 · P1 · `loadWorkflowState()` nuốt lỗi và không validate shape
- **Vị trí:** `studio/server/workflow.ts:70-86`
- **Root cause:** `catch` mọi lỗi trả state mặc định; `JSON.parse` được cast thẳng `as WorkflowState`, không kiểm tra `history`/`approvals`.
- **Ảnh hưởng:** file hỏng làm UI tưởng mọi thứ quay về `RESEARCH`; lần save sau ghi đè mất workflow thật. File thiếu `history` gây `TypeError` trong `runPipeline`.
- **Hướng sửa:** chỉ fallback khi `ENOENT`; validate schema và merge default; JSON hỏng thì giữ file gốc và báo lỗi.

#### B12 · P1 · `/qa/run` rò `activeRuns` khi `executeStage` ném
- **Vị trí:** `studio/server/pipeline.ts:720-724`
- **Root cause:** `activeRuns.delete(key)` nằm sau `await executeStage`; lỗi nhảy tới `catch (error) { next(error) }` ở dòng 730-731, không có `finally`.
- **Ảnh hưởng:** project bị khoá vĩnh viễn với mọi route pipeline cho đến khi restart server.
- **Hướng sửa:** bao bằng `try/finally`, xoá khi đúng `jobId`.

#### B13 · P1 · `runPipeline` để workflow ở trạng thái `running` khi stage ném
- **Vị trí:** `studio/server/pipeline.ts:632-634`
- **Root cause:** catch ngoài chỉ `finishJob`, không cập nhật `state.status`/history.
- **Ảnh hưởng:** UI hiển thị "running" mãi; các thao tác advance/approve bị sai ngữ cảnh.
- **Hướng sửa:** trong catch, load lại state, set `failed`/`cancelled`, đóng history entry cuối, save.

#### B14 · P1 · Job voice có thể kẹt `running`; restart không đối soát job mồ côi
- **Vị trí:** `studio/server/app.ts:348, 358-394`; `studio/server/index.ts:8-12`
- **Root cause:** nếu `spawn()` ném đồng bộ sau khi job đã persist, job giữ `running` và không có entry trong `running` map. Khi server restart giữa job, `jobs.json` vẫn `running`; route voice kiểm tra `jobs.json` nên chặn mọi lần chạy sau.
- **Ảnh hưởng:** TTS của project bị chặn vĩnh viễn; UI không có nút reset job.
- **Hướng sửa:** bọc spawn trong try/catch và finalize job; khi khởi động, đánh dấu các job `running` thành `interrupted` (đã có type) hoặc kiểm tra PID sống.

#### B15 · P1 · Route voice không dọn metadata trong `beats.vo`, khác pipeline
- **Vị trí:** `studio/server/app.ts:354-360` so với `studio/server/pipeline.ts:330-345`
- **Root cause:** pipeline strip `[...]`, `"minh họa 2d cho:"` trước khi TTS; route `/voice` spawn thẳng script với `beats.json` gốc.
- **Ảnh hưởng:** TTS đọc cả nhãn beat (`[0–5s | HOOK]`, `[28–38s | CÚ BẤT NGỜ]`), caption chứa metadata. Bằng chứng lịch sử: `remotion/src/shots/short-45-y-tuong-moi/AutoShort45YTuongMoi.tsx:107` (`"lò. 28–38s"`) và `:112` (`"CÚ BẤT NGỜ"`). `beats.json` hiện đã sạch nên file TSX là dấu vết của lần chạy trước, nhưng route vẫn có thể tái diễn.
- **Hướng sửa:** tách helper `cleanVoText(beats)` dùng chung cho cả hai đường trước khi spawn TTS.

#### B16 · P1 · `shotDir`/`compositionId` không phân biệt track → ghi đè chéo
- **Vị trí:** `studio/server/tsxGenerator.ts:128-131`
- **Root cause:** đường dẫn `remotion/src/shots/<slug>` và `compId = Auto<Pascal(slug)>` chỉ dùng slug; slug có thể trùng giữa `shorts`, `ai-shorts`, `vox-shorts` (và các slug khác nhau có thể normalize về cùng Pascal).
- **Ảnh hưởng:** project này ghi đè TSX của project khác; `gen-registry` bỏ composition trùng id; render nhầm nội dung.
- **Hướng sửa:** đưa `track` vào thư mục và/hoặc prefix `compId` (`AutoShorts...`, `AutoVox...`), hoặc hash ngắn của `track/slug`.

#### B17 · P1 · Ghi `beats.json` ở stage REMOTION xoá `scriptApprovedAt`
- **Vị trí:** `studio/server/store.ts:401-409`, caller `studio/server/pipeline.ts:296-299`
- **Root cause:** `writeProjectJson()` coi mọi thay đổi `beats.json` là thay đổi nội dung kịch bản và xoá approval. Stage REMOTION chỉ thêm `composition` vào beats.
- **Ảnh hưởng:** sau khi render/regenerate TSX, script bị coi là chưa duyệt; lần tạo voice sau bị 409 dù kịch bản không đổi.
- **Hướng sửa:** thêm option `invalidateScriptApproval` (mặc định true); pipeline truyền `false` cho các ghi thuần kỹ thuật.

#### B18 · P1 · `ASSET_PREPARATION` ghi đè manifest khi JSON hỏng
- **Vị trí:** `studio/server/pipeline.ts:305-315`
- **Root cause:** `.catch(() => ({ schemaVersion: 1, assets: [] }))` biến lỗi parse thành dữ liệu rỗng, sau đó `fs.writeFile` ghi đè file gốc.
- **Ảnh hưởng:** mất toàn bộ asset list có thể phục hồi được.
- **Hướng sửa:** phân biệt `ENOENT` với JSON hỏng; JSON hỏng thì fail stage, không ghi đè; ghi atomic.

#### B19 · P2 · `page`/`limit` của catalog nhận `NaN`
- **Vị trí:** `studio/server/models.ts:455-456`
- **Root cause:** `Math.max(1, Number(query))` với chuỗi không phải số → `NaN`; `slice(NaN, NaN)` trả mảng rỗng.
- **Ảnh hưởng:** `?limit=abc` trả trang rỗng thay vì lỗi 400 hoặc giá trị mặc định.
- **Hướng sửa:** helper `positiveInt(value, fallback)`.

#### B20 · P2 · `detectLocalEnvironment()` chạy `spawnSync` dày đặc trên mỗi request dashboard
- **Vị trí:** `studio/server/envDetect.ts:43-114` (spawn tại 30-41, 50-55, 68, write 110-112)
- **Root cause:** không cache; mỗi lần `/api/dashboard`, `/api/integrations`, `/api/environment`, voice stage đều chạy nhiều tiến trình đồng bộ, chặn event loop; ghi file trực tiếp không atomic.
- **Ảnh hưởng:** UI/SSE bị đơ vài giây mỗi 15s poll; file `env-detected.json` có thể ghi đè dở.
- **Hướng sửa:** cache TTL (30-60s), gom một `spawnSync` batch hoặc chuyển sang async `execFile`, ghi atomic.

#### B21 · P2 · FFprobe và registry refresh chạy đồng bộ trong request handler
- **Vị trí:** `studio/server/remotionRoutes.ts:26-33, 35-39`
- **Root cause:** `spawnSync` với timeout 30s/15s.
- **Ảnh hưởng:** toàn bộ API/SSE bị chặn trong lúc render QA/registry.
- **Hướng sửa:** `execFile` async + `Promise`, hoặc worker thread.

#### B22 · P2 · `listProjects()` quét lại toàn bộ project và `remotion/out` cho từng project
- **Vị trí:** `studio/server/store.ts:191-248`, `265-283`, caller `380-393` (`loadProject` gọi `listProjects`)
- **Root cause:** mỗi project gọi `findProjectRenders` → `findRenders` đọc lại `remotion/out`; `loadProject` lại chạy `listProjects` toàn bộ.
- **Ảnh hưởng:** độ phức tạp O(P×R) mỗi lần mở project/poll 4s; càng nhiều project càng chậm.
- **Hướng sửa:** cache danh sách render theo mtime thư mục; hoặc `listProjects({ slug })` để `loadProject` chỉ đọc 1 project.

#### B23 · P2 · Ba cấu trúc tăng vô hạn (memory/file leak)
- **Vị trí:** `studio/server/agentRoutes.ts:14, 29-38`; `studio/server/app.ts:77-86`; `studio/server/models.ts:571-589`
- **Root cause:** `workers` Map không bao giờ xoá agent offline; `lastEmittedStatus` giữ một entry cho mỗi jobId; `usage` array trong `models-center.json` chỉ append.
- **Ảnh hưởng:** RAM tăng theo thời gian; file model phình dần; snapshot agent trả về cả worker chết.
- **Hướng sửa:** TTL eviction cho workers; xoá `lastEmittedStatus` khi job kết thúc/lưu tối đa N; cap usage (ví dụ 500) trước khi ghi.

#### B24 · P2 · SSE thiếu xử lý lỗi; nhiều `void persistJob()` không bắt rejection
- **Vị trí:** `studio/server/app.ts:73-76, 381-392, 401-408`
- **Root cause:** `emit()` ghi trực tiếp vào mọi response mà không kiểm tra `writableEnded/destroyed`; response không có listener `error`; `persistJob` được gọi fire-and-forget ở handler `child.on("error"/"close")`.
- **Ảnh hưởng:** client ngắt đột ngột hoặc lỗi đĩa có thể tạo unhandled error/rejection → crash server.
- **Hướng sửa:** thêm `res.on("error", cleanup)`, kiểm tra trạng thái trước khi write, `void persistJob(job).catch(...)`.

#### B25 · P2 · `readAllowedFile()` chỉ kiểm tra path lexically trước khi realpath
- **Vị trí:** `studio/server/store.ts:449-459`
- **Root cause:** `allowedRoots` được kiểm tra trên `path.resolve()`; sau đó `assertInsideRepo()` chỉ đảm bảo nằm trong repo, không đảm bảo nằm trong allowed root.
- **Ảnh hưởng:** một symlink trong `shorts/` trỏ sang `studio/.data/` cho phép đọc file ngoài allowed root (ví dụ credentials đã mã hoá).
- **Hướng sửa:** sau `realpath`, kiểm tra lại `allowedRoots` bằng realpath của root.

#### B26 · P2 · Đọc JSON thiếu validate shape
- **Vị trí:** `studio/server/store.ts:174-178` (`readJobs`), `242-244` (`listProjects` swallow mọi lỗi)
- **Root cause:** `readJobs` trả `any[]` từ file; downstream gọi `.status`, `.projectSlug` trực tiếp. `listProjects` bắt mọi lỗi rồi `continue`, kể cả `HttpError`.
- **Ảnh hưởng:** một entry `null` trong `jobs.json` làm `/api/dashboard` ném 500; project hỏng bị ẩn hoàn toàn không log.
- **Hướng sửa:** validate từng job là object có `id/status`; log project bị bỏ qua thay vì nuốt im lặng.

#### B27 · P2 · Khoá mã hoá API key có default hardcode
- **Vị trí:** `studio/server/models.ts:97-100`
- **Root cause:** nếu thiếu `STUDIO_SECRET`, dùng chuỗi cố định trong source.
- **Ảnh hưởng:** API key đã lưu chỉ là obfuscation; ai có source + file JSON đều giải mã được.
- **Hướng sửa:** bắt buộc `STUDIO_SECRET` khi lưu key (hoặc sinh random lưu file quyền 600), cảnh báo rõ.

#### B28 · P2 · Express 4 runtime nhưng `@types/express` 5
- **Vị trí:** `studio/package.json:14, 20`
- **Root cause:** dependency và type không cùng major.
- **Ảnh hưởng:** type đúng với Express 5 nhưng runtime là 4 (ví dụ regex route ở `app.ts:462` chỉ chạy trên 4; nếu nâng lên 5 theo type sẽ crash).
- **Hướng sửa:** pin `@types/express@^4` hoặc nâng runtime lên Express 5 kèm sửa route regex.

### B. Studio UI

#### B29 · P2 · Effect của ProjectWorkspace reset tab mỗi khi `busy` đổi
- **Vị trí:** `studio/src/components/ProjectWorkspace.tsx:41-53` (dòng 52 `setTab(...)`)
- **Root cause:** `busy` nằm trong dependency array; mỗi lần lưu/chạy tab bị đặt lại về `initialTab`.
- **Ảnh hưởng:** người dùng đang sửa ở tab Storyboard, bấm lưu xong bị nhảy về Brief.
- **Hướng sửa:** tách effect reset tab khỏi effect đồng bộ draft; chỉ reset khi `project.slug`/`initialTab` đổi.

#### B30 · P2 · Polling 4s không chống request chồng/response cũ
- **Vị trí:** `studio/src/components/ProjectWorkspace.tsx:55-67`
- **Root cause:** `setInterval` gọi `load()` không quan tâm request trước đã xong chưa; `live` chỉ chặn setState sau unmount, không chặn response cũ về sau.
- **Ảnh hưởng:** mạng chậm → nhiều request đồng thời; response cũ ghi đè dữ liệu mới.
- **Hướng sửa:** cờ `inFlight`, `AbortController`, hoặc timeout đệ quy sau khi request xong.

### C. Remotion & render

#### B31 · P0 · `Antiguil.tsx` dùng shorthand `opacity` không tồn tại → render crash
- **Vị trí:** `remotion/src/shots/short-30/Antiguil.tsx:150` (component 141-158, dùng tại 284 với `REVEAL_TILT` tính ở 84)
- **Root cause:** `{ opacity }` là shorthand cho biến `opacity` chưa khai báo. `REVEAL_TILT` > 0.01 trong khoảng 17s-23s nên component được render.
- **Ảnh hưởng:** `ReferenceError: opacity is not defined` khi Remotion render frame trong khoảng reveal → cả composition `Short30...` fail.
- **Hướng sửa:** truyền prop `opacity` hoặc thay bằng giá trị cụ thể (ví dụ `opacity: progress`).

#### B32 · P1 · `Math.random()` trong Remotion shot → render không deterministic
- **Vị trí:** `remotion/src/shots/topic2/Short2Phosphor.tsx:130-131`
- **Root cause:** toạ độ LED được random mỗi lần render mỗi frame.
- **Ảnh hưởng:** hình nhấp nháy mỗi frame; render song song nhiều chunk cho kết quả khác nhau; preview khác final.
- **Hướng sửa:** dùng hàm deterministic từ index/frame (hash hoặc `Math.sin(i * k)`).

#### B33 · P1 · `render-one.mjs` dùng `-shortest` khi mux audio → cắt mất đuôi video
- **Vị trí:** `remotion/scripts/render-one.mjs:71-78` (dòng 76)
- **Root cause:** `-shortest` kết thúc output theo stream ngắn nhất. `voice.wav` dài đúng `beats.format.durationSec`, còn composition có thể dài hơn (tsxGenerator lấy max scene end).
- **Ảnh hưởng:** nếu scene cuối kéo dài hơn voice, phần cuối video bị mất khỏi file final.
- **Hướng sửa:** bỏ `-shortest`, dùng `-t <video duration>` hoặc `apad` cho audio tới hết video.

#### B34 · P1 · `Short4Candle.tsx` không typecheck (`float` không tồn tại)
- **Vị trí:** `remotion/src/shots/topic4/Short4Candle.tsx:53` (và `:59`, `:121`, `:200`)
- **Root cause:** `opacity: float` là type không tồn tại trong TS; `points` nhận `number[]` thay vì string.
- **Ảnh hưởng:** `tsc --noEmit` trong remotion fail; `points` dạng mảng hiện may mắn được React stringify thành chuỗi hợp lệ nhưng không được đảm bảo.
- **Hướng sửa:** `opacity: number`; join mảng thành chuỗi toạ độ SVG.

#### B35 · P2 · Nhiều prop bị bỏ qua/không đúng type ở shot cũ
- **Vị trí:** `remotion/src/shots/topic1/Short1Mirror.tsx:79, 91, 116, 153, 166`; `remotion/src/shots/topic2/Short2Phosphor.tsx:98, 135, 167`; `remotion/src/shots/topic3/Short3Flicker.tsx:205`
- **Root cause:** truyền `x` cho component không nhận `x`; truyền number (0..1) cho prop boolean `isDark` (và các prop boolean tương tự); gắn attribute `animation` không hợp lệ lên SVG circle.
- **Ảnh hưởng:** vị trí/màu có thể sai nhưng không báo lỗi runtime; `animation` không có tác dụng.
- **Hướng sửa:** sửa prop contract của component (thêm `x`, đổi `isDark` sang `number` có ngưỡng) hoặc sửa call site cho đúng type.

#### B36 · P2 · File `*.video-only.mp4` còn lại chặn retry render
- **Vị trí:** `remotion/scripts/render-one.mjs:42, 56-58, 68-81`
- **Root cause:** kiểm tra `existsSync(outPath)` nhưng `renderMedia` ghi vào `rawRenderPath` với `overwrite: false`; nếu mux thất bại, raw file còn lại.
- **Ảnh hưởng:** lần render lại cùng output path fail vì raw đã tồn tại.
- **Hướng sửa:** dọn raw trong `finally` khi thất bại, hoặc dùng tmp duy nhất và `overwrite: true` cho tmp.

#### B37 · P2 · Bulk render dừng toàn bộ khi một shot lỗi
- **Vị trí:** `remotion/scripts/render-all.mjs:30-58`
- **Root cause:** vòng lặp không try/catch từng shot.
- **Ảnh hưởng:** một shot lỗi làm các shot sau không được render.
- **Hướng sửa:** catch per-shot, ghi lỗi, tiếp tục; exit code khác 0 nếu có lỗi.

#### B38 · P2 · `gen-registry` đệ quy theo symlink và bỏ qua shot hỏng trong im lặng
- **Vị trí:** `remotion/scripts/gen-registry.mjs:24-32, 61-63`
- **Root cause:** `statSync` follow symlink → thư mục vòng lặp gây đệ quy vô hạn; config không parse được chỉ `console.warn`.
- **Ảnh hưởng:** treo/stack overflow; shot biến mất khỏi registry mà pipeline vẫn tưởng thành công.
- **Hướng sửa:** `lstatSync` + skip symlink hoặc theo dõi `realpath`; đếm và trả exit code khác 0 khi có shot bị skip.

### D. Python tools

#### B39 · P1 · Retry TTS của `gen_voice_vieneu.py` vô dụng vì xoá file input
- **Vị trí:** `tools/gen_voice_vieneu.py:41-59` (xoá txt tại dòng 54)
- **Root cause:** txt được ghi 1 lần trước vòng lặp; sau lần fail đầu bị `os.remove`, các lần retry chạy lệnh với file input không còn.
- **Ảnh hưởng:** lần retry luôn fail; lỗi tạm thời của TTS biến thành fail cứng sau 3 lần.
- **Hướng sửa:** ghi lại txt trước mỗi attempt (hoặc chỉ xoá sau khi thành công).

#### B40 · P1 · `auto_sfx.py --mix` trỏ preview không tồn tại
- **Vị trí:** `tools/auto_sfx.py:207-208, 215-220, 244-246`
- **Root cause:** preview mặc định `remotion/out/<Composition>-voiced.mp4`; convention hiện tại của pipeline là `<slug>-<compId>-<mode>-<stamp>.mp4` và hậu tố `-voiced` không còn được tạo. Với beats không có `composition`, `composition` được đoán từ slug có thể khác `compId` (`Auto...`).
- **Ảnh hưởng:** `--mix` luôn báo "missing preview" trừ khi người dùng tự truyền `--preview`.
- **Hướng sửa:** lấy render mới nhất từ `project.json/renders` hoặc `remotion/out`; bỏ convention `-voiced`.

#### B41 · P1 · `capture_web.py` gọi `taskkill` trên macOS/Linux
- **Vị trí:** `tools/capture_web.py:207-210`
- **Root cause:** lệnh Windows được gọi vô điều kiện trong `finally`.
- **Ảnh hưởng:** trên macOS (môi trường hiện tại) `FileNotFoundError` che lỗi gốc và không tắt VS Code server.
- **Hướng sửa:** `if os.name == "nt": taskkill else: server.terminate(); server.wait(timeout=...)`.

#### B42 · P2 · `auto_sfx.py` IndexError khi chỉ có 1 dòng và không có số
- **Vị trí:** `tools/auto_sfx.py:179`
- **Root cause:** `next(..., 1)` trả 1 khi không tìm thấy, nhưng `lines` chỉ có index 0.
- **Ảnh hưởng:** crash với short 1 dòng.
- **Hướng sửa:** default 0 hoặc clamp theo `len(lines)-1`.

#### B43 · P2 · `mix_sfx.py` parse CLI sai khi option có value
- **Vị trí:** `tools/mix_sfx.py:69-78`
- **Root cause:** positional được lọc bằng so sánh với `str(end_override)` (`"60.0"` khác `"60"`), `out_override`, `preview_override`; value của `--end` vẫn lọt vào positional.
- **Ảnh hưởng:** `mix_sfx.py --end 60 plan.json` mở file `"60"` → crash.
- **Hướng sửa:** dùng `argparse` hoặc index-based parser.

#### B44 · P2 · `gen_voice_local.py` window âm và trọng số caption sai với tiếng Việt
- **Vị trí:** `tools/gen_voice_local.py:409-411`; `:297-306` (dòng 299)
- **Root cause:** `window = next_start - start - 0.05` không clamp; nếu `vo` overlap hoặc dòng cuối vượt duration → window âm → `atempo` âm. `proportional()` tính độ dài token bằng `[a-zA-Z0-9]`, tiếng Việt bị bỏ dấu → mọi token còn ~2 ký tự.
- **Ảnh hưởng:** ffmpeg fail; phân bổ thời gian caption không theo độ dài thật.
- **Hướng sửa:** `window = max(0.1, ...)`; dùng `len(tok)` hoặc đếm theo âm tiết.

#### B45 · P2 · Ghi `beats.json` qua `json.dump(open(...))` không đóng file
- **Vị trí:** `tools/gen_voice_local.py:442`; `tools/gen_voice_vieneu.py:174-175`
- **Root cause:** file handle không context manager, mở `"w"` (truncate) trước khi dump.
- **Ảnh hưởng:** nếu dump ném giữa chừng, `beats.json` bị cắt cụt; buffer chưa flush khi process kết thúc bất thường.
- **Hướng sửa:** `with open(...) as f: json.dump(...)` + ghi tmp rồi `os.replace`.

#### B46 · P2 · `gen_longform_audio.py` chọn sai SFX và bỏ qua `--duck-db`
- **Vị trí:** `tools/gen_longform_audio.py:162-171` (dòng 169); `:236-237, 270, 361`
- **Root cause:** điều kiện `points >= best[1]` so điểm với gain (số âm) thay vì điểm best → thực tế "match cuối cùng thắng", không phải điểm cao nhất. `duck_db` được nhận nhưng không dùng trong filter graph.
- **Ảnh hưởng:** chọn sai âm thanh khi một beat khớp nhiều keyword; option `--duck-db` không có tác dụng.
- **Hướng sửa:** lưu `best_score` riêng; ánh xạ `duck_db` vào `sidechaincompress` (threshold/ratio/makeup).

#### B47 · P2 · `fetch_wikimedia_assets.py`: filename từ spec có thể thoát `out_dir`, ghi đè `-2`, manifest không atomic
- **Vị trí:** `tools/fetch_wikimedia_assets.py:322, 344-348, 368-370`
- **Root cause:** `downloaded_filename` không sanitize; nếu `-2` đã tồn tại thì mở `"wb"` ghi đè; manifest ghi trực tiếp cuối chương trình.
- **Ảnh hưởng:** ghi file ngoài thư mục asset; mất ảnh cũ; manifest hỏng khi bị ngắt.
- **Hướng sửa:** `os.path.basename` + whitelist, tìm hậu tố trống, ghi manifest atomic.

#### B48 · P2 · `capture_web.py` rò VS Code server nếu import Playwright lỗi
- **Vị trí:** `tools/capture_web.py:144-152`
- **Root cause:** server được start trước `try`, còn `from playwright...` nằm ngoài `try/finally`.
- **Ảnh hưởng:** thiếu Playwright → exception, server không bị tắt.
- **Hướng sửa:** đưa import và toàn bộ thân vào `try`, finally xử lý server.

### E. Hạ tầng, dữ liệu và dependency

#### B49 · P1 · Media asset bị gitignore toàn cục; 11/12 `staticFile()` trỏ file không tồn tại
- **Vị trí:** `.gitignore:37-44`; ví dụ `remotion/src/shots/short-24/Short24RoadGlow.tsx:52-54`, `remotion/src/shots/short-25-airplane-hole/Short25AirplaneHole.tsx:142, 279`, `remotion/src/shots/short-28/Short28Powerline.tsx:145`, `remotion/src/shots/zoroastrian-01/Visuals.tsx:234`, `remotion/src/shots/animation-proof/AnimationProof.tsx:50`, `remotion/src/shots/sumerian-underworld/SumerianUnderworld.tsx:28`
- **Root cause:** `*.mp3`, `*.wav`, `*.mp4`, `*.png`, `*.jpg` bị ignore toàn repo; `git ls-files media` chỉ có 4 JSON catalog. Các file media/project tương ứng không còn trên đĩa.
- **Ảnh hưởng:** clone mới không render được các composition dùng ảnh/SFX/nhạc; hiện tại 11 tham chiếu `staticFile` đã fail. Đây là lỗi tái lập (reproducibility) nghiêm trọng của kho.
- **Hướng sửa:** unignore có chọn lọc (`media/library/**`, `media/projects/**/assets/**`) hoặc dùng Git LFS; khôi phục các file đang thiếu từ nguồn gốc.

#### B50 · P2 · Path traversal trong dashboard server của animated-test-human
- **Vị trí:** `animated-test-human/serve.mjs:13-21`
- **Root cause:** kiểm tra `file.startsWith(root)` không có separator; `resolve(root, "../dist-evil/x")` vẫn qua. `readFileSync` trên đường dẫn là thư mục sẽ ném EISDIR (crash request handler).
- **Ảnh hưởng:** đọc file ngoài `dist`; crash server khi request thư mục.
- **Hướng sửa:** `const rel = path.relative(root, file); if (rel.startsWith("..") || path.isAbsolute(rel)) 404;` và `statSync(file).isFile()` trước khi đọc.

#### B51 · P2 · Build animated-test-human phụ thuộc `../remotion/node_modules`
- **Vị trí:** `animated-test-human/build.mjs:1, 7`
- **Root cause:** import esbuild từ node_modules của project khác.
- **Ảnh hưởng:** build fail nếu chỉ checkout subproject hoặc remotion chưa `npm install`.
- **Hướng sửa:** thêm esbuild vào devDependencies của animated-test-human (hoặc dùng workspace root).

---

## 3. Đánh giá mức độ ưu tiên

### P0 — Chết chương trình / không build / không chạy được

| ID | Vấn đề | Ảnh hưởng trực tiếp |
|---|---|---|
| B01 | `offset` undefined + sai arity trong tsxGenerator | `npm run build` fail; render TSX có thể crash |
| B02 | IIFE render không catch/finally | Unhandled rejection có thể kill Node; kẹt project |
| B31 | `opacity` shorthand trong Antiguil | Composition `short-30` crash khi render |

### P1 — Sai dữ liệu / sai kết quả

| ID | Vấn đề |
|---|---|
| B03 | Duyệt & tiếp tục luôn 409 |
| B04 | QA sai FPS, có thể PASS video thiếu audio, preview luôn NEEDS_REVIEW |
| B05 | SEO schema lệch, mất kết quả AI, có thể crash tab SEO |
| B06 | Ollama base URL bị bỏ qua khi chạy từ `studio/` |
| B07 | Ghi models data đè nhau, hỏng JSON |
| B08 | Đọc models data nuốt lỗi, dễ mất dữ liệu |
| B09 | Một key hỏng → cả Models Center 500 |
| B10 | Ghi workflow đè nhau |
| B11 | Đọc workflow hỏng → reset về RESEARCH |
| B12 | `/qa/run` rò lock project |
| B13 | Workflow kẹt `running` khi stage ném |
| B14 | Job voice kẹt running / stale sau restart |
| B15 | TTS đọc metadata, caption bẩn |
| B16 | Trùng shotDir/compId giữa các track |
| B17 | Ghi beats xoá script approval |
| B18 | Manifest asset bị ghi đè khi JSON hỏng |
| B32 | `Math.random` trong shot |
| B33 | `-shortest` cắt đuôi video |
| B34 | `Short4Candle` không typecheck |
| B39 | Retry TTS vô dụng |
| B40 | `auto_sfx --mix` trỏ preview sai |
| B41 | `capture_web` fail cleanup trên macOS |
| B49 | Media asset ngoài git; 11 tham chiếu staticFile thiếu file |

### P2 — Tối ưu hiệu năng / độ bền

| ID | Vấn đề |
|---|---|
| B19 | Catalog nhận `NaN` page/limit |
| B20 | `detectLocalEnvironment` chặn event loop mỗi request |
| B21 | FFprobe/registry `spawnSync` chặn server |
| B22 | `listProjects` O(P×R), `loadProject` quét toàn bộ |
| B23 | Rò rỉ `workers`, `lastEmittedStatus`, `usage` |
| B24 | SSE thiếu error handling; persist fire-and-forget |
| B25 | Symlink thoát allowed root khi đọc file |
| B26 | JSON đọc thiếu validate shape |
| B27 | Khoá mã hoá default hardcode |
| B28 | Express 4 + `@types/express` 5 |
| B29 | Effect reset tab khi busy |
| B30 | Polling 4s chồng request |
| B35 | Prop sai/không tồn tại ở shot cũ |
| B36 | Raw render còn lại chặn retry |
| B37 | Bulk render dừng khi 1 shot lỗi |
| B38 | `gen-registry` symlink loop / skip im lặng |
| B42 | `auto_sfx` IndexError |
| B43 | `mix_sfx` parse CLI sai |
| B44 | Window âm / trọng số tiếng Việt |
| B45 | Ghi beats không context manager |
| B46 | Chọn SFX sai / `--duck-db` vô dụng |
| B47 | Wikimedia filename traversal/overwrite/manifest |
| B48 | Rò server capture_web |
| B50 | Path traversal serve.mjs |
| B51 | Build phụ thuộc node_modules project khác |

---

## 4. Lộ trình sửa lỗi từng bước (Step-by-step Fix Plan)

> Mỗi task giới hạn **1–3 file**, độc lập dữ liệu với task khác trừ khi ghi rõ `Phụ thuộc`. Thứ tự đề xuất: đợt 1 (P0) → đợt 2 (P1) → đợt 3 (P2 backlog).

### Đợt 1 — P0 (làm ngay, chặn build/render)

**T01 · Sửa cue generation trong tsxGenerator** (B01)
- **File:** `studio/server/tsxGenerator.ts` (+ có thể thêm `studio/server/tests/tsxGenerator.test.ts`).
- **Việc làm:** truyền `scene.from` vào `loadWordCues`; dùng `offset = sceneStartFrame / fps`; default `fallback = []`; đảm bảo `cues` luôn là mảng.
- **Acceptance:** `cd studio && tsc --noEmit` hết 5 lỗi; render cue của scene 2 bắt đầu ≥ `from`; không còn `cues.length` trên `undefined`.

**T02 · Sửa `opacity` trong Antiguil** (B31)
- **File:** `remotion/src/shots/short-30/Antiguil.tsx`.
- **Việc làm:** đổi `opacity` thành giá trị `progress` (hoặc thêm prop `opacity` mặc định 1).
- **Acceptance:** `tsc` trong remotion không còn lỗi tại dòng 150; render thử frame trong khoảng 17-23s không ném ReferenceError.

**T03 · Bọc route render bằng try/catch/finally** (B02)
- **File:** `studio/server/pipeline.ts`.
- **Việc làm:** luôn delete `activeRuns` theo `jobId`; `finishJob` khi lỗi; log lỗi; không để unhandled rejection.
- **Acceptance:** giả lập `executeStage` reject → job thành `failed`, project chạy lại được, process không thoát.

### Đợt 2 — P1 (core correctness)

**T04 · Sửa luồng approve → continue** (B03)
- **File:** `studio/server/pipeline.ts`, `studio/src/components/Operations.tsx`.
- **Việc làm:** `/pipeline/continue` tự approve nếu đang ở gate rồi start; UI chỉ gọi continue (hoặc giữ approve nhưng continue chấp nhận stage kế tiếp).
- **Acceptance:** từ `FINAL_APPROVAL`, bấm "Duyệt & tiếp tục" chạy pipeline, không 409.

**T05 · Chuẩn hoá QA** (B04)
- **File:** `studio/server/pipeline.ts`.
- **Việc làm:** parse FPS phân số; status PASS yêu cầu video + audio + fps + độ phân giải theo mode; preview dùng expected scale.
- **Acceptance:** video 1080×1920@30 có audio → PASS; video câm → NEEDS_REVIEW; preview 540×960 → NEEDS_REVIEW theo mode preview.

**T06 · Thống nhất SEO schema** (B05)
- **File:** `studio/server/pipeline.ts`, `studio/server/store.ts`, `studio/src/components/ProjectWorkspace.tsx`.
- **Việc làm:** pipeline map sang `titleOptions/hashtags`; dùng `validateSeo`; UI fallback `?? []`.
- **Acceptance:** chạy SEO stage → tab SEO hiển thị đủ 3 tiêu đề/hashtag; không crash khi file thiếu field.

**T07 · `getOllamaBaseUrl(repoRoot)`** (B06)
- **File:** `studio/server/models.ts`, `studio/server/pipeline.ts`, `studio/server/app.ts`.
- **Việc làm:** đổi signature và 2 call site; chỉ đọc đúng `repoRoot/studio/.data/models-center.json`.
- **Acceptance:** đặt baseUrl khác 11434 trong Models Center → request Ollama đi đúng URL.

**T08 · Ghi/đọc models data an toàn** (B07, B08, B09)
- **File:** `studio/server/models.ts`.
- **Việc làm:** mutex read-modify-write; tmp UUID + rename; chỉ fallback `ENOENT`; decrypt từng provider có try/catch.
- **Acceptance:** 2 request connect đồng thời không mất provider; JSON hỏng trả lỗi rõ thay vì reset; 1 key hỏng không làm 500 toàn bộ.

**T09 · Ghi/đọc workflow an toàn** (B10, B11)
- **File:** `studio/server/workflow.ts`.
- **Việc làm:** mutex theo file; tmp UUID; validate shape + merge default; chỉ fallback `ENOENT`.
- **Acceptance:** approve và pipeline save đồng thời không mất history; file hỏng không bị ghi đè.

**T10 · Vòng đời `activeRuns` và state khi stage lỗi** (B12, B13)
- **File:** `studio/server/pipeline.ts`.
- **Việc làm:** `try/finally` cho `/qa/run`; trong `runPipeline` catch → load state, set failed/cancelled, đóng history, save.
- **Acceptance:** stage ném lỗi → project không bị 409; workflow hiển thị `failed`.

**T11 · Vòng đời job voice + đối soát khi khởi động** (B14)
- **File:** `studio/server/app.ts`, `studio/server/index.ts`.
- **Việc làm:** finalize job nếu spawn lỗi; lúc start server đánh dấu job `running` cũ thành `interrupted` (hoặc kiểm tra PID).
- **Acceptance:** kill server giữa TTS → restart → chạy voice lại được.

**T12 · Dùng chung bước dọn metadata TTS** (B15)
- **File:** `studio/server/app.ts`, `studio/server/pipeline.ts` (+ tách helper `studio/server/beats.ts` nếu cần).
- **Việc làm:** một hàm `cleanVoMetadata(beats)` gọi trước cả hai đường spawn TTS.
- **Acceptance:** beats có `[0–5s | HOOK]` → voice file không chứa metadata; caption sạch.

**T13 · Namespace shot theo track** (B16)
- **File:** `studio/server/tsxGenerator.ts`.
- **Việc làm:** `shotDir = remotion/src/shots/<track>/<slug>` hoặc prefix compId theo track; giữ tương thích file cũ hoặc migrate.
- **Acceptance:** hai project cùng slug ở 2 track sinh 2 composition id khác nhau.

**T14 · Không xoá script approval khi ghi beats kỹ thuật** (B17)
- **File:** `studio/server/store.ts`, `studio/server/pipeline.ts`.
- **Việc làm:** option `invalidateScriptApproval`; REMOTION truyền `false`.
- **Acceptance:** chạy REMOTION stage xong `scriptApprovedAt` vẫn còn.

**T15 · Harden ASSET_PREPARATION** (B18)
- **File:** `studio/server/pipeline.ts`.
- **Việc làm:** phân biệt `ENOENT` và JSON hỏng; ghi atomic; không ghi đè khi parse lỗi.
- **Acceptance:** manifest hỏng → stage fail, file gốc còn nguyên.

**T16 · Bỏ `Math.random` khỏi shot** (B32)
- **File:** `remotion/src/shots/topic2/Short2Phosphor.tsx`.
- **Việc làm:** thay bằng deterministic từ `i`/`frame`.
- **Acceptance:** render 2 lần cho output giống nhau.

**T17 · Sửa mux render + cleanup** (B33, B36)
- **File:** `remotion/scripts/render-one.mjs`.
- **Việc làm:** bỏ `-shortest`; dùng `-t` theo video; dọn raw trong `finally`.
- **Acceptance:** voice ngắn hơn video → output giữ đủ đuôi video; retry sau lỗi chạy được.

**T18 · Sửa type `Short4Candle`** (B34)
- **File:** `remotion/src/shots/topic4/Short4Candle.tsx`.
- **Việc làm:** `float` → `number`; join points; sửa các prop còn lại.
- **Acceptance:** `cd remotion && tsc --noEmit` hết lỗi ở file này.

**T19 · Chính sách media asset** (B49)
- **File:** `.gitignore` (+ thao tác khôi phục asset).
- **Việc làm:** unignore `media/library/**`, `media/projects/**/assets/**` (hoặc LFS); khôi phục 11 file đang thiếu.
- **Acceptance:** fresh clone có đủ file cho mọi `staticFile`; script kiểm tra refs báo 0 missing.

**T20 · Fix path traversal serve.mjs** (B50)
- **File:** `animated-test-human/serve.mjs`.
- **Việc làm:** `path.relative` + kiểm tra `..`/absolute; `isFile()` trước khi đọc; bọc try/catch.
- **Acceptance:** request `/../package.json` trả 404; request thư mục không crash.

**T21 · Sửa retry TTS** (B39)
- **File:** `tools/gen_voice_vieneu.py`.
- **Việc làm:** ghi lại txt trước mỗi attempt; chỉ xoá khi thành công.
- **Acceptance:** mock lệnh fail 2 lần rồi thành công → lần 3 pass.

**T22 · Sửa preview path của auto_sfx** (B40)
- **File:** `tools/auto_sfx.py` (+ `tools/mix_sfx.py` nếu cần).
- **Việc làm:** resolve render mới nhất từ `remotion/out`/project renders; bỏ convention `-voiced`.
- **Acceptance:** `auto_sfx --mix` chạy được trên short hiện có.

**T23 · Terminate server cross-platform trong capture_web** (B41)
- **File:** `tools/capture_web.py`.
- **Việc làm:** nhánh `os.name == "nt"` cho taskkill, còn lại `terminate()/wait()`.
- **Acceptance:** chạy trên macOS không còn FileNotFoundError; VS Code server được tắt.

### Đợt 3 — P2 (backlog, độc lập)

**T24 · Validate catalog query + pin express types** (B19, B28)
- **File:** `studio/server/models.ts`, `studio/package.json`.
- **Việc làm:** helper `positiveInt`; đổi `@types/express` về ^4 (hoặc nâng runtime).

**T25 · Cache & async hoá env detection** (B20)
- **File:** `studio/server/envDetect.ts`.
- **Việc làm:** cache TTL, `execFile` async hoặc gom batch, ghi atomic.

**T26 · Async hoá FFprobe/registry refresh** (B21)
- **File:** `studio/server/remotionRoutes.ts`.
- **Việc làm:** `execFile` promise hoá; cập nhật caller nếu cần.

**T27 · Tối ưu store scan** (B22)
- **File:** `studio/server/store.ts`.
- **Việc làm:** cache render list theo mtime; `listProjects` nhận filter slug để `loadProject` không quét toàn bộ.

**T28 · Dọn rò rỉ bộ nhớ** (B23)
- **File:** `studio/server/agentRoutes.ts`, `studio/server/app.ts`, `studio/server/models.ts`.
- **Việc làm:** TTL worker, xoá `lastEmittedStatus`, cap `usage`.

**T29 · Harden SSE & persist** (B24)
- **File:** `studio/server/app.ts`.
- **Việc làm:** `res.on("error")`, check destroyed, bắt rejection của persist.

**T30 · Harden path & JSON readers** (B25, B26)
- **File:** `studio/server/store.ts`.
- **Việc làm:** re-check allowed root sau realpath; validate job shape; log project skip.

**T31 · Bắt buộc secret mã hoá** (B27)
- **File:** `studio/server/models.ts`, `.env.example`.
- **Việc làm:** từ chối lưu key nếu không có `STUDIO_SECRET`; hướng dẫn generate.

**T32 · Sửa effect/polling ProjectWorkspace** (B29, B30)
- **File:** `studio/src/components/ProjectWorkspace.tsx`.
- **Việc làm:** tách effect tab; in-flight guard/abort cho polling.

**T33 · Sửa prop shot cũ** (B35)
- **File:** `remotion/src/shots/topic1/Short1Mirror.tsx`, `remotion/src/shots/topic2/Short2Phosphor.tsx`, `remotion/src/shots/topic3/Short3Flicker.tsx`.
- **Việc làm:** sửa contract component hoặc call site; bỏ attribute `animation`.

**T34 · Bulk render & registry** (B37, B38)
- **File:** `remotion/scripts/render-all.mjs`, `remotion/scripts/gen-registry.mjs`.
- **Việc làm:** catch per-shot; skip symlink; exit code khi skip.

**T35 · Sửa CLI/small logic Python** (B42, B43)
- **File:** `tools/auto_sfx.py`, `tools/mix_sfx.py`.
- **Việc làm:** clamp index; argparse cho mix_sfx.

**T36 · Sửa alignment/caption Python** (B44, B45)
- **File:** `tools/gen_voice_local.py`, `tools/gen_voice_vieneu.py`.
- **Việc làm:** clamp window; weight token tiếng Việt; ghi beats atomic.

**T37 · Sửa longform audio** (B46)
- **File:** `tools/gen_longform_audio.py`.
- **Việc làm:** track best score; dùng `duck_db`.

**T38 · Sửa Wikimedia asset tool** (B47)
- **File:** `tools/fetch_wikimedia_assets.py`.
- **Việc làm:** sanitize filename, tránh ghi đè `-2`, ghi manifest atomic.

**T39 · Sửa leak capture_web** (B48)
- **File:** `tools/capture_web.py`.
- **Việc làm:** đưa import Playwright và thân vào try, finally tắt server.

**T40 · Giảm coupling build narrator** (B51)
- **File:** `animated-test-human/build.mjs`, `animated-test-human/package.json`.
- **Việc làm:** thêm esbuild vào devDependencies của subproject.

---

### Thứ tự thực thi đề xuất

```text
Đợt 1: T01 → T03 → T02                (P0, chặn build/render)
Đợt 2a: T04 → T05 → T06 → T07         (đúng kết quả pipeline)
Đợt 2b: T08 → T09 → T10 → T11 → T12   (bền dữ liệu/process)
Đợt 2c: T13 → T14 → T15 → T19         (nhất quán dữ liệu & asset)
Đợt 2d: T16 → T17 → T18 → T20 → T21 → T22 → T23
Đợt 3: T24 … T40 (backlog P2, chạy song song theo nhóm file)
```

**Definition of Done cho mỗi task**
1. `tsc --noEmit` của workspace liên quan sạch hơn trước (không thêm lỗi mới).
2. Có test tái hiện bug trước khi sửa (ưu tiên studio server; tối thiểu là test thủ công ghi rõ bước).
3. Không đổi hành vi ngoài phạm vi bug.
4. Ghi chú ngắn vào PR: bug ID, file, root cause, cách kiểm chứng.
