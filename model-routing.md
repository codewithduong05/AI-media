# model-routing.md — verified free-model strategy

Checked with OpenCode's actual model catalog (`opencode models`) on **2026-11-27**.
Free availability is a snapshot, not a guarantee: re-check before any new production run.
If a listed model is gone, select another verified `-free` model from the catalog and record
the change here. **Never silently switch to a paid model.**

## Verified available (this account)

| Role | Model | Status |
|---|---|---|
| Primary writer / consolidator | `opencode/deepseek-v4.1-flash-free` | present in catalog |
| Story critic | `opencode/mimo-v2.6-flash-free` | present in catalog |
| Visual critic | `opencode/nemotron-3.5-super-vl-free` | present in catalog |
| Current session model | `opencode/hy4-flash-free` | present in catalog |
| Additional verified free | `opencode/beam-free`, `opencode/flint-40b-free`, `opencode/iceman-free`, `opencode/seaglass-alpha-free`, `opencode/tidepool-alpha-free` | present in catalog |

## Routing rules for this studio

1. **Primary agent** (this session): consolidate research, source ledger, style bible, rig
   code, scene data, render and QA. Does not delegate the final visual language.
2. **Researcher** (1 subagent): source discovery and conflict checks. Output goes into
   `source-ledger.json`; no prose facts without a source id.
3. **Storywriter** (1 subagent): `script.md` + `dialogue.json` from the ledger and
   `style-bible.md`. Every invented character line is tagged `dramatized`.
4. **Art Director / Animation Engineer** (1 subagent): rig parts, IK, action presets and
   scene data under `remotion/src/lib/cartoon/`. Style bible is the source of truth.
5. **Visual QA Reviewer** (1 subagent, VL model when available): read rendered frames and
   compare against the anti-pattern checklist in `style-bible.md` §10.

Only 3–4 subagents, sequential where possible. Do not fan out duplicate calls to conserve
free quotas. The primary agent reviews every deliverable before accepting it.

## Hard exclusions

- No paid models for drafting, criticism or vision review without explicit user approval.
- No paid TTS, image or video APIs anywhere in this studio: voice is local VieNeu
  (`tools/gen_voice_vieneu.py`), foley is deterministic local synthesis
  (`animated-studio/tools/gen_local_foley.py`), pixels are SVG + Remotion.
- `opencode/deepseek-v4.1-flash` (without `-free`) is a different model and is not used.
