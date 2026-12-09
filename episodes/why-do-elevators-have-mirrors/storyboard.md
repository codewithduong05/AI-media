# Scene Generation Storyboard — Why Do Elevators Have Mirrors?

> Vertical 9:16 MindoMation storyboard: 1080x1920 @ 30 FPS.
> Target runtime: 35–45 s (estimated 34–40 s, to be confirmed by TTS).
> Stack: Remotion 4.x + React 18 + existing `remotion/src/lib` kits.

## Visual System
- **Medium:** Dark character-led 2D animation (brand.md default).
- **Palette:** Deep indigo background `#0E1128` / `#0d1117`, soft cyan key light, amber accent for the "second reason" reveal, green for safe-path arrows, red X for the hair myth.
- **Typography:** Space Grotesk 600/700 for on-screen labels (max 2 words per label); Inter 500 for captions (one line, bottom third, safe margin 80 px).
- **Characters:**
  - **Mirror character:** rounded-rectangle mirror with two large white dot eyes and a small smile; eye gap 60–120 px at 1080w.
  - **Elevator car character:** rounded box with two dot eyes and a small frown when cramped; relaxes with a sigh puff when roomier.
  - **Wheelchair character:** simple dot-eyed figure seated in a wheelchair, arms on wheels; dot eyes.
  - **Hairbrush icon:** small prop icon that pops up and gets a red X.
- **Depth layers:** Background gradient + subtle particle flecks (10–15 s loop); midground characters/diagrams; foreground light rays, arrows, labels, check marks.
- **Camera:** Slow push-ins (<=2 px/frame) on beats 1, 3, 7; gentle pans on beats 4, 8; hard cut between comfort reveal and safety reveal.
- **Transitions:** 7-frame fade/rise ease-out between beats; no spins, no elastic, no hard snaps.

## Beat Map

| # | Time (est.) | VO | Visual Action | Camera | Layers | Transition | On-Screen Text |
|---|---|---|---|---|---|---|---|
| 1 | 0.0–2.0 s | "That mirror in the elevator isn't there to check your hair." | Elevator car character center frame, cramped. Mirror character on the back wall. Hairbrush icon pops up beside the mirror; a red X crosses it out. | Static, then 1 px/frame push-in on the X. | BG: deep indigo gradient + particle flecks; MG: car + mirror character; FG: hairbrush icon + red X. | Fade/rise 7-frame in; hold 2.0 s. | "NOT HAIR" -> X |
| 2 | 2.0–3.2 s | "It's there because the car is tiny." | Car walls squeeze inward; the car character's eyes widen and frown. A small "TINY" label appears. | Hold; slight push-in on the squeeze. | BG: gradient; MG: car character; FG: "TINY" label. | Fade/rise 7-frame. | "TINY" |
| 3 | 3.2–4.6 s | "Mirrors can make small spaces feel bigger." | Mirror character expands outward; the car visually doubles in depth via a ghosted reflection layer behind it. | Slow push-in (<=2 px/frame) on the mirror. | BG: gradient; MG: car + mirror + ghost layer; FG: none. | Fade/rise 7-frame; parallax 1 px/frame. | "FEELS BIGGER" |
| 4 | 4.6–6.2 s | "They bounce light around and trick your eyes." | Thin white light rays ricochet from a point source off the mirror and onto the opposite wall. The car character's dot eyes blink in surprise. | Gentle pan following the light rays. | BG: gradient; MG: car + mirror; FG: light rays + blink. | Fade/rise 7-frame. | "LIGHT BOUNCE" |
| 5 | 6.2–7.6 s | "The box feels less like a box." | The cramped box morphs into a roomier space; the car character relaxes with a small sigh puff. | Slow pull-out to reveal the roomier space. | BG: gradient; MG: car character; FG: sigh puff. | Fade/rise 7-frame. | "LESS BOX" |
| 6 | 7.6–8.6 s | "But there's a second reason." | A second mirror character mounted low on the wall glows amber; a question mark floats above it. | Hold; slight push-in on the low mirror. | BG: gradient; MG: wall + low mirror; FG: amber glow + "?". | Fade/rise 7-frame. | "SECOND REASON" |
| 7 | 8.6–11.1 s | "Often mounted low, that mirror can help a wheelchair user see behind them." | Wheelchair character faces the low mirror; the reflection shows the hallway behind them. | Slow push-in (<=2 px/frame) on the reflection. | BG: gradient; MG: wheelchair character + mirror; FG: reflection hallway. | Fade/rise 7-frame; parallax 1 px/frame. | "SEE BEHIND" |
| 8 | 11.1–12.2 s | "Before backing out into the hall." | Wheelchair character reverses toward the doors; a green arrow shows the safe path out. | Gentle pan following the reverse motion. | BG: gradient; MG: wheelchair character + doors; FG: green arrow. | Fade/rise 7-frame. | "SAFE PATH" |
| 9 | 12.2–13.4 s | "So the mirror does two jobs." | Split card: left side "SPACE," right side "SAFETY," each with a small icon (mirror expands / wheelchair backs out). | Hold on the split card. | BG: gradient; MG: two cards; FG: icons. | Fade/rise 7-frame. | "TWO JOBS" |
| 10 | 13.4–14.9 s | "Calm your nerves in a tight space." | Left card animates: the cramped car widens, the car character relaxes. | Hold; subtle parallax between cards. | BG: gradient; MG: left card animation; FG: none. | Fade/rise 7-frame. | "CALM" |
| 11 | 14.9–16.5 s | "And keep someone safe when they reverse." | Right card animates: the wheelchair character backs out safely through the doors. | Hold; subtle parallax between cards. | BG: gradient; MG: right card animation; FG: green arrow. | Fade/rise 7-frame. | "SAFE" |
| 12 | 16.5–18.0 s | "It's not vanity. It's design." | Loop: the mirror character smiles; the car returns to beat-1 composition for a seamless replay. | Slow push-out, then cut to beat 1 frame. | BG: gradient; MG: mirror + car; FG: none. | Fade/rise 7-frame; loop to beat 1. | "DESIGN" |

