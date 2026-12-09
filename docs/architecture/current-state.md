# Current State — MindoMation Video Project

Audit date: 2026-12-09. This report describes files and commands inspected in this checkout. It does not infer the availability of external account credits or claim that an end-to-end AI production was run.

## Repository shape

The repository currently contains three original production tracks from the upstream project plus a newer Local Studio and a separate five-job batch workflow:

- `shorts/`: code-first Remotion shorts.
- `ai-shorts/`: generative-video examples and character assets.
- `vox-shorts/`: collage-style video project.
- `episodes/<slug>/`: Local Studio's project and episode data, including four current episodes.
- `jobs/<slug>/`: earlier batch production data for five example jobs.
- `studio/`: React/Vite UI and Express/TypeScript production controller.
- `remotion/`: the shared renderer, 45 registered compositions, 23 shared visual modules, fonts and build scripts.
- `tools/`: 28 Python utility modules (including the Studio QA utility) plus two Python test modules under `tools/tests/`.
- `media/library/`, `media/projects/`, and `image/`: reusable, project-specific and source image assets.

The root project has no `package.json`. Node dependencies and commands are scoped to `studio/` and `remotion/`.

## Existing execution paths

### Local Studio

Studio binds to `127.0.0.1:3099` by default (`STUDIO_PORT` can override the port). The React app calls the Express API. Episodes are filesystem-backed; jobs, settings and render history are persisted in `studio/data/studio.json`. The renderer discovers files through `remotion/src/shots.manifest.json`, then uses `remotion/scripts/render-all.mjs`.

The pipeline now runs through one controller in `studio/server/pipeline.ts`. A Python CLI at the repository root calls that controller over the local HTTP API. `episodes/<slug>/workflow.json` stores stage history and content fingerprints. It does not create a second workflow engine.

### Legacy/batch production

`tools/mindo_*.py` runs a distinct workflow over fixed job directories in `jobs/`. It uses Kokoro TTS, Remotion, FFmpeg, older QA reports, manifest generation and cleanup. It is useful source material and reusable tooling, but its file formats, job IDs and final-delivery rules are not the same as Local Studio's `episodes/` contract. Do not use the legacy delivery script to run the Local Studio workflow.

### Existing multi-track production

The Claude Code skills and repository-level OpenCode agents implement the established TSX, generative-video and collage tracks. Their scripts remain in place; the new CLI does not rewrite or replace those working examples.

## Runtime and dependencies checked

- Node.js `v22.18.0`, Python `3.15.2`, OpenCode `v2.4.5`.
- FFmpeg, FFprobe, Edge TTS, OpenCode and Remotion are discoverable in this environment.
- The default Python environment does not provide the full local Kokoro stack. A user-level `tts-env` Python was inspected and provides `kokoro`, `faster_whisper`, `numpy`, and `soundfile`; Studio probes it dynamically and can be pointed elsewhere with `SHORTS_KOKORO_PYTHON`.
- `edge-tts` is network-backed. It is not described as offline.
- VieNeu is an optional Vietnamese voice script that depends on a separate local `a.py`; that tool is not assumed to exist. Configure `SHORTS_TTS_SCRIPT` and `SHORTS_TTS_PYTHON` to use it.
- Model access and provider balance are not verified by a local executable check. Earlier Studio jobs show provider quota/authentication failures and an OpenCode agent protocol error; this audit made no model/API calls.

## Models, APIs and MCPs

OpenCode executes research, script writing/review, visual planning, Remotion code generation, semantic QA and SEO. Its selected provider/model is persisted in Studio settings. `jobs.ts` can pass credentials for OpenRouter, Google, OpenAI and 302.ai from the local Studio credential store. The older Python tools separately support ElevenLabs, Gemini, fal.ai and Wikimedia. These legacy external integrations can incur provider-specific charges or quota use.

`opencode mcp list` was run on the audit date. `context7`, `ddg-search`, `exa`, `free-search`, `tinyfish` and `youtube` reported connected. `duckduckgo` failed because the configured package name `mcp-server-duckduckgo` could not be resolved. The listing does not expose each server's tool schemas; `pipeline.py tools` records the runtime state but does not invent those schemas.

## Episode and render data

Current Local Studio episode data is under:

```text
episodes/<slug>/
  episode.json, research.md, script.md, storyboard.md, beats.json
  brief.md, approval.json, script-version-history.json, workflow.json (created/used as stages run)
  tts/<content-hash>/..., qa-report.json, qa-report.md, seo.md
```

Existing episodes do not all have the newer brief, approval and workflow files yet; new episodes receive the brief/approval/version contract at initialization, and workflow state is created as stages run. Generated narration is content-addressed under `media/projects/<slug>/`; Remotion renders are versioned under `remotion/out/`. Final package creation copies a QA-PASS render and reproducible episode/source/assets into a versioned directory under `output/final/<slug>/`.

