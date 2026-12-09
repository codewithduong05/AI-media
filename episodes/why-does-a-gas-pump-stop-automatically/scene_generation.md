# Scene Generation Report: why-does-a-gas-pump-stop-automatically

**Stage:** `scene_generation`
**Episode:** Why Does a Gas Pump Stop Automatically?
**Topic:** How does a gas pump know your tank is full without looking inside?
**Output files:** `episodes/why-does-a-gas-pump-stop-automatically/scene_generation.md` · `episodes/why-does-a-gas-pump-stop-automatically/beats.json`
**Date:** 2026-12-09
**Format:** 1080×1920, 9:16, 30 FPS · ~42 s (1260 frames)

## Summary

This stage converts the approved `storyboard.md` into a production-ready scene plan and a structured machine contract. Six scenes cover all five spoken lines from `script.md`. Every narration beat maps to a visible action, composition, camera move, layer stack, transition, concise on-screen text, and named original asset. No static slide: the nozzle character blinks in surprise on the click, myth icons get crossed out, the sensing hole glows amber, the venturi cross-section reveals the air-bleed path, the tank fills and submerges the hole, and the valve slams shut with a mechanical click.

`beats.json` carries the canonical `vo[]` + `beats[]` contract used by `tools/gen_voice_mindo.py` and `tools/auto_sfx.py`, plus scene-plan fields so the Remotion stage can build directly from one file. All timings are estimates pending TTS alignment.

## Locked visual system

- **Medium / grade:** dark character-led 2D animation. Background `#0d1117 → #0E1128`, subtle particle flecks (10–15 s loops).
- **Palette:** indigo `#6366F1` for vacuum/pressure arrows; amber `#f5d76e` for the sensing-hole reveal and fuel stream; green `#4ecdc4` for valve-open state; red-pink `#e8879f` for myth negation; white/teal `#8fc7d6` for air particles; text `#c9d1d9`, dim `#8b949e`.
- **Typography:** Space Grotesk 600/700 for on-screen labels (max 2 words per label); Inter 500 for captions. Safe margins ≥80 px; captions y≈1660.
- **Characters:**
  - **Gas-nozzle character:** rounded nozzle body with two large white dot eyes and a small trigger-lever silhouette; eye gap 60–120 px at 1080 w. The nozzle is the persistent object tracked from hook through payoff.
  - **Fuel droplet character:** small amber teardrop with two tiny dot eyes; represents moving fuel and the "lack of air" moment.
  - **Air-particle motif:** system of small white/teal circles that stream into the sensing hole when exposed, then stop when submerged.
- **Depth / camera:** BG gradient + flecks; MG nozzle body, tank cross-section, mechanism cards; FG arrows, labels, X marks, SFX hit flashes. Camera ≤2 px/frame.
- **Transitions:** 7-frame fade/rise ease-out between beats; 3–4 frame stagger between labels. No spins, no elastic, no hard snaps. The final beat loops back to the hook composition for a seamless replay.
- **Metaphors:** red X over sensor/camera = myth debunked; amber pulse ring = identify the sensing hole; venturi cross-section with vacuum arrow = mechanism; air-particle stream = air-bleed path; tank fill submerging the hole = trigger condition; valve-slam + CLICK stamp = payoff.

## Scene and asset plan

Frames use `F(s)=Math.round(s×30)`. In-points: 0, 120, 255, 420, 840, 1140; out-point ~1260 (42 s). Times are estimates pending TTS retiming.

