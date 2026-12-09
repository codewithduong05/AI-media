# Scene Generation Storyboard — Why Does a Gas Pump Stop Automatically?

> Vertical 9:16 MindoMation storyboard: 1080x1920 @ 30 FPS.
> Target runtime: 35–45 s (estimated ~38–42 s, to be confirmed by TTS).
> Stack: Remotion 4.x + React 18 + existing `remotion/src/lib` kits.

## Visual System
- **Medium:** Dark character-led 2D animation (brand.md default).
- **Palette:** Deep indigo background `#0d1117`, soft cyan/teal key light, amber accent for the sensing-hole reveal, red-pink for "myth" negation, indigo for pressure/vacuum arrows, green for safe-path arrows, red X for the sensor/camera myth.
- **Typography:** Space Grotesk 600/700 for on-screen labels (max 2 words per label); Inter 500 for captions (one line, bottom third, safe margin 80 px).
- **Characters:**
  - **Gas-nozzle character:** rounded, slightly anthropomorphic nozzle body with two large white dot eyes and a small smile; eye gap 60–120 px at 1080w. The nozzle is the persistent object that the viewer tracks from hook through payoff.
  - **Fuel droplet character:** small teardrop-shaped amber droplet with two tiny dot eyes; represents the moving fuel and the "lack of air" moment.
  - **Air-particle motif:** not a character but a system of small white/teal circles that stream into the sensing hole when exposed, then stop when submerged.
- **Depth layers:**
  - Background: deep indigo gradient + subtle particle flecks (10–15 s loop).
  - Midground: nozzle body, car-tank cross-section, and mechanism cards.
  - Foreground: light rays, arrows, labels, X marks, and SFX hit flashes.
- **Camera:** Slow push-ins (<=2 px/frame) on beats 1, 3, 5; gentle pans on beats 2, 4; hard cut between the "myth negation" and the "sensing hole reveal."
- **Transitions:** 7-frame fade/rise ease-out between beats; no spins, no elastic, no hard snaps. The final beat loops back to the hook composition for a seamless replay.

## Beat Map

| # | Time (est.) | VO | Visual Action | Camera | Layers | Transition | On-Screen Text |
|---|---|---|---|---|---|---|---|
| 1 | 0.0–4.0 s | "You squeeze the trigger. Then— click. The pump just stopped itself." | Nozzle character mid-dispense, dot eyes wide. A hand lever (simple silhouette) squeezes the trigger; fuel flow lines stop abruptly. The nozzle's eyes blink in surprise. A small "CLICK" flash ring pulses at the nozzle mouth. | Static, then 1 px/frame push-in on the click. | BG: indigo gradient + flecks; MG: nozzle character + trigger silhouette; FG: "CLICK" flash ring + fuel-flow lines stopping. | Fade/rise 7-frame in; hold 4.0 s. | "CLICK" -> flash |
| 2 | 4.0–8.5 s | "It has no idea how full your tank is. No sensor. No camera." | The nozzle character turns slightly toward the camera. Two icons pop up beside it: a tiny camera and a tiny sensor chip. Both get a crisp red X over them, one after the other. The nozzle shrugs with a subtle eye-downcast. | Hold; slight push-in on the X marks. | BG: gradient; MG: nozzle character + myth icons; FG: red X + "NO SENSOR" / "NO CAMERA" labels. | Fade/rise 7-frame. | "NO SENSOR" / "NO CAMERA" |
| 3 | 8.5–14.0 s | "The trick is a tiny hole on the side of the nozzle spout, just above the tip." | Camera pushes into the nozzle spout. A magnifying-glass-like highlight ring appears around a tiny amber dot on the side wall of the spout. The dot pulses amber, and a thin line traces from the dot back into the nozzle body, hinting at an internal channel. | Slow push-in (<=2 px/frame) on the sensing hole. | BG: gradient; MG: spout cross-section; FG: amber pulse ring + thin channel line. | Fade/rise 7-frame; parallax 1 px/frame. | "TINY HOLE" |
| 4 | 14.0–28.0 s | "When you start pumping, fuel rushes through a narrow pinch inside the nozzle, called a venturi. That pressure drop sips air through the little hole. As long as air keeps flowing in, a spring-loaded valve stays open." | Split into two sub-phases within the beat: <br>4a (14.0–21.0 s): The nozzle body opens in a clean cross-section. An amber fuel stream accelerates through a narrow throat (venturi); a small indigo vacuum arrow appears behind the throat. <br>4b (21.0–28.0 s): White/teal air particles stream into the sensing hole, travel through the thin channel, and exit into the fuel stream. A spring-loaded valve card stays open (green dot). | Gentle pan following the fuel stream and then the air path. | BG: gradient; MG: cross-section + venturi + channel; FG: air particles + vacuum arrow + valve card. | Fade/rise 7-frame; parallax 1 px/frame. | "VENTURI" -> "AIR FLOW" -> "VALVE OPEN" |
| 5 | 28.0–38.0 s | "When the tank is nearly full, fuel rises and covers that hole. Air stops, pressure spikes, the valve slams shut. That's the click. Just air, or the lack of it." | Side view of the car's fuel tank filling. The amber fuel level rises and submerges the sensing hole. The air-particle stream cuts off. A pressure-spike pulse travels down the channel; the spring-loaded valve slams shut with a sharp mechanical "CLACK" flash. The nozzle character's eyes close contentedly. | Slow pull-out from the tank to the full mechanism view. | BG: gradient; MG: tank cross-section + fuel rise; FG: pressure pulse + valve-slam flash + "CLICK" stamp. | Fade/rise 7-frame; loop to beat 1 frame. | "FULL" -> "AIR STOPS" -> "VALVE SHUTS" -> "CLICK" |
| 6 | 38.0–42.0 s | — (visual tail, no VO) | The mechanism freezes on the valve-shut state. A small summary card fades in over the cross-section: "Same trick for 75+ years." The card holds for a beat, then dissolves into the beat-1 composition for a seamless replay. | Static hold on the card, then cut to beat-1 frame. | BG: gradient; MG: summary card; FG: none. | Fade/rise 7-frame; loop to beat 1. | "SAME TRICK" |

