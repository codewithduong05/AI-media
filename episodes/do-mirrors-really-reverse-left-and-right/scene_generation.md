# Scene Generation Report: do-mirrors-really-reverse-left-and-right

**Stage:** scene_generation  
**Episode:** Do Mirrors Really Reverse Left and Right? The Physics of Mirror Images Explained  
**Output file:** `episodes/do-mirrors-really-reverse-left-and-right/storyboard.md`  
**Date:** 2026-12-08

## Summary
The scene_generation stage produces a production-ready vertical 9:16 storyboard with timestamps, composition, camera, object/character action, layers, transitions, on-screen text and asset needs. All 15 narration beats from `script.md` are mapped to visible actions.

## What was done
- Read `AGENTS.md`, `docs/channel-bible.md`, `brand.md`, and existing episode artifacts (`episode.json`, `research.md`, `script.md`, `script_review.md`).
- Loaded the `2d-visual-direction` skill and inspected the current Remotion stack:
  - `remotion/src/registry.gen.tsx`, `remotion/src/Root.tsx`, `remotion/scripts/gen-registry.mjs`.
  - Reusable kits: `remotion/src/lib/shorts.tsx`, `remotion/src/lib/everyday.tsx`, `remotion/src/lib/photo.tsx`, `remotion/src/fonts.ts`, `remotion/src/brand.ts`.
  - Existing minddo-series compositions (`minddo-car-mirrors`, `minddo-soda-bottle-base`, `minddo-toothpaste-square`, `minddo-charging-cable-bead`, `minddo-electrical-plug-holes`) to confirm the one-persistent-canvas + beat-overlay pattern.
- Created/updated `episodes/do-mirrors-really-reverse-left-and-right/storyboard.md` with:
  - Visual system (palette, typography, characters, depth layers, camera, transitions).
  - Beat map table with time, VO, visual action, camera, layers, transition, and on-screen text for each of the 15 beats.
  - Technical notes (runtime estimate, text caps, loop, claim references).
  - Asset needs (mirror character, R card, person character, brain character, axis diagram, light rays, checkmarks, floor grid, callout arrows, particle flecks).
  - Implementation notes compatible with the current Remotion repository (composition ID, directory, files, reusable kits, frame timing, VO source, beat overlays, loop rule, safe areas, registry regeneration, render command).

## Key storyboard decisions
- **Hook (beat 1):** mirror character with "LEFT/RIGHT?" label crossed out by a red X, matching the script's direct claim.
- **Mechanism (beats 2, 6-8):** axis diagram with z-axis flipping, light rays from the nose, and L/R arm labels — all visualized as original 2D metaphors.
- **Letter test (beats 4-5):** "R" card shown facing the viewer, then facing the mirror; the split view explicitly shows the card's own front-back flip, not a 180 deg rotation (C5).
- **Floor payoff (beats 9-11):** person lies down feet-to-mirror; reflection's feet point up, head down; amber normal-axis arrow reinforces "the mirror flipped whatever was pointing at it" (C4).
- **Brain reveal (beats 12-14):** brain character guesses the person is turned around, swaps L/R labels, and is blamed for the perceived left-right reversal (C2/C3).
- **Loop (beat 15):** composition returns to beat 1 for a seamless replay.

## Originality check
- No competitor scene designs, artwork, characters, or compositions were copied.
- The floor-test demo is a known physics concept (Purdue 7A-03) but is presented in an original visual treatment consistent with MindoMation's dark character-led style.
- At least three distinguishing choices are made: explanatory angle (depth flip as the core mechanism), example (R card + lying-down test), and visual metaphor (dot-eyed mirror/brain characters, axis diagram, light rays).

## Blockers
- None for the storyboard itself.
- TTS timing is not yet measured; estimated beat times in the storyboard are placeholders and will be updated in the `tts_generation` stage.
- Remotion implementation is deferred to the `remotion_implementation` stage.

## Files updated
- `episodes/do-mirrors-really-reverse-left-and-right/storyboard.md` — production-ready scene generation storyboard.
- `episodes/do-mirrors-really-reverse-left-and-right/episode.json` — `scene_generation` remains "running" until the next stage transition.