| # | Scene / time (est.) | Composition & camera | Object / character action | Layers (BG/MG/FG) | Transition | On-screen text | Asset IDs | Claim |
|---|---|---|---|---|---|---|---|---|
| 1 | Hook · 0.0–4.0 s | Center nozzle character mid-dispense, dot eyes wide; 1 px/frame push-in on the click | Trigger lever squeezes; fuel flow lines stop abruptly; nozzle eyes blink in surprise; "CLICK" flash ring pulses at the nozzle mouth | gradient+flecks / nozzle+trigger / CLICK flash ring+fuel lines | fade/rise 7f from frame 0 | CLICK | nozzle-char, trigger-silhouette, click-flash, fuel-lines | C1 |
| 2 | Myth negation · 4.0–8.5 s | Nozzle turns slightly toward camera; two myth icons pop up beside it; slight push-in on the X marks | Camera and sensor-chip icons appear one after another; each gets a crisp red X; nozzle shrugs with subtle eye-downcast | gradient / nozzle+myth icons / red X+labels | fade/rise 7f | NO SENSOR / NO CAMERA | nozzle-char, camera-icon, sensor-icon, red-x | C1,C4 |
| 3 | Sensing hole reveal · 8.5–14.0 s | Slow push-in ≤2 px/frame into the spout tip; amber pulse ring appears around the tiny hole | A highlight ring materialises around the sensing port on the spout side wall; the dot pulses amber; a thin channel line traces back into the nozzle body | gradient / spout cross-section / amber pulse ring+channel line | fade/rise 7f; parallax 1 px/frame | TINY HOLE | spout-tip, sensing-hole, amber-ring, channel-line | C1,C2 |
| 4 | Venturi mechanism · 14.0–28.0 s | Nozzle body opens in a clean cross-section; gentle pan following the fuel stream and then the air path | 4a (14–21 s): Amber fuel stream accelerates through the narrow venturi throat; indigo vacuum arrow appears behind it. 4b (21–28 s): White/teal air particles stream into the sensing hole, travel through the channel, and exit into the fuel stream; a small valve card shows green dot (open) | gradient / venturi cross-section+channel / air particles+vacuum arrow+valve card | fade/rise 7f; parallax 1 px/frame | VENTURI → AIR FLOW → VALVE OPEN | venturi-cross, fuel-stream, vacuum-arrow, air-particles, valve-card | C2,C3,C10 |
| 5 | Shutoff sequence · 28.0–38.0 s | Side view of the car's tank filling; slow pull-out from the tank to the full mechanism view | Amber fuel level rises and submerges the sensing hole; air-particle stream cuts off; a pressure-spike pulse travels down the channel; the spring-loaded valve slams shut with a sharp mechanical CLACK flash; the nozzle character's eyes close contentedly | gradient / tank cross-section+fuel rise / pressure pulse+valve-slam flash+CLICK stamp | fade/rise 7f | FULL → AIR STOPS → VALVE SHUTS → CLICK | tank-cross, fuel-level, air-particles, pressure-pulse, valve-card, click-stamp | C3,C4 |
| 6 | Payoff / loop · 38.0–42.0 s | Static hold on summary card over the cross-section; then cut to beat-1 composition for seamless replay | A small card "Same trick for 75+ years" fades in over the mechanism; holds for a beat; dissolves into the beat-1 frame | gradient / summary card / none | fade/rise 7f; loop to beat 1 | SAME TRICK | summary-card | C5 |

## Asset plan — originality and licensing

All visuals are original vectors drawn in TSX/SVG with existing primitives. External resources: brand fonts via `@remotion/google-fonts` (SIL OFL). No paid generation API. No competitor assets.

| Asset ID | Description / states | Build method | Scenes |
|---|---|---|---|
| nozzle-char | rounded nozzle body with two large white dot eyes + small trigger lever; blink variant on click; contented closed eyes on payoff | SVG + Eyes | 1,2,5,6 |
| trigger-silhouette | simple hand/lever silhouette squeezing the nozzle trigger | SVG path | 1 |
| click-flash | expanding ring pulse at the nozzle mouth; small "CLICK" text stamp | RingPulse + Stamp | 1,5 |
| fuel-lines | amber stream lines flowing out of the nozzle; stop abruptly on click | SVG paths animated | 1 |
| camera-icon | tiny camera glyph representing the "no camera" myth | SVG | 2 |
| sensor-icon | tiny chip/sensor glyph representing the "no sensor" myth | SVG | 2 |
| red-x | animated crisp red X over myth icons | SVG path | 2 |
| spout-tip | close-up of the nozzle spout end with the sensing port on the side wall | SVG | 3 |
| sensing-hole | tiny amber dot on the spout side wall, ~17 mm from tip | SVG + RingPulse | 3,4,5 |
| amber-ring | amber pulse ring highlighting the sensing hole | RingPulse | 3,4,5 |
| channel-line | thin line tracing from the sensing hole back into the nozzle body interior | SVG path | 3,4 |
| venturi-cross | nozzle body cutaway showing the narrow venturi throat | SVG | 4,5 |
| fuel-stream | amber stream accelerating through the venturi pinch | SVG paths animated | 4,5 |
| vacuum-arrow | indigo arrow indicating the pressure drop behind the throat | SVG | 4,5 |
| air-particles | white/teal circles streaming into the sensing hole and through the channel; stop on submersion | SVG circles animated | 4,5 |
| valve-card | small info card with green dot (open) and red X (shut); spring icon animates on closure | InfoCard + SVG | 4,5 |
| tank-cross | simplified rounded-rectangle car fuel tank with filler neck opening | SVG | 5 |
| fuel-level | amber fuel level rising inside the tank; submerges the sensing hole | SVG animated | 5 |
| pressure-pulse | indigo pulse travelling down the channel on submersion | SVG animated | 5 |
| click-stamp | "CLICK" text stamp + sharp flash on valve closure | Stamp | 5 |
| summary-card | small card "Same trick for 75+ years" | InfoCard | 6 |
| particle-flecks | 10–15 s looping BG flecks | LayeredStage / ShortsBackdrop | all |

## Structured beats.json contract

