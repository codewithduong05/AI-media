# Remotion Implementation Report: why-don-t-soda-can-tabs-come-off-anymore

**Stage:** `remotion_implementation`
**Date:** 2026-12-09
**Episode:** Why Don't Soda Can Tabs Come Off Anymore?
**Composition ID (exact):** `why-don-t-soda-can-tabs-come-off-anymore`

## Summary

The episode is implemented as a single persistent 1080×1920, 30 FPS Remotion composition with eleven modular, frame-driven scene components. All artwork is original SVG drawn in TSX; all on-screen copy is editable React text. Captions and every beat boundary are driven by word timings measured from the narration MP3, not the storyboard's 40 s estimates. No render was produced at this stage, per the pipeline instruction; `video_rendering` is the next stage.

## Inputs inspected

`AGENTS.md`, `docs/channel-bible.md`, `remotion/package.json`, `remotion/scripts/gen-registry.mjs`, `remotion/scripts/render-all.mjs`, `remotion/src/Root.tsx`, `remotion/src/registry.gen.tsx`, `remotion/src/lib/shorts.tsx`, `remotion/src/lib/everyday.tsx`, `remotion/src/fonts.ts`, the `minddo-soda-bottle-base` shot pattern, `remotion-production` and `vidtsx-2d-generator` skills, and the episode's `episode.json`, `storyboard.md`, `scene_generation.md`, `script.md` and `beats.json`.

## Measured timing (source of truth)

- `ffprobe` on `why-don-t-soda-can-tabs-come-off-anymore-narration.mp3`: **36.504 s** → `round(36.504 × 30) = 1095 frames`.
- Word alignment: local `faster-whisper` (`base`, CPU, `word_timestamps=True`) via the `tts-env` interpreter, using the proven `align_words` logic from `tools/gen_voice_mindo.py`; narration text taken from `script.md` → `## Voiceover (Final)`. Output saved as `narration-alignment.json`.
- The 10 measured line windows (s): L1 0.00–4.30, L2 4.88–6.94, L3 7.54–11.36, L4 12.10–16.04, L5 16.68–20.04, L6 20.48–23.78, L7 24.24–28.06, L8 28.06–29.56, L9 30.00–32.10, L10 32.72–36.10. Tail hold 0.404 s. No line overflows its scene.
- `beats.json` remains the scene-generation contract with estimated timings; `beats.gen.ts` is the retimed implementation contract. It preserves all eleven scene IDs and labels, and splits L7 at the measured clause boundary (`lid,` ends 25.30 s → `tucks` starts 25.76 s).
- Storyboard reconciliation: the timed map put scene 4's x-ray at 9.0 s, mid-L3, while the detailed scene descriptions give scene 3 the full beach/foot/animal beat and scene 4 the ingestion beat. Implementation follows the detailed scenes: scene 3 = L3 (beaches/foot/animal), scene 4 = L4 (ingestion). This is a visual-mapping correction only; no facts, wording or claims changed.

| # | Scene | Seconds | Frames | VO |
|---|---|---|---|---|
| 1 | Hook: removable tab strains | 0.00–4.88 | 0–146 | L1 |
| 2 | Tab rips off into bin | 4.88–7.54 | 146–226 | L2 |
| 3 | Beach litter, foot, animal | 7.54–12.10 | 226–363 | L3 |
| 4 | X-ray: piece drops into drink | 12.10–16.68 | 363–500 | L4 |
| 5 | 1975 stay-on redesign | 16.68–20.48 | 500–614 | L5 |
| 6 | Rivet as tiny hinge | 20.48–24.24 | 614–727 | L6 |
| 7 | Glowing scored lid lifts | 24.24–25.76 | 727–773 | L7a |
| 8 | Panel folds under, stays on | 25.76–28.06 | 773–842 | L7b |
| 9 | Clean beach match cut | 28.06–30.00 | 842–900 | L8 |
| 10 | Balance scale trade-off | 30.00–32.72 | 900–982 | L9 |
| 11 | X-ray twist: tab can dip in | 32.72–36.504 | 982–1095 | L10 |

## Files created

Implementation lives in the existing Remotion architecture, per `AGENTS.md` ("keep implementation in existing project locations"):

- `remotion/src/shots/minddo-soda-can-tab/ShortSodaTab.tsx` — composition, reusable can/tab rigs, eleven scenes, frame-only animation.
- `remotion/src/shots/minddo-soda-can-tab/vo.gen.ts` — 10 measured VO lines with word times, consumed by `Captions`.
- `remotion/src/shots/minddo-soda-can-tab/beats.gen.ts` — measured scene windows, palette, frame constants.

Episode artifacts:

- `episodes/why-don-t-soda-can-tabs-come-off-anymore/narration-alignment.json` — measured line/word timing provenance.
- `episodes/why-don-t-soda-can-tabs-come-off-anymore/remotion_implementation.md` — this report.

## Files updated (generated)

- `remotion/src/registry.gen.tsx` and `remotion/src/shots.manifest.json` regenerated with `npm run gen`. Manifest entry: id `why-don-t-soda-can-tabs-come-off-anymore`, 36.504 s, 30 fps, 1080×1920, opaque. No existing shot was edited or removed.

