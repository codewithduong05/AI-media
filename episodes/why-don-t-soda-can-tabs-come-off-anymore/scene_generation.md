# Scene Generation Report: why-don-t-soda-can-tabs-come-off-anymore

**Stage:** `scene_generation`
**Episode:** Why Don't Soda Can Tabs Come Off Anymore?
**Topic:** Did you know soda can tabs used to come completely off?
**Output files:** `episodes/why-don-t-soda-can-tabs-come-off-anymore/scene_generation.md` · `episodes/why-don-t-soda-can-tabs-come-off-anymore/beats.json`
**Date:** 2026-12-09
**Format:** 1080×1920, 9:16, 30 FPS · 40 s (1200 frames)

## Summary

This stage converts the approved `storyboard.md` into a production-ready **scene plan** and a **structured machine contract**. Eleven scenes cover all ten spoken lines from `script.md`. Every narration beat is mapped to a visible action, composition, camera move, layer stack, transition, concise on-screen text and named original asset. No static slide is used: the tab acts, tears, hinges, lifts, folds, dips and reacts; the camera follows the mechanism.

`beats.json` carries the canonical `vo[]` + `beats[]` contract used by `tools/gen_voice.py` and `tools/auto_sfx.py`, plus scene-plan fields so the Remotion stage can build directly from one file. All timings are **estimates** derived from the storyboard and must be replaced by real TTS alignment in `tts_generation`.

## What was inspected (before editing)

- `AGENTS.md`, `docs/channel-bible.md`, `brand.md` §2/§3/§4/§5, `docs/production-pipeline.md`, `docs/local-studio-architecture.md`.
- Episode artifacts: `episode.json`, `research.md`, `script.md`, `script_review.md`, `storyboard.md`.
- The `2d-visual-direction` skill and the prior stage report `episodes/do-mirrors-really-reverse-left-and-right/scene_generation.md` (format reference only; no content borrowed).
- Existing contracts: `episodes/earth-rings/beats.json`, `episodes/two-moons/beats.json`, `ai-shorts/blue-man/beats.json`; `tools/gen_voice.py` (reads `vo[]` and `format.durationSec`), `tools/auto_sfx.py` (reads `beats[]` with `id`/`start`/`visual`), `IDEAS.md` artifact contract.
- Stage wiring: `studio/server/pipeline.ts` (scene_generation prompt) and `studio/server/episodes.ts` (existence of `beats.json` marks the stage complete in the studio).
- Current Remotion stack: `remotion/package.json` scripts (`gen`, `studio`, `render`, `still`), `remotion/src/registry.gen.tsx`, `remotion/src/shots/` layout. Verified reusable primitives are present: `LayeredStage`, `Eyes`, `InfoCard`, `RingPulse` in `lib/everyday.tsx`; `Captions`, `Kicker`, `BigTitle`, `ProgressBar`, `prog`, `ShortsBackdrop`, `StatChip`, `SAFE` in `lib/shorts.tsx`. Fonts load from `@remotion/google-fonts` via `remotion/src/fonts.ts`.

No competitor sample was supplied for this episode; competitor-specific analysis is **not applicable**. No competitor artwork, character, script wording, signature metaphor or shot sequence was used.

## Locked visual system

