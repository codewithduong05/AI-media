# Tool Inventory

Audit date: 2026-12-09. Python purposes below are taken from each file's own module description or command behavior. `pipeline.py tools` is the runtime registry for tools used by the new controller; older utilities stay documented as legacy or optional.

## Python entry points

| File | Current purpose | Main input/output | Route |
|---|---|---|---|
| `pipeline.py` | CLI front end to Studio; doctor, status, run/resume, retry, cache, report, QA, SEO, approval and packaging | Episode slug/API JSON; returns job state/report/package | Active controller CLI |
| `tools/auto_sfx.py` | Choose library-first sound effects from episode title/beats | `beats.json` → `sfx-plan.json` | Optional legacy utility |
| `tools/bakeoff_clip.py` | Compare one prompt/reference across fal video models | prompt/reference → labeled model grid | External paid API |
| `tools/capture_web.py` | Capture browser choreography for lecture/video beats | Playwright choreography → screenshots/manifest | Optional asset tool |
| `tools/cutout.py` | Convert white-background image to transparent collage layer | raster image → PNG cutout | Local image processing; Pillow/rembg may be required |
| `tools/fetch_wikimedia_assets.py` | Download validated, attributed Wikimedia images | search records → asset files/provenance | Network API |
| `tools/gen_chords.py` | Synthesize exact chord one-shots | chord specification → audio | Local audio generation |
| `tools/gen_clip.py` | Generate short video clips through fal queue API | prompt/model → video file | External API; `FAL_KEY` |
| `tools/gen_image.py` | Generate in-video images through Gemini | prompt/reference → image | External API; `GEMINI_API_KEY` |
| `tools/gen_music.py` | Grow shared music library through ElevenLabs Music | palette specification → audio/catalog entry | External paid API |
| `tools/gen_sfx.py` | Grow shared SFX library through ElevenLabs | sound recipe → audio/catalog entry | External paid API |
| `tools/gen_voice.py` | ElevenLabs line TTS with word timing | `beats.json` → voice assets/alignment | External paid API |
| `tools/gen_voice_local.py` | Legacy Edge TTS and faster-whisper voice path | narration/beat data → audio/alignment | Network TTS plus local ASR |
| `tools/gen_voice_mindo.py` | Kokoro-82M local English TTS and faster-whisper alignment | VO lines → WAV, measured alignment, TS module and metadata | Preferred local TTS when its verified environment exists |
| `tools/gen_voice_vieneu.py` | Vietnamese VieNeu line TTS with faster-whisper alignment | Vietnamese `beats.json` → voice WAV/timings | Optional local integration; requires external `a.py` |
| `tools/mindo_deliver.py` | Legacy `jobs/` delivery manifest/copy and temporary QA cleanup | fixed jobs and prior QA reports → legacy package | Legacy only; performs cleanup and does not serve Studio episodes |
| `tools/mindo_qa.py` | Legacy technical/frame/audio/temporal QA over `jobs/` | legacy render → multi-gate report/contact sheets | Legacy QA |
| `tools/mindo_render.py` | Legacy Remotion render plus narration mux | legacy job and composition → MP4 | Legacy render |
| `tools/mindo_scripts.py` | Extract research-approved script artifacts from old VO contracts | legacy VO modules → `script.json` | Legacy script stage |
| `tools/mindo_shots.py` | Create job-specific shots by adapting existing TSX sources | job and source composition → copied shot files | Legacy scene setup |
| `tools/mindo_timeline.py` | Derive timeline from measured VO timing | VO/beat/SFX files → `timeline.json` | Legacy timeline stage |
| `tools/mindo_tts_job.py` | Bridge a legacy job script into Kokoro TTS | job `script.json` → narration/alignment | Legacy TTS driver |
| `tools/mix_music.py` | Audition/mix library music under narration | video/music/voice → mixed video | Local FFmpeg processing |
| `tools/mix_sfx.py` | Audition/mix planned SFX from shared library | SFX plan/library/video → mixed preview | Local FFmpeg processing |
| `tools/studio_qa.py` | Deterministic technical QA for Local Studio render | video → JSON/Markdown report and frame evidence | Active Studio QA utility |
| `tools/sync_report.py` | Compare VO, visual beats, SFX and rendered timing | beat/SFX/VO files → sync report | Diagnostic utility |
| `tools/test_mindo_qa_width.py` | Regression test for legacy QA width-shadowing bug | test fixture → assertion | Legacy test |
| `tools/tests/test_pipeline_cli.py` | Unit tests for slug and API response validation | Python unittest → assertions | New CLI tests |
| `tools/tests/test_studio_qa.py` | Unit tests for FFprobe values and QA decision/report classification | Python unittest → assertions | New QA tests |
| `tools/venus_constants.py` | Reusable constants for Venus episode | imports constants into TSX | Remotion support module |
| `tools/voice_config.py` | Shared preset and env config for optional VieNeu voice | environment → voice/Python paths | Legacy/optional config |

## Node and package commands

The repository's relevant Node scripts are:

