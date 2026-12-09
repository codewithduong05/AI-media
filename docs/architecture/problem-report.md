# Problem Report and Resolutions

Audit date: 2026-12-09. Findings are separated into issues addressed in this change and limitations that remain visible.

## Resolved in the current implementation

| Finding | Effect | Resolution |
|---|---|---|
| API consumers could receive an HTML fallback page and expose `Unexpected token '<'` | Dashboard and CLI showed parser noise instead of the actual server/port problem | Studio API client and CLI now request JSON, validate content type and return a clear HTML/invalid-response diagnostic; Express returns JSON for unknown `/api` routes and errors. |
| Stage command exit code could be mistaken for successful production | Missing or malformed files let later stages continue | Each stage now validates its required artifacts and data contract before it is recorded complete. |
| Job logs were frequently persisted one line at a time; process cancellation could leave descendants | Slow updates and orphan process groups during cancellation/timeout | Logs flush in batches; jobs keep PID; POSIX child processes run in a process group and are terminated as a tree. |
| Episode copies could reuse an old composition ID or stale completion flags | New episodes pointed at another composition or skipped necessary work | Duplicate creation assigns a fresh composition ID and pending stage defaults. |
| Editing an approved script could silently leave stale downstream artifacts | Voice, scenes and render could no longer match the script | Script snapshots and version hashes are recorded; edits invalidate affected stages and mark approval for review. A CLI/API approval action is available. |
| Local Kokoro existed but Studio described Edge as its voice path | Network TTS was chosen despite the local preference | `auto` probes local Kokoro first; Edge is a named network-backed fallback, with an explicit engine selector and voice settings. |
| Remotion source did not receive measured TTS asset details and a silent render could be recorded complete | The render could omit narration | Implementation prompts include the content-addressed narration asset and measured alignment; silent renders are muxed with narration after duration validation. Final render records point to the voiced MP4. |
| Studio had no episode-oriented deterministic QA; legacy QA targets `jobs/` | Technical checks did not apply to Local Studio episode renders | `tools/studio_qa.py` writes `qa-report.json`, `qa-report.md`, timeline samples and deterministic results for codec, resolution, FPS, duration, streams, decode, loudness, true peak, silence, black frames and freeze candidates. Semantic/motion/voice checks begin as `NEEDS_REVIEW`. |
| Workflow was not persistent or resumable at stage granularity | Restarting or retrying could redo completed work | `workflow.json` tracks per-stage hashes, output files, validations, attempt counts, dependency records and history. Valid artifacts are reused; transient gateway/network failures use bounded backoff retries. |
| OpenCode protocol errors and provider failures were reported as generic stage failures | Hard to diagnose the actual failed step | Live logs and child-job failures are preserved; quota, billing and authentication errors are excluded from automatic retry; CLI `status`, `report` and `retry` expose state. |
| Project-wide Remotion typecheck had 28 errors in older compositions | Renderer source was not type-clean | Fixed outdated shared component props and easing calls; current `npx tsc --noEmit` passes. |
| A Vietnamese voice utility assumed one user's absolute path | The optional integration was machine-specific and could appear available when missing | Paths now derive from `Path.home()` or explicit `SHORTS_TTS_*` overrides; the local Studio pipeline does not depend on VieNeu. |

## Existing overlap and disconnected routes

- `tools/mindo_qa.py` and new `tools/studio_qa.py` are two QA systems with different data contracts (`jobs/` versus `episodes/`). They should remain separate until legacy job data is migrated and validated.
- `tools/mindo_render.py` and Studio's Remotion integration both render/mux, but their episode/job inputs differ. Studio now calls the existing Remotion script directly and records its own output.
- Edge TTS, Kokoro, VieNeu, and ElevenLabs all provide narration in some path. Local Studio uses Kokoro/Edge; legacy track-specific scripts remain supported and are not silently repointed.
- `.opencode` instructions are copied into `mindomation-opencode-kit/.opencode`; duplicate files may drift.
- Three creative production tracks remain alongside one Local Studio pipeline. The new CLI standardizes Studio episode production without replacing the example-track commands.
- `tools/mindo_deliver.py` is tied to five hard-coded legacy job IDs and removes temporary `scene-frame-groups`. It is not the final packaging path for Studio episodes.

## Remaining constraints and risks

- A complete AI-driven production was not run: this would call the configured external model provider, and the recent project logs show provider quota/authentication failures. No model, image or video API was called during this implementation.
- The local Kokoro interpreter is available in this machine profile, but the base `python3` environment lacks the stack. Other machines must install it or set `SHORTS_KOKORO_PYTHON`; `doctor` reports this.
- Edge TTS has no word-level alignment in the current route. The alignment artifact is marked `NEEDS_REVIEW`; the final QA still needs actual semantic/audio review before package creation.
- The QA reviewer must inspect actual motion, voice intelligibility/pronunciation, claim-source matches, scene-to-narration meaning and caption legibility. Automated measurements alone cannot return final PASS.
- The new deterministic QA detects long black intervals, long static intervals and silence candidates, but short black/silence flags and intentional freezes need a human/semantic decision. Subtitle geometry, missing assets and transcript comparison still require review.
- External MCP availability can change independently of code. `duckduckgo` is currently failed; the other observed connections may require server-specific credentials or plan access.
- Old `studio/data/studio.json` job history is user data. It was not reset during this work; use the CLI/API's current status to distinguish old failed jobs from new runs.