- **Medium / grade:** dark character-led 2D animation. Background `#0d1117 → #161b22`, slow-drift with 8–20 s particle fleck loops. No solid color blocks.
- **Palette (exact, from `brand.md` §2):** indigo `#6366F1` = active/score glow; violet `#9b7cc4` = secondary gradient; teal `#4db8a8` + green `#4ecdc4` = solved/stay-on state; yellow `#f5d76e` = attention, pivot, trade-off; pink `#e8879f` = old/removable-tab problem state; text `#c9d1d9`, dim `#8b949e`, panel `#161b22`, border `#30363d`.
- **State color rule:** removable tab and its consequences = pink (scenes 1–4); stay-on solution = teal (scenes 5–9, 11); unresolved trade-off = yellow (scenes 10–11). The shift is narrative, not decorative.
- **Typography:** Space Grotesk 500/600/700 for kickers and short labels; Inter 400/500 for captions. On-screen text **max 3 words**, editable React text layers only — no raster text, no em-dashes, no pseudo-text. Safe margins: ≥5 % from edges, `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }`; captions in the y1500–1660 block; nothing critical in the bottom 340 px or right 160 px.
- **Characters:** one dot-eyed can and one dot-eyed tab, consistent silhouette, eye gap 60–120 px at 1080 w. Acting uses anticipation, squash/stretch ≤1.1×, follow-through, rotation around the rivet and a final surprised look. No spins, elastic, hard snaps or random motion.
- **Depth / camera:** BG drifting gradient + flecks; MG can, beach, cross-sections, balance scale; FG arrows, circles, badges, labels. Restrained parallax (FG ~1 px/frame faster than BG). Camera moves ≤2 px/frame, motivated by the focal point. Hard cuts only on genuine idea changes.
- **Transitions:** 7-frame fade + rise, ease-out `Easing.bezier(0.33, 1, 0.68, 1)`; 3–4 frame stagger between labels. Motivated wipes/cross-sections at the era change and the x-ray reveals.
- **Metaphors (each explains the mechanism):** rivet + arc arrow = hinge pivot → *stays attached*; glowing score line = pre-cut weak point → *opens without detaching*; x-ray transparency = hidden tab-in-drink; clean-vs-litter match cut = *litter solved*; balance scale = *one problem traded for another*.
- **Frame 0 is the thumbnail:** vintage can, proud loose tab and `1960s` kicker composed from the first frame; no fade-from-black.

## Scene and asset plan

Frames use `F(s) = Math.round(s × 30)`. In-points: **0, 84, 150, 270, 450, 555, 705, 825, 960, 1035, 1110**; out-point 1200. Times are estimates pending TTS retiming.