## Technical Notes
- Total estimated runtime: ~18 s of VO + ~6 s of natural pauses + ~2 s loop tail = ~34–40 s. Verify with TTS.
- All on-screen text is max 2 words, Space Grotesk 600, bottom third or center, safe margin 80 px from edges.
- The two-jobs reveal (beats 9–11) splits the explanation into comfort and safety; the split card must not become a static slideshow — each side animates.
- Loop: beat 12 ends on the same composition as beat 1, allowing a seamless replay (frame 0 == last frame).
- Accessibility nuance preserved: mirrors are optional but common; mounting height governs usability, not mandate.

## Claim References
- Beats 1–5: C1, C4 (research.md).
- Beats 6–8: C2, C3, C5 (research.md).
- Beats 9–12: C1–C5 (research.md).

## Asset Needs
- **Mirror character:** SVG rounded-rectangle mirror with two large white dot eyes and a small smile; eye gap 60–120 px at 1080w.
- **Elevator car character:** SVG rounded box with two dot eyes; frown when cramped, relaxed smile when roomier; sigh puff on beat 5.
- **Wheelchair character:** SVG simple dot-eyed figure seated in a wheelchair; arms on wheels.
- **Hairbrush icon:** SVG small prop icon; appears on beat 1, crossed out by a red X.
- **Light rays:** SVG thin white lines from point source to mirror and back; ricochet animation.
- **Split cards:** SVG two-panel card with "SPACE" / "SAFETY" labels and small icons; animates on beats 10–11.
- **Arrows:** SVG green arrow for safe path (beat 8); amber glow for low mirror (beat 6).
- **Particle flecks:** SVG small white dots with 10–15 s loop for the dark cinematic background.

## Implementation Notes (Remotion stack)
- **Composition ID:** `why-do-elevators-have-mirrors` (or alias `MinddoElevatorMirror` to match existing `Minddo*` naming).
- **Directory:** `remotion/src/shots/minddo-elevator-mirror/` (new folder, parallel to `minddo-car-mirrors`, `minddo-soda-bottle-base`, etc.).
- **Files:**
  - `MinddoElevatorMirror.tsx` — main composition; one persistent canvas with beat-driven overlays.
  - `vo.gen.ts` — auto-generated VO lines + word timings (from TTS stage).
- **Reusable kits:**
  - `LayeredStage` (from `remotion/src/lib/everyday.tsx`) for the dark gradient + particle flecks background.
  - `Eyes` (from `everyday.tsx`) for dot-eyed characters.
  - `InfoCard`, `RingPulse` (from `everyday.tsx`) for reveal callouts.
  - `Kicker`, `BigTitle`, `Captions`, `ProgressBar` (from `remotion/src/lib/shorts.tsx`) for on-screen text and captions.
  - `FONT_DISPLAY`, `FONT_BODY`, `FONT_MONO` (from `remotion/src/fonts.ts`) for typography.
- **Frame timing:** Use `F(s) = Math.round(s * 30)` to convert seconds to frames. Beat boundaries from the script's estimated timings; final values will be updated by the TTS stage using real word timings.
- **VO source:** `vo.gen.ts` will be generated by `tools/gen_voice_mindo.py` (or equivalent) from the script's 12 VO lines. The composition reads `VO` for captions and uses the same timings for beat overlays.
- **Beats as overlays:** Each beat is a `<div>` or SVG group with an opacity driven by `prog(f, BEAT_IN, BEAT_IN + 12) * (1 - prog(f, NEXT_BEAT_IN - 4, NEXT_BEAT_IN))`, matching the pattern used in `Short32CarMirror.tsx` and `Short36SodaBase.tsx`.
- **Loop:** Beat 12 ends on the same composition as beat 1; the last frame should match frame 0 for a seamless replay (frame 0 == last frame rule).
- **Safe areas:** Captions at `y=1660` (above the 500 px YouTube UI zone). No critical text within 80 px of the edges.
- **Registry:** After creating the shot, run `cd remotion && npm run gen` to regenerate `registry.gen.tsx` and `shots.manifest.json`.
- **Render:** `cd remotion && npm run still` (or `npm run render`) after TTS + SFX.

## Production Notes
- **Total Runtime:** 34–40 s (estimated; TTS to verify).
- **Word Count:** 90 spoken words.
- **FPS:** 30 FPS vertical 1080x1920.
- **Style:** Dark character-led 2D animation per brand.md and channel-bible.md.
- **Claim Integrity:** All facts grounded in the research ledger (C1–C5); accessibility claim phrased as "can help" to preserve nuance.
- **No Competitor Borrowing:** Original visual metaphors and compositions.
- **Brand Compliance:** Dark cinematic backgrounds, dot-eyed characters, Space Grotesk/Inter typography, restrained parallax, camera moves <=2 px/frame.
- **Audio:** TTS to be selected at audio stage; 90 words, 34–40 s target; SFX via brand Section 7 library.
- **Remotion:** Reuse existing factory and reusable components; no new animation architecture.
- **QA Checks:** FFprobe: 1080x1920, 30 fps, 34–40 s duration, no black frames, audio level approx -16 LUFS.
- **Accessibility:** All on-screen text within safe margins, high contrast, Space Grotesk at minimum 36 pt for captions.
- **Visual Density:** One visual idea per beat; no static slides; every movement explains or advances the story.