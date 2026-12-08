# MindoMation Local Studio — Repository & Environment Audit

## 1. Existing Architecture
- **Root repository**: `/Users/duongdev/Desktop/yt/claude-faceless-shorts-creator-main` (no root `package.json`; Remotion lives in `remotion/`).
- **Binding rules**: `AGENTS.md` and `docs/channel-bible.md` (9:16 vertical, 1080x1920, 30 FPS, 35–45s default runtime, natural American English, curiosity-first 2D animation).
- **Episode storage**: `episodes/<slug>/` (e.g., `episodes/earth-rings/`, `episodes/two-moons/`) containing `research.md`, `script.md`, `storyboard.md`, `beats.json`, `sfx-plan.json`, `vo.gen.ts`, `*-narration.wav`, `qa-report.md`.
- **Legacy/batch jobs**: `jobs/` directory used by `tools/mindo_*.py` scripts.
- **Tools**: Python scripts in `tools/` (`gen_voice_mindo.py`, `gen_voice_local.py`, `mindo_render.py`, `mindo_qa.py`, `mindo_deliver.py`, etc.).

## 2. Available AI Models & OpenCode Configuration
- **OpenCode CLI**: `opencode v2.4.5` at `/opt/homebrew/bin/opencode`.
- **Config**: `opencode.jsonc` sets `"default_agent": "mindomation"` and `"instructions": ["docs/channel-bible.md"]`.
- **Configured models** (via `opencode models`): `302ai/*` models including `302ai/gemini-2.5-flash`, `302ai/gemini-2.5-pro`, `302ai/gemini-3-flash-preview`, `302ai/claude-sonnet-4-6`, `302ai/deepseek-v3.2`, etc.
- **Execution**: `opencode run --agent <agent> --model <provider/model> --format json "<prompt>"` or `opencode serve` for v2 API.

## 3. Available Production Agents & Skills
- **Agents** (`.opencode/agents/`):
  - `mindomation` (primary coordinator)
  - `researcher`
  - `script-editor`
  - `visual-director`
  - `qa-reviewer`
- **Skills** (`.opencode/skills/`): `2d-visual-direction`, `channel-positioning`, `competitor-format-analysis`, `evidence-based-qa`, `local-tts`, `remotion-production`, `shortform-research`, `shortform-scriptwriting`, `youtube-seo`.

## 4. Existing Remotion Workflow
- **Location**: `remotion/` (`remotion@^4.0.486`, React 18.3.1, TypeScript 5.9.3, `lucide-react`, `chroma-js`).
- **Scripts**:
  - `npm run gen` (`node scripts/gen-registry.mjs`) — scans `src/shots/` and generates `src/registry.gen.tsx` and `src/shots.manifest.json`.
  - `npm run render` (`node scripts/gen-registry.mjs && node scripts/render-all.mjs`) — renders compositions to `remotion/out/<CompositionId>.mp4`.
  - `npm run studio` — launches Remotion Studio.
- **Helper**: `tools/mindo_render.py` renders via `scripts/render-all.mjs <cid> --scale=1` and muxes narration with `ffmpeg`.

## 5. Existing TTS Workflow
- **Installed binary**: `edge-tts` at `/opt/homebrew/Caskroom/miniforge/base/bin/edge-tts` (network-backed Microsoft Edge neural voices, NOT offline).
- **Local/offline TTS**: `tools/gen_voice_mindo.py` and `tools/gen_voice_local.py` exist; `edge-tts` is verified working in this environment.
- **Audio tools**: `ffmpeg` / `ffprobe` at `/opt/homebrew/bin/ffmpeg`.

## 6. What Can Be Automated Immediately vs. Requires Configuration
- **Immediate**:
  - Episode CRUD in `episodes/<slug>/` with filesystem-as-source-of-truth.
  - OpenCode task execution via `opencode run --agent ... --model ... --format json` with live stdout/stderr streaming.
  - Model discovery via `opencode models`.
  - Free TTS narration generation via `edge-tts` (with voice, rate, pitch) + `ffprobe` duration measurement.
  - Remotion composition listing (`remotion/src/shots.manifest.json`), rendering (`node scripts/render-all.mjs <cid>`), and MP4 previewing.
  - Media library scanning of `episodes/<slug>/` and `remotion/out/`.
- **Requires user/environment configuration**:
  - Offline local TTS models (e.g., Kokoro/Piper) if strict offline-only TTS is desired instead of `edge-tts`.
  - OpenCode API credentials if `302ai/*` rate-limits or requires re-authentication.