| # | Scene / time (frames) | Composition & camera | Object / character action | Layers (BG / MG / FG) | Transition | On-screen text | Asset IDs | Claim |
|---|---|---|---|---|---|---|---|---|
| 1 | Hook · 0.0–2.8 s (0–84) | 3/4 close-up, can fills lower ⅔; slow push-in ≤2 px/frame | Vintage dot-eyed tab strains upward; rivet stretches a fraction; no reveal | gradient + flecks / vintage can / tab, yellow rivet glow, kicker | fade/rise 7f from composed frame 0 | `1960s` | vintage-can, detachable-tab, rivet-glow, kicker-1960s | C1 |
| 2 | Ripped off · 2.8–5.0 s (84–150) | Medium close-up, bin at bottom; follow arc with slight tilt | Tab tears free, stretches then snaps, arcs into bin; eyes look back; empty rivet circled | gradient / can + bin / flying tab, pink trail, expanding circle | follow-through cut; hold on hole | `RIPPED OFF` | vintage-can, detachable-tab, trash-bin, pink-circle | C1 |
| 3 | Beaches · 5.0–9.0 s (150–270) | Wide shoreline, low horizon; slow pan, FG parallax | Bare foot halts beside sharp tab; bird-like silhouette pokes a tab and tilts head | sand gradient + flecks / sand, footprints, foot, animal / yellow `!`, highlight | hard cut, new environment | `ON BEACHES` | beach, tab-silhouettes, bare-foot, animal-silhouette, attention-mark | C2 |
| 4 | Ingestion · 9.0–15.0 s (270–450) | Tight foot-side cut dissolving to x-ray can; push, hold on sinking piece | Broken piece separates, follows dotted path into drink; medical badge pulses once; rim tab worried | gradient / transparent can + liquid + bubbles / path, badge, sinking piece | cut + x-ray dissolve; ripple → era wipe | `IN DRINKS` | xray-can, broken-piece, dotted-path, medical-badge | C3 |
| 5 | 1975 redesign · 15.0–18.5 s (450–555) | Whole-can medium view; gentle pull-back | Era wipe swaps cans; blueprint lines assemble new tab; teal tab locks with click, pink ghost fades | indigo→teal gradient / modern can / blueprint, check, `1975` | motivated era wipe + fade/rise | `1975` · `STAYS ON` | modern-can, stay-on-tab, blueprint-lines, check-badge, kicker-1975 | C5 |
| 6 | Tiny hinge · 18.5–23.5 s (555–705) | Macro on rivet, then fractional pull to keep arc readable | Tab rotates around pivot; ghost old tab tries to lift, held by short tether | gradient / rivet + tab / arc arrow, pivot circle, ghost tab | fade/rise; hold on rotation | `TINY HINGE` | rivet-pivot, arc-arrow, ghost-tab, kicker-tiny-hinge | C5, C8 |
| 7 | Scored lid · 23.5–27.5 s (705–825) | Tight push on score line as panel rises | Nose presses down, far end lifts panel; indigo glow builds ~15f before the cut parts | gradient / tab + lid / score glow, lift lines, label | fade/rise; glow ramps | `SCORED LID` | score-glow, lift-panel, kicker-scored-lid | C5 |
| 8 | Folds under · 27.5–32.0 s (825–960) | Pull back from score close-up to whole top | Panel folds down/under; tab stays pinned; teal lock circle closes, check lands, tab nods | gradient / top + panel + tab / lock circle, check, label | fold resolves into lock reveal; dissolve | `FOLDS UNDER` · `STILL ON` | lift-panel, lock-badge, stay-on-tab, kicker-still-on | C5 |
| 9 | Litter gone · 32.0–34.5 s (960–1035) | Match-cut to scene 3 framing; slow push on clean sand | Tabs gone, footprints lead to bin, old `!` spot is empty sand | same beach gradient / clean sand + bin / teal check, light lift | match cut on fold shape; hold | `LITTER GONE` | beach-clean, check-badge, kicker-litter-gone | C7 |
| 10 | Trade-off · 34.5–37.0 s (1035–1110) | Hold on scale, very slow push ≤1 px/frame | Litter pan rises with teal check; other pan dips with yellow `?` | gradient / balance scale / check, `?`, label | hard cut from beach; tip → reveal | `TRADE-OFF` | balance-scale, check-badge, question-mark, kicker-trade-off | C7 |
| 11 | Twist · 37.0–40.0 s (1110–1200) | Extreme close-up on opening; strongest push-in, then hold | In x-ray, outer tab panel dips into liquid, ripple spreads; dot eyes look surprised | gradient / transparent can + liquid / dipping panel, ripples, label | cross-section reveal; hold ending, no CTA | `CAN DIP` | xray-can, dipping-tab, ripple-rings, surprised-eyes, kicker-can-dip | C7 |

Scene 3 shows the first clause of `L3`; scene 4 carries its remainder plus `L4`. Scene 7 shows the first clause of `L7`; scene 8 carries its remainder. `beats[].voLines` records this mapping explicitly. `L8` is scene 9, `L9` scene 10, `L10` scene 11.

## Asset plan — originality and licensing

**All visuals are original vectors drawn in TSX/SVG with the repository's existing primitives.** No stock photography, no downloaded artwork, no competitor assets, no AI-generated raster text. The only external resources are the three brand fonts, loaded through `@remotion/google-fonts` (Space Grotesk, Inter, JetBrains Mono — SIL Open Font License). No paid generation API is required by this stage.