## Technical Notes
- Total estimated runtime: ~42 s (5 VO beats + 4 s visual tail). Verify with TTS.
- All on-screen text is max 2 words, Space Grotesk 600, bottom third or center, safe margin 80 px from edges.
- Beat 4 is the longest; if TTS exceeds 45 s, trim 4a (venturi explanation) first; if under 35 s, extend the visual tail from 4 s to 6–8 s.
- The "venturi" label must appear only in beat 4a, paired with the narrow-pinch animation; do not introduce the term earlier.
- The sensing-hole amber pulse must be visible from at least 2 frames before beat 4a so the viewer has already seen the dot.
- The car-tank cross-section in beat 5 should be a simplified rounded rectangle with a small filler-neck opening; avoid detailed car engineering.
- Loop: beat 6 ends on the same composition as beat 1, allowing a seamless replay (frame 0 == last frame).
- Accessibility: no critical text within 80 px of edges; captions at y=1660 (above the 500 px YouTube UI zone).

## Claim References
- Beats 1–2: C1, C4, C5 (research.md) — mechanical shutoff, no sensor/camera.
- Beat 3: C1, C2 (research.md) — sensing hole location and function.
- Beat 4: C2, C3, C10 (research.md) — Venturi vacuum, air-bleed path, spring valve.
- Beat 5: C3, C4 (research.md) — diaphragm trip, ball latch, spring closure, "click."
- Beat 6: C5 (research.md) — Duerr 3-ball mechanism since 1949/1952.

## Asset Needs
- **Gas-nozzle character:** SVG rounded nozzle body with two large white dot eyes and a small smile; eye gap 60–120 px at 1080w; trigger lever silhouette; fuel-stream mouth.
- **Fuel droplet character:** SVG small amber teardrop with two tiny dot eyes; optional squash/stretch when fuel stops.
- **Air-particle system:** SVG white/teal circles with subtle size variation; animated in streams that stop on beat 5.
- **Sensing-hole highlight:** SVG amber pulse ring + thin channel line; reusable across beats 3, 4, 5.
- **Venturi cross-section:** SVG nozzle body cutaway with narrow throat; indigo vacuum arrow; amber fuel stream.
- **Spring-loaded valve card:** SVG small card with a green dot when open and a red X when shut; spring icon animates on closure.
- **Car-tank cross-section:** SVG simplified rounded rectangle tank with filler neck; amber fuel level rises; sensing hole marker.
- **Red X myth icons:** SVG camera and sensor-chip icons, each crossed out by a crisp red X.
- **Particle flecks:** SVG small white dots with 10–15 s loop for the dark cinematic background.

