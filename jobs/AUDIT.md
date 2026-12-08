# MindoMation — Phase 0 Technical Audit (2026-11-30)

## Verdict
The repo is a **mature, working** faceless-shorts factory. It already contains 100%-TSX
Remotion compositions for **all five requested topics** (`short-32` … `short-36`), with
word-aligned caption files, a registry, frame-QA tooling, a bulk renderer, and a reusable
SFX/music library. The correct strategy is **adapt, not rebuild**. Nothing existing is
deleted or overwritten; new work is additive under `jobs/` + a small new orchestration layer.

## What actually exists (verified)
- **Runtime:** Node v22.18.0, npm 11.5.1, Python 3.12.11, FFmpeg/FFprobe 9.0.2 (libx264,
  OpenSSL, audiotoolbox). Not a git repo. No `.env` file present (only `.env.example`).
- **Remotion:** `remotion/package.json` pins `remotion@^4.0.486` +
  `@remotion/{bundler,cli,renderer,google-fonts,paths,shapes}@^4.0.486`, React 18.3.1,
  `chroma-js`, `lucide-react`. `node_modules` installed. `package-lock.json` exists.
  `remotion.config.ts` sets public dir `../media` (Bundler API is also passed it explicitly
  in `render-all.mjs` / `frames.mjs` — correct). Scripts: `gen`, `studio`, `render`, `still`.
- **Compositions:** 37 registered shots under `remotion/src/shots/`. All 5 target topics
  already exist: `Short32CarMirror`, `Short33PlugHoles`, `Short34ToothpasteSquare`,
  `Short35CableBead`, `Short36SodaBase` — each `1080x1920 @30fps`, 44s, all in
  `shots.manifest.json` and `registry.gen.tsx`.
- **Captions/timing:** each of the 5 has `vo.gen.ts` with REAL per-word timings from a
  faster-whisper alignment of a prior local edge-tts voice track. This is the existing
  audio→animation contract; do not fabricate new timestamps.
- **Verified render:** `npm run gen` + `node scripts/frames.mjs Short33PlugHoles 0 --scale=0.5`
  succeeded → `remotion/out/qa/Short33PlugHoles-f0000.png`. The frame is a polished,
  professional 2D explainer (clean vector plug/outlet, hook title, safe margins). Rendering
  works; no rebuild needed.
- **Tools:** `tools/` has `gen_voice.py` (ElevenLabs, needs key), `gen_voice_local.py`
  (edge-tts free/network + whisper align — default voice `en-US-ChristopherNeural`),
  `gen_voice_vieneu.py`, `auto_sfx.py`, `mix_sfx.py`, `mix_music.py`, `gen_sfx.py`,
  `sync_report.py`, Wikimedia fetcher, capture/cutout, etc.
- **Skills present:** `make-short`, `make-ai-short`, `make-vox`, `vidtsx-2d-generator`,
  `suggest-sfx`, `source-wikimedia-images`.
- **Media library:** `media/library/{sfx,music}/` with catalogs; reusable SFX/Music already
  generated (no paid generation needed for these topics).

## TTS reality (important, per Phase 4)
- `en-US-AndrewMultilingualNeural` is an **edge-tts Microsoft Neural voice → network-dependent**,
  NOT offline local inference. Despite the name it is not installed locally.
- Verified a live edge-tts synthesis succeeded (network available). Available locally:
  `edge_tts`, `faster_whisper` (base/small/tiny cached in HF), `torch`, `torchaudio`, `numpy`.
- **Kokoro-82M: NOT installed** in either Python env. **Piper: installed** in `tts-env` but
  **no English voice model weights present** (only unrelated Vietnamese .onnx files in
  `~/Desktop/2026/yt/models/`). Kokoro (`hexgrad/Kokoro-82M`, Apache-2.0 code / Apache-2.0
  weights) is the preferred offline model; Piper (`rhasspy/piper`, MIT) is the fallback.
- `gen_voice.py` (ElevenLabs) cannot be used: no `.env` / API key — and the task forbids paid
  APIs anyway. The existing free local path is edge-tts + faster-whisper alignment.
- **Decision:** implement a local-TTS abstraction with Kokoro as the target offline engine,
  benchmark against the existing edge-tts path with the exact 5 scripts, and use whichever
  produces acceptable American English. If Kokoro/voice weights cannot be obtained, keep
  edge-tts as the documented fallback and record the substitution honestly — never claim
  offline inference that did not happen.

## Tool availability (this project, not assumed from another)
Available via Code Mode catalog: `context7`, `exa` (`web_search_exa`, `web_fetch_exa`),
`ddg-search` (`search`, `fetch_content`), `firecrawl`, `tinyfish`. Playwright is NOT exposed as
an MCP tool here (but `tools/capture_web.py` exists). No youtube/rss-vietnam/news-images MCP.
Previously broken `fetch` / `free-search` / `openverse` are not used.

## Actual technical gaps (smallest safe set)
1. **No job/orchestration layer.** Composition code and `vo.gen.ts` exist but there is no
   `jobs/<topic>/` pipeline with `research.json`, `script.json`, `timeline.json`,
   `manifest.json` state tracking, or QA reports. → add a thin orchestrator + per-job dirs.
2. **No local offline TTS.** → add `tools/gen_voice_mindo.py` (Kokoro-first, edge-tts
   fallback), benchmark, generate `narration.wav` per job, and a shared voice metadata file.
3. **No research artifacts / fact verification** for the 5 topics. → research via working
   tools (Exa/DDG/Firecrawl), write `research.json` with ≥2 sources per claim, fix any
   inaccurate script wording only if found.
4. **No automated QA gates.** → add `tools/qa_gate.py` (FFprobe technical checks, FFmpeg
   black/silence/clip/freeze detection, frame extraction + contact sheet, ASR transcript
   comparison) writing `technical-qa.json`, `frame-manifest.json`, `qa-report.{json,md}`.
5. **No final delivery folder / production report.** → add `output/final/` + `production-report.md`.
6. **Naming mismatch:** the 5 existing shot IDs (`Short32…`) don't match the requested
   descriptive final filenames. → copy/rename at final delivery only (no source overwrite).

## What is NOT a problem (do not "fix")
- Remotion version, registry scripts, framing, fonts, brand system, SFX library, skill files.
- Existing `vo.gen.ts` word timings — real, reusable.
- The 5 TSX compositions — render successfully, use reusable kit (`lib/shorts.tsx`,
  `lib/everyday.tsx`), consistent house style.

## Scientific-accuracy watch list (verify during Phase 2)
- Car mirrors: convex geometry, wider FOV, smaller image → appears farther; FMVSS 111.
- Plug holes: old detent + modern mold-fixture purpose — verify "not for current".
- Toothpaste square: packaging **registration mark**, NOT the false "color = ingredients" myth.
- Cable bead: ferrite/EMI suppression, not a battery/magic.
- Soda base: petaloid base, arch load distribution — avoid universal claims.

## Smallest safe change set (implementation order)
1. Add `tools/mindo_pipeline.py` orchestrator + `jobs/<topic>/` skeleton (additive only).
2. Research all 5 topics → `jobs/<topic>/01-research/research.json`.
3. Local-TTS bench + `narration.wav` + metadata for the 5 scripts.
4. Derive `timeline.json` from real narration/word timings (reuse `vo.gen.ts`).
5. Render existing compositions (no TSX rewrite) → final MP4s with descriptive names.
6. Run QA gates; fix only confirmed defects; deliver `production-report.md`.