| File/command | Purpose and outputs |
|---|---|
| `remotion/scripts/gen-registry.mjs` (`npm run gen`) | Discovers Remotion compositions, updates `src/shots.manifest.json` and `src/registry.gen.tsx` |
| `remotion/scripts/render-all.mjs` (`npm run render`, `npm run still`) | Bundles existing compositions and renders versioned MP4/MOV or stills under `remotion/out/` |
| `remotion/scripts/frames.mjs` | Extracts frames for manual or visual QA |
| `studio` `npm run dev` | Starts the TypeScript API in watch mode and Vite dev UI |
| `studio` `npm start` | Starts Local Studio API, serving the built UI |
| `studio` `npm run build` | Builds Vite UI and runs Studio TypeScript typecheck |
| `studio` `npm test` | Runs node:test suites through local `tsx` |

Studio owns orchestration. The root Python CLI communicates with it over `127.0.0.1`; it does not shell out arbitrary commands. Remotion receives arguments as an array and produces a unique output name.

## Remotion compositions and shared modules

The manifest currently registers 45 compositions (all are 1080×1920 at 30 FPS; individual durations are in `remotion/src/shots.manifest.json`):

```text
Ai1Door, earth-rings, MinddoCarMirrors, MinddoCableBead, MinddoPlugHoles,
MinddoSodaBase, why-don-t-soda-can-tabs-come-off-anymore, MinddoToothpasteSquare,
Short1Chess, Short10Fees, Short11Map, Short12Orbit, Short13Bodycount, Short14Billions,
Short15Sunlight, Short16Billion, Short17Venus, Short18LightSpeed, Short19EarPop,
Short2Math, Short20Brain, Short21Watch, Short22Birthday, Short23Babies,
Short24Submarine, Short25Sunrise, Short26BrainScript, Short27BlackBox, Short28GolfBall,
Short29Keyboard, Short3Algo, Short30Pencil, Short31WatchPocket, Short32CarMirror,
Short33PlugHoles, Short34ToothpasteSquare, Short35CableBead, Short36SodaBase,
Short4Reflog, Short5Monty, Short6Sheet, Short7Kids, Short8Phish, Short9Chords, Vox1Coffee
```

`remotion/src/lib/` contains the reusable React/Remotion modules: `algo`, `brain`, `browser`, `chart`, `chess`, `collage`, `ear-pop`, `everyday`, `kit`, `lightspeed`, `map`, `math`, `orbit`, `photo`, `piano`, `prob`, `sheet`, `shorts`, `story`, `sunlight`, `tally`, `terminal`, `timescale-vi`, `timescale`, `venus`, and `watch`. `Root.tsx` and the generated registry bind compositions to the renderer.

## AI, APIs, TTS, ASR and media processing

| Integration | Role | Local/remote and constraints |
|---|---|---|
| OpenCode + configured model | Research synthesis, writing/review, storyboarding, code, semantic QA, SEO | CLI local; selected model provider can be remote. No provider balance is inferred. |
| Kokoro-82M | English narration | Local inference after model weights are present; first weight download may require network. |
| faster-whisper | Word alignment and legacy transcript checks | Local ASR; actual model/runtime is checked by the TTS doctor. |
| Edge TTS | Fallback narration and preview | Network-backed, not offline; alignment is explicitly `NEEDS_REVIEW` until ASR review. |
| VieNeu | Vietnamese narration | Optional local integration driven by a separate user-installed script. |
| ElevenLabs | Legacy voice, music and SFX generation | External API; may incur cost/quota. |
| Gemini | Legacy image generation | External API; requires configured key and SDK. |
| fal.ai | Legacy video generation and comparison | External API; model pricing varies. |
| Wikimedia | Public image search/download and attribution | Network service; source and license information recorded by fetch utility. |
| FFmpeg/FFprobe | Encode/decode, duration/stream inspection, loudness, silence, black/freeze checks, sampling and mux | Local deterministic media tools. |
| Remotion | 2D animation and rendering | Local renderer; no image/video generation model required. |
| Pillow/rembg/Playwright | Cutout/browser capture utilities | Optional local tools; dependencies vary by utility. |

### OpenCode MCP connections

Last checked with `opencode mcp list`: `context7`, `ddg-search`, `exa`, `free-search`, `tinyfish`, `youtube` connected; `duckduckgo` failed package resolution. `pipeline.py tools` and `pipeline.py doctor` inspect current status. The MCP listing does not expose per-tool schemas, so exact capabilities/argument schemas must be read from a server when needed.

## Agents and production instructions

- `.opencode/agents/`: `mindomation`, `qa-reviewer`, `researcher`, `script-editor`, `visual-director`.
- `.opencode/skills/`: 2D visual direction, channel positioning, competitor format analysis, evidence-based QA, local TTS, Remotion production, short-form research/scriptwriting, and YouTube SEO.
- `.claude/skills/`: `make-ai-short`, `make-short`, `make-vox`, `source-wikimedia-images`, `suggest-sfx`, `vidtsx-2d-generator` (with style preset reference).
- `mindomation-opencode-kit/.opencode/` duplicates core agents, commands and skills for kit distribution. That copy can drift from root `.opencode/` and remains a separate maintenance surface.