## Technical design notes

- `compositionConfig` uses a **literal** `durationInSeconds: 36.504` because `scripts/gen-registry.mjs` parses numeric literals; constants would silently become the 5 s default.
- One `useCurrentFrame()` at the composition root; every scene receives its local frame. No `useState`, `useEffect`, `setTimeout`, CSS transitions or non-deterministic randomness. Particle tables are seeded at module level.
- All easing is `Easing.bezier(0.33, 1, 0.68, 1)` via the existing `EASE` export; all windows use the clamped `prog()` helper, so no `interpolate` range can be non-monotonic.
- Hard cuts occur only at idea changes; a 6–7 frame rise handles scene entrances. Frame 0 is fully composed (vintage can, proud tab, `1960s` kicker) for thumbnail use. The final frame holds on the x-ray dip with no CTA.
- Camera moves are slow pushes/pulls/pans around the canvas center (≤ ≈1.4 px/frame), with background/midground/foreground parallax on the beach beats.
- Color state follows the storyboard: pink = removable-tab problem, teal/green = stay-on solution, yellow = attention and trade-off, indigo = score glow.
- Labels are ≤3 words, high contrast, in editable React text. A single Kicker layer carries each scene label; no duplicate badges. Captions sit at y=1380 with a dark plate, entirely above the kit's `SAFE.bottom` line (y=1420). This deliberately overrides the storyboard's suggested y1500–1660 block, which conflicted with the binding kit safe-zone rule.
- Audio is intentionally **not** embedded in the composition; the existing pipeline muxes the narration MP4 in `video_rendering` (`studio/server/integrations.ts` / `tools/mindo_render.py` pattern). The composition duration matches the measured audio exactly.

## Checks performed

| Check | Result | Evidence |
|---|---|---|
| Composition ID exact | PASS | `compositionConfig.id === 'why-don-t-soda-can-tabs-come-off-anymore'`; manifest + registry show the same id |
| Registry generation | PASS | `cd remotion && npm run gen` exited 0; one new manifest entry with 36.504 s / 30 fps / 1080×1920 |
| Isolated TypeScript check | PASS | `npx tsc --noEmit ... ShortSodaTab.tsx vo.gen.ts beats.gen.ts` exited 0 with no errors |
| Project-wide TypeScript check | NEEDS_REVIEW (pre-existing) | Full `npx tsc --noEmit` reports 28 errors, all in pre-existing shots (earth-rings, short-22/23/24/25/27/29/30); none in the new files |
| Narration duration vs composition | PASS | ffprobe 36.504 s; config 36.504 s; 1095 frames at 30 fps |
| Word timings vs scene windows | PASS | L1–L6 and L8–L10 sit wholly inside their scenes; L7 is split at its measured clause boundary (`lid,` 25.30 s → `tucks` 25.76 s) so its halves sit inside scenes 7 and 8; word times are monotonic with no overflow |
| Render / playback QA | NOT PERFORMED (by instruction) | The pipeline's `video_rendering` stage performs rendering; no MP4 or still was produced here |

## Independent audit and fixes

A read-only independent audit of the source flagged one FAIL and two NEEDS_REVIEW items. All were fixed on disk before handoff:

1. **FAIL — hook-to-rip dropout:** scene 1 faded out over frames 139–146 while scene 2 faded in over 146–153, leaving both scenes at zero opacity at frame 146. Fixed with a uniform handoff rule: every scene fades in over its last 6 pre-roll frames (`prog(lf, -6, 0)`, full opacity at its in-point), holds until its out-frame, then cuts to zero. Scene 1 holds composed through frame 146; the incoming scene is therefore already full at the boundary, so there is no empty frame. The same rule also prevents earlier scenes from lingering behind later transparent/x-ray scenes.
2. **NEEDS_REVIEW — captions in the unsafe bottom band:** moved from y=1490 to y=1380 (size 42), so the plated block stays above the `SAFE.bottom = 500` line (y=1420).
3. **NEEDS_REVIEW — duplicate labels:** removed the extra `BadgeText` overlays for `RIPPED OFF`, `IN DRINKS` and `CAN DIP`; the single Kicker layer now owns each label. The `1960s` thumbnail kicker remains as the only scene-1 label.

The audit separately PASSed: exact composition ID and manifest parsing, 1095-frame duration, word-for-word agreement between `vo.gen.ts` and the measured alignment, monotonic timing with no overflow, no forbidden APIs or non-monotonic easing, correct SVG/HTML separation, no static slides and no external/competitor assets.

## Limitations / handoff

- No rendered frame was inspected at this stage, so visual readability, object acting and true motion smoothness remain for `video_rendering` / `quality_assurance` to verify. No claim of visual QA is made.
- Word timings come from local automatic speech recognition, not a human-corrected transcript. They are internally consistent and monotonic, but individual word boundaries may differ by a few hundred milliseconds.
- `beats.json` still contains the scene-generation stage's estimated timings; this implementation deliberately uses the retimed `beats.gen.ts`. If a later stage re-generates `beats.json` with authoritative TTS alignment, regenerate `vo.gen.ts` and `beats.gen.ts` from it.
- No competitor sample was supplied; no competitor asset, script, design or shot sequence was used.
