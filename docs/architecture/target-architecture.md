# Target Architecture — Tool-First, Resumable Production

This architecture extends the existing Local Studio and Remotion project. It does not create a separate replacement application.

## Runtime boundary

```text
pipeline.py CLI
    │ local JSON HTTP API
    ▼
Local Studio (React UI + Express/TypeScript controller)
    ├── filesystem episode contracts + workflow.json
    ├── OpenCode for research, writing, review, visual decisions, semantic QA and SEO
    ├── Kokoro/faster-whisper for local voice and alignment; Edge TTS only as explicit fallback
    ├── Remotion for animation and rendering
    ├── FFmpeg/FFprobe for media assembly and deterministic QA
    └── versioned package only after all required QA is PASS
```

Studio is the single workflow controller. Python scripts remain utility adapters; legacy `jobs/` production remains supported but is not mixed into the episode controller.

## Episode data contracts

Each episode is rooted in `episodes/<slug>/` and uses:

| Artifact | Produced by | Validation/consumer |
|---|---|---|
| `brief.md`, `episode.json` | `pipeline.py init` / Studio API | topic, runtime, language and composition identity |
| `research.md` | researcher agent | contains sourced claim ledger; uncertain claims remain explicit |
| `script.md`, `script.json`, `script-validation.json` | script agent + deterministic validator | spoken section, word/runtime estimate, sources/repetition checks |
| `script_review.md`, `approval.json`, `script-version-history.json` | script review and approval controller | PASS verdict, content hash, who/when/policy, archived versions |
| `storyboard.md`, `scene_generation.md`, `beats.json` | visual director | every beat has a structured scene contract |
| `tts/<hash>/` | local TTS or named Edge fallback | `narration.wav`/`.mp3`, measured alignment, metadata, generated VO TSX |
| `media/projects/<slug>/narration-<hash>.*` | local file adapter | immutable content-addressed voice for Remotion public assets |
| registered composition in `remotion/src/shots/` | Remotion agent | exact composition ID in generated manifest |
| `remotion/out/<version>.mp4` | Remotion + FFmpeg fallback mux | versioned output, includes narration, no overwrite of prior renders |
| `qa-report.json`, `qa-report.md`, `qa-evidence/` | deterministic QA + semantic reviewer | technical evidence and honest PASS/FAIL/NEEDS_REVIEW decision |
| `seo.md` | SEO agent + deterministic contract | exactly two sections; tags under 500 characters |
| `output/final/<slug>/<timestamp>/` | package CLI | versioned MP4, episode, source, assets, docs and hash manifest |

## Stage dependencies and recovery

`workflow.json` is an atomic, versioned stage journal. It stores attempts, input hash, dependency hashes, outputs, tool, elapsed time, validations, error and history. Inputs include episode files, relevant settings, project rules and dependency output hashes.

The workflow order is research → script → review/approval → visual direction → scene contract → TTS → Remotion implementation → render → technical and semantic QA → SEO → package. Script approval policy is configurable through `config/pipeline.json`; a review PASS can auto-approve under the current policy, and `pipeline.py approve-script <slug>` records a manual approval/version hash.

On resume, the controller reuses only valid, non-empty outputs whose input fingerprint and dependencies still match. Editing script/research/storyboard/settings invalidates affected downstream stages. Interrupted `running` records become failed checkpoints and can be resumed. Only transient network/gateway failures are retried automatically, up to `execution.retryLimit`, with exponential delay; authentication, quota, billing and content failures are not retried automatically.

## Tool-first policy and registry

`pipeline.py tools` describes core command, purpose, input/output contract, requirements, local/remote classification, cost, timeout, retry policy, determinism and AI use. The registry includes OpenCode, FFmpeg/FFprobe, Remotion, Kokoro, Edge TTS, legacy external generators and observed MCP names. Availability is checked from `PATH`, local module imports and `opencode mcp list`. MCP input/output details remain server-owned and are not fabricated.

Deterministic work stays in Python, filesystem utilities, FFmpeg, FFprobe and Remotion. AI is restricted to contextual/creative tasks. The controller does not switch to paid image/video providers when a local tool is missing. Provider selection remains explicit in Studio settings/OpenCode configuration.

## Quality and package gate

`tools/studio_qa.py` checks file integrity, codecs, streams, dimensions, frame rate, runtime, full decode, loudness, true peak, silence, black intervals, freeze candidates and sampled frames. Its report is technical evidence only. OpenCode QA may add semantic/motion/voice evidence but must not claim checks it did not inspect. `NEEDS_REVIEW` is not a package-pass state. Package creation verifies QA PASS and creates a new timestamped destination; it does not replace an existing package or final render.

## CLI operations

```bash
python3 pipeline.py doctor
python3 pipeline.py tools
python3 pipeline.py init <slug> --title "..." --topic "..."
python3 pipeline.py run <slug>
python3 pipeline.py resume <slug>
python3 pipeline.py status <slug>
python3 pipeline.py stage <slug> <stage-id>
python3 pipeline.py retry <slug> <stage-id>
python3 pipeline.py approve-script <slug>
python3 pipeline.py qa <slug>
python3 pipeline.py seo <slug>
python3 pipeline.py cache <slug>
python3 pipeline.py report <slug>
python3 pipeline.py package <slug>
```

Add `--json` before the command for machine-readable output. `--no-wait` is supported for stage/retry/QA/SEO commands. Exit codes distinguish bad input, unavailable/failed operations and doctor readiness.

## Work not claimed as complete

The current code does not yet implement provider cost/token accounting, general-purpose structured-output validation for every AI response, asset-license verification in every scene, transcript comparison on Edge TTS, or a full automated repair engine. These are explicit follow-on needs rather than claimed capabilities. A full sample episode still needs external model-provider access and final media inspection before delivery can be verified end to end.