- `format`: 1080×1920, 30 fps, 9:16, durationSec 42.
- `vo[]`: 5 entries matching script's 5 clean lines. Each carries id, scene, text, tts, start, end, timing estimated, word-level {w,start,end}. 108 words total. Word times distributed deterministically; placeholders not measured speech.
- `beats[]`: 6 scene entries with id, start, end, frames, visual, composition, camera, action, layers, transition, text, assetRefs, claims, voLines.
- `claimLedger`: C1–C5 from research.md (C1 sensing port; C2 Venturi vacuum; C3 diaphragm/ball latch; C4 mechanical shutoff; C5 Duerr 3-ball since 1949/1952).
- `voiceStatus`: pending-tts.
- Retiming rule: tts_generation overwrites vo timings and recalculates beat frames.

## Implementation notes — compatible with repository

- **Composition ID:** use `compositionId` from `episode.json` verbatim — `why-does-a-gas-pump-stop-automatically`.
- **Shot directory (new):** `remotion/src/shots/why-does-a-gas-pump-stop-automatically/` with `MinddoGasPumpStop.tsx` and `vo.gen.ts`.
- **Config:** `{ id: 'why-does-a-gas-pump-stop-automatically', durationInSeconds: 42, fps: 30, width: 1080, height: 1920 }`.
- **Frame timing:** `const F = (s) => Math.round(s*30)`; in-points: 0, 120, 255, 420, 840, 1140. Use `prog(f,in,out)` with 7-frame fades and 3–4 frame label stagger.
- **Beat 4 is the longest (14 s).** If TTS exceeds 45 s total, trim beat 4a (venturi explanation) first; if under 35 s, extend the visual tail from 4 s to 6–8 s.
- **Sensing-hole amber pulse** must be visible from at least 2 frames before beat 4a so the viewer has already seen the dot.
- **The "venturi" label** appears only in beat 4a, paired with the narrow-pinch animation; do not introduce the term earlier.
- **Tank cross-section** in beat 5 is a simplified rounded rectangle with a small filler-neck opening; avoid detailed car engineering.
- **Loop:** beat 6 ends on the same composition as beat 1; the last frame should match frame 0 for a seamless replay (frame 0 == last frame rule).
- **Reusable kits:** `LayeredStage`, `Eyes`, `InfoCard`, `RingPulse` from `remotion/src/lib/everyday.tsx`; `Captions`, `Kicker`, `BigTitle`, `Stamp`, `ProgressBar`, `prog`, `ShortsBackdrop`, `SAFE` from `remotion/src/lib/shorts.tsx`; `FONT_DISPLAY`, `FONT_BODY`, `FONT_MONO` from `remotion/src/fonts.ts`.
- **VO source:** `vo.gen.ts` will be generated by `tools/gen_voice_mindo.py` from the script's 5 VO lines. The composition reads `VO` for captions and uses the same timings for beat overlays.
- **Beats as overlays:** Each beat is a `<div>` or SVG group with opacity driven by `prog(f, BEAT_IN, BEAT_IN + 12) * (1 - prog(f, NEXT_BEAT_IN - 4, NEXT_BEAT_IN))`, matching the pattern used in `Short32CarMirror.tsx` and `Short36SodaBase.tsx`.
- **Hard Remotion rules:** frame-based only; strictly monotonic interpolate ranges; `Easing.bezier` not wrapper syntax; watch chroma-js and `@remotion/paths` import gotchas.
- **Safe area:** captions y=1660 (above the 500 px YouTube UI zone). Nothing critical within 80 px of the edges.
- **Registry:** after creating the shot, run `cd remotion && npm run gen` to regenerate `registry.gen.tsx` and `shots.manifest.json`.
- **Render:** `cd remotion && npm run still` (or `npm run render`) after TTS + SFX.
- **Audio handoff:** SFX cued: trigger squeeze (1), red X snap (2), amber pulse (3), venturi whoosh + air sips (4), valve-slam click (5), summary card fade (6).

## Originality check

No competitor scene design, artwork, character, composition, or wording copied; no competitor sample was provided for this episode. At least three distinguishing choices: explanatory lens (Venturi/diaphragm mechanism, not electronics); example sequence (myth→sensing hole→venturi→tank fill→shutoff→history footnote); visual metaphor/composition (dot-eyed nozzle character, amber sensing-hole reveal, venturi cross-section, air-particle stream, tank submersion, valve-slam). Topic is a common engineering fact; expression is MindoMation-original, consistent with the dark character-led baseline.

## Blockers / limitations

- TTS timing not measured; all timestamps/word times/frame boundaries are estimates; tts_generation must retime.
- Remotion implementation deferred; no shot code created at this stage.
- No rendered video/audio/ASR verification yet.
- No third-party assets required; nothing pending license review.

## Files updated

- `episodes/why-does-a-gas-pump-stop-automatically/scene_generation.md` — this scene and asset plan.
- `episodes/why-does-a-gas-pump-stop-automatically/beats.json` — structured VO + scene contract.
- No source code, project configuration, episode.json, or existing render changed.