## Implementation Notes (Remotion stack)
- **Composition ID:** `MinddoGasPumpStop` (or alias `minddo-gas-pump-stop` to match existing `minddo-*` naming).
- **Directory:** `remotion/src/shots/minddo-gas-pump-stop/` (new folder, parallel to `minddo-car-mirrors`, `minddo-soda-bottle-base`, etc.).
- **Files:**
  - `MinddoGasPumpStop.tsx` — main composition; one persistent canvas with beat-driven overlays.
  - `vo.gen.ts` — auto-generated VO lines + word timings (from TTS stage).
- **Reusable kits:**
  - `LayeredStage` (from `remotion/src/lib/everyday.tsx`) for the dark gradient + particle flecks background.
  - `Eyes` (from `everyday.tsx`) for dot-eyed characters.
  - `InfoCard`, `RingPulse` (from `everyday.tsx`) for reveal callouts.
  - `Kicker`, `BigTitle`, `Captions`, `ProgressBar` (from `remotion/src/lib/shorts.tsx`) for on-screen text and captions.
  - `FONT_DISPLAY`, `FONT_BODY`, `FONT_MONO` (from `remotion/src/fonts.ts`) for typography.
- **Frame timing:** Use `F(s) = Math.round(s * 30)` to convert seconds to frames. Beat boundaries from the script's estimated timings; final values will be updated by the TTS stage using real word timings.
- **VO source:** `vo.gen.ts` will be generated by `tools/gen_voice_mindo.py` (or equivalent) from the script's 5 VO lines. The composition reads `VO` for captions and uses the same timings for beat overlays.
- **Beats as overlays:** Each beat is a `<div>` or SVG group with an opacity driven by `prog(f, BEAT_IN, BEAT_IN + 12) * (1 - prog(f, NEXT_BEAT_IN - 4, NEXT_BEAT_IN))`, matching the pattern used in `Short32CarMirror.tsx` and `Short36SodaBase.tsx`.
- **Loop:** Beat 6 ends on the same composition as beat 1; the last frame should match frame 0 for a seamless replay (frame 0 == last frame rule).
- **Safe areas:** Captions at `y=1660` (above the 500 px YouTube UI zone). No critical text within 80 px of the edges.
- **Registry:** After creating the shot, run `cd remotion && npm run gen` to regenerate `registry.gen.tsx` and `shots.manifest.json`.
- **Render:** `cd remotion && npm run still` (or `npm run render`) after TTS + SFX.

## Production Notes
- **Total Runtime:** 38–42 s (estimated; TTS to verify).
- **Word Count:** 108 spoken words.
- **FPS:** 30 FPS vertical 1080x1920.
- **Style:** Dark character-led 2D animation per brand.md and channel-bible.md.
- **Claim Integrity:** All facts grounded in the research ledger (C1–C5); no unsupported observations.
- **No Competitor Borrowing:** Original visual metaphors and compositions.
- **Brand Compliance:** Dark cinematic backgrounds, dot-eyed characters, Space Grotesk/Inter typography, restrained parallax, camera moves <=2 px/frame.
- **Audio:** TTS to be selected at audio stage; 108 words, 38–42 s target; SFX via brand Section 7 library.
- **Remotion:** Reuse existing factory and reusable components; no new animation architecture.
- **QA Checks:** FFprobe: 1080x1920, 30 fps, 38–42 s duration, no black frames, audio level approx -16 LUFS.
- **Accessibility:** All on-screen text within safe margins, high contrast, Space Grotesk at minimum 36 pt for captions.
- **Visual Density:** One visual idea per beat; no static slides; every movement explains or advances the story.
