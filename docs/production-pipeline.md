# Production Pipeline

## Episode folder contract
`episodes/<slug>/`
- `brief.md` — audience curiosity, angle, runtime target and creative thesis.
- `research.md` — claims, sources, uncertainties and fact-check notes.
- `script.md` — approved narration, estimated/actual timing and pronunciation notes.
- `storyboard.md` — scene-by-scene plan and on-screen text.
- `production-notes.md` — assets, components, TTS, render and revision notes.
- `qa-report.md` — automated results, visual/audio inspection evidence and final status.

Keep implementation files in existing code locations. Do not re-architect the app merely to match this template.

## Gates
1. Brief: one clear question and one satisfying payoff.
2. Research: every material claim has a source or is marked uncertain.
3. Script: spoken timing fits; no filler; opening is compelling.
4. Storyboard: every sentence has a visual job; text is phone-readable.
5. Production: TTS timing is measured; code builds; assets are licensed/original.
6. Render: output has requested portrait dimensions and frame rate.
7. QA: technical, visual motion, audio and factual review are evidenced.
8. Delivery: final MP4 and QA report exist; temp outputs are safely cleaned.

## Local Studio controller

`python3 pipeline.py` is the CLI for the existing Studio controller; it does not start a parallel orchestration system. Use `doctor`, `tools`, `init`, `run`, `resume`, `status`, `stage`, `retry`, `approve-script`, `qa`, `seo`, `cache`, `report`, and `package`. Add `--json` before a command for machine-readable output. See [`docs/architecture/target-architecture.md`](architecture/target-architecture.md) for stage contracts and tool availability.

New stage state is recorded in `episodes/<slug>/workflow.json`. Cache reuse requires matching stage inputs/dependencies and non-empty validated artifacts. Retry automatically applies only to transient transport/gateway errors; quota, authentication, billing, invalid-output and content-quality errors remain stopped for diagnosis. Final packaging requires QA `PASS`.

### Model lanes and token estimates

Local Qwen (`ollama/qwen3.5:9b-q4_K_M` by default) handles script drafts, visual direction, scene planning and SEO. The selected OpenCode model in **AI Models** handles source-heavy research, script review, Remotion implementation and semantic QA. TTS, rendering, and technical media QA remain local deterministic tools. The local model ID and both context-window limits can be changed in Project Settings.

OpenCode runs in JSON event mode so Studio can record provider-reported input/output tokens and cost per job, aggregate use by model, and estimate remaining context. The dashboard's “remaining pipeline” number uses historical average tokens for a stage/model when available, otherwise a clearly separated baseline. Context limits are user-configured estimates; token totals may be unavailable when an OpenCode provider does not return usage metadata. These figures are not account credit balances.

The older `tools/mindo_*.py` workflow continues to operate on `jobs/` and has separate contracts. Do not use it to run or package Studio `episodes/`.

## Status vocabulary
- `PASS`: evidence satisfies all required checks.
- `FAIL`: a verified defect blocks delivery.
- `NEEDS_REVIEW`: evidence is missing or an important check could not be performed.

Never turn `NEEDS_REVIEW` into `PASS` for presentation purposes.