| Asset ID | Description / required states | Build method | Scenes |
|---|---|---|---|
| `vintage-can` | 1960s can body + period label, angled; dot-eyed variant | SVG paths in TSX, `Eyes` from `lib/everyday` | 1–2 |
| `detachable-tab` | Ring tab, dot eyes; states: proud, straining, stretched/snapped, flying with look-back | SVG group, transform-driven | 1–2 |
| `rivet-glow`, `pink-circle`, `trash-bin` | Yellow attention glow; expanding pink callout; small bin with lid | `RingPulse` + simple SVG | 2 |
| `beach`, `beach-clean`, `tab-silhouettes` | Dark sand gradient; clean variant matched to the same framing; scattered tab silhouettes | layered SVG gradients + repeated paths | 3, 9 |
| `bare-foot`, `animal-silhouette`, `attention-mark` | Simple foot shape, bird-like silhouette, clean yellow `!` (non-graphic) | SVG paths, React text for `!` | 3 |
| `xray-can`, `broken-piece`, `dotted-path`, `medical-badge`, `dipping-tab`, `ripple-rings`, `surprised-eyes` | Transparent can + liquid + bubbles; broken piece; dotted fall path; medical cross; dipping panel; ripple rings; alternate eye state | SVG with opacity/transform animation, `Eyes` variant | 4, 11 |
| `modern-can`, `stay-on-tab`, `blueprint-lines`, `check-badge`, `lock-badge`, `kicker-1975` | Modern can; teal stay-on tab; construction lines; green check; teal lock circle; editable year kicker | SVG + `InfoCard`/`Kicker` | 5, 8 |
| `rivet-pivot`, `arc-arrow`, `ghost-tab`, `kicker-tiny-hinge` | Macro pivot ring; yellow arc motion path; pink ghost of old tab; label | SVG path + `RingPulse`, React text | 6 |
| `score-glow`, `lift-panel`, `kicker-scored-lid` | Indigo score-line glow path; panel lift/fold states; label | SVG path with animated stroke, transforms | 7–8 |
| `balance-scale`, `question-mark`, `kicker-trade-off` | Two-pan scale with raised/lowered states; yellow `?`; label | SVG + React text | 10 |
| `spark-flecks` | 8–20 s looping particle flecks for the global BG | `ShortsBackdrop` / shared layer, reused across scenes | all |
| Text layers | `1960s`, `RIPPED OFF`, `ON BEACHES`, `IN DRINKS`, `1975`, `STAYS ON`, `TINY HINGE`, `SCORED LID`, `FOLDS UNDER`, `STILL ON`, `LITTER GONE`, `TRADE-OFF`, `CAN DIP` | `Kicker` / `BigTitle` / React text — editable, max 3 words | all |

Character proportion rule: eye gap 60–120 px at 1080 w, consistent across both can and tab in every state; `surprised-eyes` is a variant of the same rig, not a new character.

## Structured `beats.json` contract

- `format`: `{ width: 1080, height: 1920, fps: 30, aspect: "9:16", durationSec: 40 }` — `tools/gen_voice.py` reads `format.durationSec`.
- `vo[]`: 10 entries matching the ten clean lines under `## Voiceover (Final)` in `script.md`. Each carries `id`, `scene`, `text`, `tts`, `start`, `end`, `timing: "estimated"` and word-level `{ w, start, end }`. 106 words total, consistent with the script's count. Word times were distributed deterministically inside each line's estimated window (lead-in ~0.06 s, no overlaps); they are placeholders, **not measured speech**.
- `beats[]`: 11 scene entries with `id`, `start`, `end`, `frames`, `visual`, `composition`, `camera`, `action`, `layers`, `transition`, `text`, `assetRefs`, `claims`, `voLines`. `tools/auto_sfx.py` reads `id`/`start`/`visual`; the scene fields drive Remotion.
- `claimLedger`: C1, C2, C3, C5, C7 — the spoken-claim IDs from `script.md` — plus C8 used only as the hinge-mechanism simplification in scene 6, exactly as marked in `storyboard.md` and present in `research.md`. Per-scene `claims` never introduces a new fact.
- `voiceStatus: "pending-tts"`, `voiceEngine`: to be verified in the next stage; the stage must not label a network-backed service as offline.
- Retiming rule: `tts_generation` overwrites `vo[].start/end/words` with real alignment and recalculates every `beats[].frames` boundary; nothing else in the contract should need rebuilding.

## Implementation notes — compatible with the current repository

