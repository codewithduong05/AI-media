# Pipeline Inventory — ĐỦ THỨ HAY Studio

Generated during Phase 0 Audit on branch `yt-duthuhay` (commit `e287e43`).

## 1. Web Control Plane (`studio/`)
- **Frontend**: React 18 + Vite + TypeScript (`studio/src/App.tsx`, `studio/src/components/*`).
- **Backend**: Express + TypeScript (`studio/server/index.ts`, `studio/server/app.ts`, `studio/server/store.ts`, `studio/server/types.ts`).
- **Existing API routes**:
  - `GET /api/health`, `GET /api/dashboard`, `GET /api/integrations`
  - `GET/POST /api/ideas`, `PATCH/DELETE /api/ideas/:id`, `POST /api/ideas/:id/create-project`
  - `GET /api/projects`, `GET /api/projects/:track/:slug`
  - `PUT /api/projects/:track/:slug/{script,research,storyboard,qa,seo}`
  - `POST /api/projects/:track/:slug/approve-script`
  - `POST /api/projects/:track/:slug/voice`
  - `GET /api/jobs`, `GET /api/jobs/stream` (SSE), `POST /api/jobs/:id/cancel`
  - `GET /api/media`, `GET /api/renders`, `GET /api/file`, `GET /api/settings`

## 2. Remotion Render Engine (`remotion/`)
- **Packages**: `remotion@^4.0.486`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/cli`, `@remotion/google-fonts`, `@remotion/paths`, `@remotion/shapes`.
- **Scripts**:
  - `remotion/scripts/gen-registry.mjs`: Generates composition registry from `remotion/src/shots/`.
  - `remotion/scripts/render-all.mjs`: Renders compositions to `remotion/out/`.
- **Outputs**: `remotion/out/*.mp4` and per-project `output/` folders.

## 3. TTS & Audio (`tools/`)
- **Config**: `tools/voice_config.py` (`VOICE_NAME = "Hải Đăng"`, `DEFAULT_SPEED = 1.05`, `TTS_BACKEND = "vieneu"`, `ALIGN_LANGUAGE = "vi"`, `WHISPER_MODEL = "base"`).
- **Environment variables**: `SHORTS_TTS_SCRIPT`, `SHORTS_TTS_PYTHON`.
- **Scripts**: `tools/gen_voice_vieneu.py`, `tools/gen_voice_local.py`, `tools/gen_voice_local_say.py`, `tools/gen_voice.py`, `tools/auto_sfx.py`, `tools/mix_sfx.py`, `tools/mix_music.py`, `tools/sync_report.py`.

## 4. Assets & MCP (`tools/`, `opencode.json`)
- **Wikimedia**: `tools/fetch_wikimedia_assets.py`.
- **MCP Servers** (`opencode.json`):
  - `deepwiki`: `https://mcp.deepwiki.com/mcp`
  - `wikipedia`: `https://wikipedia.caseyjhand.com/mcp`

## 5. Content Tracks
- `shorts/`
- `vox-shorts/`
- `projects/`