- **Composition ID:** use `compositionId` from `episode.json` verbatim — `why-don-t-soda-can-tabs-come-off-anymore`. The `storyboard.md` suggested display id `MinddoSodaTab`; the pipeline contract in `studio/server/pipeline.ts` requires the exact `episode.json` value. Treat `episode.json` as canonical and reconcile the storyboard label in the implementation stage rather than renaming the composition.
- **Shot directory (new, to be created in `remotion_implementation`):** `remotion/src/shots/minddo-soda-can-tab/` containing `ShortSodaTab.tsx` and `vo.gen.ts`. Follows the existing `minddo-soda-bottle-base/Short36SodaBase.tsx` pattern: one persistent canvas, scenes as `<Sequence>`/beat overlays.
- **Config:** `export const compositionConfig = { id: 'why-don-t-soda-can-tabs-come-off-anymore', durationInSeconds: 40, fps: 30, width: 1080, height: 1920 }`. Retime duration and boundaries after real TTS.
- **Frame timing:** `const F = (s: number) => Math.round(s * 30)`; in-points from the scene table above. Use the existing `prog(f, in, out)` opacity helper with 7-frame fades and 3–4 frame label stagger.
- **Reuse, do not fork the architecture:** `LayeredStage`, `Eyes`, `InfoCard`, `RingPulse` from `../../lib/everyday`; `Captions`, `Kicker`, `BigTitle`, `ProgressBar`, `prog`, `ShortsBackdrop`, `StatChip`, `SAFE` from `../../lib/shorts`; fonts `FONT_DISPLAY`, `FONT_BODY`, `FONT_MONO` from `../../fonts`. Add genuinely new primitives (e.g. balance scale) generically to an existing lib file, never as a one-off framework.
- **Hard Remotion rules:** frame-based animation only — no `useState`/`useEffect`/`setTimeout`; strictly monotonic `interpolate` ranges; `Easing.bezier(...)`, not wrapper syntax; watch the `chroma-js` and `@remotion/paths` import gotchas.
- **Safe area / text:** captions in y1500–1660, ≤3 words per label, nothing critical inside `SAFE`; all labels are React text, never baked into SVG rasters.
- **Registry / render:** after adding the shot run `cd remotion && npm run gen` to regenerate `registry.gen.tsx` and `shots.manifest.json`; preview with `npm run studio`, stills with `npm run still`, final render with `npm run render` (scripts verified in `remotion/package.json`).
- **Audio handoff:** this stage is visual-only. Captions and beat overlays must both read from the single `vo.gen.ts`/`beats.json` timing source. SFX follow brand §7 (library-first, under voice), cued to the visual beats: tear/landing (2), soft cut (3), x-ray dissolve (4), lock click (5, 8), fold reveal (8), clean check (9), scale tip (10), final push + ripple (11).

## Originality check

- No competitor scene design, artwork, character, composition or wording was copied; no competitor sample was provided for this episode.
- At least three distinguishing choices are locked: explanatory lens (rivet-as-hinge pivot and balance-scale trade-off), example sequence (litter → ingestion → 1975 fix → hinge → fold-under → clean beach → hygiene twist), and visual metaphor/composition (dot-eyed can + tab actors, circled empty rivet, score-line glow, match-cut beach, x-ray dip).
- The broad topic is a known piece of packaging history; all expression here is MindoMation-original and consistent with the dark character-led baseline.

## Blockers / limitations

- **TTS timing is not measured.** All timestamps, word times and frame boundaries are estimates; `tts_generation` must retime them from real audio. The studio infers stage completion from the existence of `beats.json`, which does not imply the timing is final.
- **Remotion implementation is deferred** to its own stage; no shot code was created or modified here.
- No rendered video, audio or ASR verification exists yet, so no audio/visual QA claims are made.
- No third-party or competitor assets are required; nothing is pending license review.

## Files updated

- `episodes/why-don-t-soda-can-tabs-come-off-anymore/scene_generation.md` — this scene and asset plan.
- `episodes/why-don-t-soda-can-tabs-come-off-anymore/beats.json` — structured VO + scene contract (JSON validated; 10 lines / 106 words / 11 scenes).
- No source code, project configuration, `episode.json`, or existing render was changed by this stage.
