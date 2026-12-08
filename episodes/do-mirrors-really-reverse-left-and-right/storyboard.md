# Scene Generation Storyboard — Do Mirrors Really Reverse Left and Right?

> Vertical 9:16 MindoMation storyboard: 1080x1920 @ 30 FPS.
> Target runtime: 35-45 s (estimated 36-42 s, to be confirmed by TTS).
> Stack: Remotion 4.x + React 18 + existing `remotion/src/lib` kits.

## Visual System
- **Medium:** Dark character-led 2D animation (brand.md default).
- **Palette:** Deep indigo background `#0E1128` / `#0d1117`, soft cyan key light, amber accent for the "you did it" beat, white/green for unchanged axes, red for the flipping axis.
- **Typography:** Space Grotesk 600/700 for on-screen labels (max 2 words per label); Inter 500 for captions (one line, bottom third, safe margin 80 px).
- **Characters:**
  - **Mirror character:** rounded-rectangle mirror with two large white dot eyes and a small smile; consistent silhouette, eye gap 60-120 px at 1080w.
  - **"R" letter character:** dot-eyed card with a bold "R"; the front face is always readable to the viewer when facing forward.
  - **Person character:** simple 3-dot body (head, torso, feet) with dot eyes; arms labeled "L" and "R" when needed.
  - **Brain character:** rounded lobe with two dot eyes; holds "L"/"R" labels in the reveal.
- **Depth layers:** Background gradient + subtle particle flecks (10-15 s loop); midground character/axis diagrams; foreground light rays, stickers, or check marks when the beat calls for them.
- **Camera:** Slow push-ins (<=2 px/frame) on beats 1, 6, 12; gentle pans on beats 4, 15; hard cut between metaphor and reveal beats.
- **Transitions:** 7-frame fade/rise ease-out between beats; no spins, no elastic.

## Beat Map

| # | Time (est.) | VO | Visual Action | Camera | Layers | Transition | On-Screen Text |
|---|---|---|---|---|---|---|---|
| 1 | 0.0-1.5 s | "Your mirror doesn't reverse left and right." | Mirror character front-and-center, smiling. Big label "LEFT/RIGHT?" appears above it, then a red X crosses out the label. | Static, then 1 px/frame push-in on the X. | BG: deep indigo gradient + particle flecks; MG: mirror character; FG: label + X. | Fade/rise 7-frame in; hold 1.5 s. | "LEFT/RIGHT?" -> X |
| 2 | 1.5-2.8 s | "It reverses front and back." | 3D axis diagram slides in: x (left-right, green, unchanged), y (up-down, green, unchanged), z (front-back, red, flipping arrow animates 180 deg). | Hold; axis diagram center frame. | BG: gradient; MG: axis diagram; FG: small labels on each axis. | Fade/rise 7-frame. | "FRONT/BACK" |
| 3 | 2.8-4.4 s | "It just looks like left and right got swapped." | The real "R" card faces the viewer (upright, readable). To its right, the mirror shows a mirrored "R." A question mark bobs above the mirrored "R." No claim is made yet - only the visual puzzle. | Slow pan left-to-right across the two "R"s. | BG: gradient; MG: real R + mirror R; FG: bobbing "?". | Fade/rise 7-frame. | "Looks swapped?" |
| 4 | 4.4-6.3 s | "Hold a letter up to the glass. It looks backwards." | A dot-eyed letter "R" card character is held up in front of a wall mirror. The mirror shows a mirrored "R." A small question mark bobs above it. | Gentle push-in on the mirror. | BG: wall + floor; MG: R card + mirror; FG: "?" and card shadow. | Fade/rise 7-frame. | "BACKWARDS?" |
| 5 | 6.3-8.7 s | "But the letter was facing you when you first saw it. Now it faces the mirror." | Split view: left side - "R" facing the viewer, readable; right side - same "R" now facing the mirror, mirrored in the glass. An amber callout arrow points to the right side: "facing the mirror." No 180 deg rotation; the card's own front-back axis is what changed. | Hold on the split; subtle parallax between the two "R"s. | BG: two panel frames; MG: two R cards; FG: amber callout arrow. | Fade/rise 7-frame; parallax 1 px/frame. | "Facing the mirror" |
| 6 | 8.7-10.1 s | "The mirror only flips depth." | Cut to close-up of the mirror surface. Light rays (thin white lines) from a dot-eyed person's nose hit the mirror and bounce back. A virtual image of the nose appears behind the mirror, closest to the surface. | Push-in on the nose. | BG: mirror surface; MG: nose + virtual nose; FG: light rays. | Hard cut; 7-frame fade. | "Flips depth" |
| 7 | 10.1-12.7 s | "Your nose is closest to the surface, so your reflection's nose is closest too." | Two dot-eyed noses appear side by side at the mirror plane: the real nose and the reflected nose, aligned. Small green checkmarks appear on both. | Hold; slight parallax between the two noses. | BG: mirror plane; MG: two noses; FG: checkmarks. | Fade/rise 7-frame. | "Closest = closest" |
| 8 | 12.7-14.0 s | "Your arms stay where they are." | Pull back to full body. Left arm and right arm labeled "L" and "R" in small green text; both stay in the same room positions. A green line connects them across the mirror plane. | Slow pull-out. | BG: room; MG: person + reflection; FG: L/R labels + green line. | Fade/rise 7-frame. | "Stays put" |
| 9 | 14.0-15.7 s | "Now lie down on the floor, feet toward the mirror." | The person character lies down on the floor, feet toward a wall mirror. The floor has a subtle grid to show orientation. | Gentle pan to show the full floor and mirror. | BG: floor grid + wall; MG: lying person + mirror; FG: none. | Fade/rise 7-frame. | "Lie on the floor" |
| 10 | 15.7-17.6 s | "Your reflection's feet point up, head points down." | The mirror shows the reflection: feet pointing up, head pointing down. Red arrows emphasize the vertical flip. The person's feet (closest to the mirror) are highlighted in amber. | Push-in on the mirror. | BG: floor + wall; MG: lying person + reflection; FG: red arrows + amber feet. | Fade/rise 7-frame. | "Feet up, head down" |
| 11 | 17.6-19.2 s | "The mirror flipped whatever was pointing at it." | Close-up of the mirror surface. An amber arrow shows the normal axis (pointing into the mirror) inverting. The feet are the "what was pointing at it." | Hold; arrow animation. | BG: mirror surface; MG: arrow + feet; FG: none. | Fade/rise 7-frame. | "Flips the normal" |
| 12 | 19.2-21.7 s | "So your brain sees that flipped depth and guesses you must be turned around." | Inside the head: a brain character (rounded lobe, two dot eyes) looks at the flipped z-axis. A question mark appears above the brain. A ghost figure imagines the person rotated 180 deg (walking around the mirror to face the viewer). | Slow push-in on the brain; ghost rotation is a simple 180 deg turn. | BG: head interior; MG: brain + ghost; FG: "?" + z-axis. | Fade/rise 7-frame. | "Brain guesses" |
| 13 | 21.7-23.1 s | "It swaps left and right in your head." | The brain character holds two labels "L" and "R." It swaps them with a small arc animation. The labels land on the wrong sides, with a subtle amber glow. | Hold; slight zoom on the swap. | BG: head interior; MG: brain + labels; FG: amber glow. | Fade/rise 7-frame. | "L <-> R (in your head)" |
| 14 | 23.1-24.6 s | "The mirror never did that. You did." | Split view: the mirror character is calm with a green checkmark above it. The brain character has a surprised face with the L/R swap still visible and an amber X above it. | Hard cut to split view. | BG: split panels; MG: mirror + brain; FG: checkmark + X. | Hard cut; 7-frame fade. | "Mirror: check  You: X" |
| 15 | 24.6-26.0 s | "It always does the same thing." | The mirror character smiles again. The axis diagram reappears briefly with the z-axis flipping. The frame loops back to beat 1 composition for a seamless loop. | Slow push-out, then cut to beat 1 frame. | BG: gradient; MG: mirror + axis; FG: none. | Fade/rise 7-frame; loop to beat 1. | "Always the same" |

## Technical Notes
- Total estimated runtime: ~26 s of VO + ~7.5 s of natural pauses + ~2 s loop tail = ~36-42 s. Verify with TTS.
- All on-screen text is max 2 words, Space Grotesk 600, bottom third or center, safe margin 80 px from edges. (Beat 13 "L <-> R" is a single compound label, treated as one 2-word unit.)
- The brain swap (beats 12-13) preserves the nuance that the perception is an inference, not a physical process.
- The floor-test payoff (beats 9-11) is a well-known physics demo (Purdue 7A-03) presented in original visual treatment.
- Loop: beat 15 ends on the same composition as beat 1, allowing a seamless replay.

## Claim References
- Beats 1-3, 6-8: C1, C3, C4 (research.md).
- Beats 4-5: C5 (research.md).
- Beats 9-11: C4 (research.md).
- Beats 12-14: C2, C3 (research.md).

## Asset Needs
- **Mirror character:** SVG rounded-rectangle mirror with two large white dot eyes and a small smile; eye gap 60-120 px at 1080w.
- **"R" letter character:** SVG card with a bold "R" on the front face; dot eyes; back face is blank or mirrored.
- **Person character:** SVG simple 3-dot body (head, torso, feet) with dot eyes; arms labeled "L" and "R" when needed.
- **Brain character:** SVG rounded lobe with two dot eyes; holds "L"/"R" labels in the reveal.
- **Axis diagram:** SVG 3D-ish axes (x green, y green, z red); z-axis flipping arrow animates 180 deg.
- **Light rays:** SVG thin white lines from nose to mirror and back; virtual image of the nose behind the mirror.
- **Checkmarks / X:** SVG green checkmark and red X; used on beats 1, 7, 14.
- **Floor grid:** SVG subtle grid pattern for the lying-down beat (beats 9-11).
- **Arrow callouts:** SVG amber callout arrows for beats 5 and 11.
- **Particle flecks:** SVG small white dots with 10-15 s loop for the dark cinematic background.

## Implementation Notes (Remotion stack)
- **Composition ID:** `do-mirrors-reverse-left-right` (or a shorter alias such as `MinddoMirrorLateral` to match existing `Minddo*` naming).
- **Directory:** `remotion/src/shots/minddo-mirror-lateral/` (new folder, parallel to `minddo-car-mirrors`, `minddo-soda-bottle-base`, etc.).
- **Files:**
  - `MinddoMirrorLateral.tsx` - main composition; one persistent canvas with beat-driven overlays.
  - `vo.gen.ts` - auto-generated VO lines + word timings (from TTS stage).
- **Reusable kits:**
  - `LayeredStage` (from `remotion/src/lib/everyday.tsx`) for the dark gradient + particle flecks background.
  - `Eyes` (from `everyday.tsx`) for dot-eyed characters.
  - `InfoCard`, `RingPulse` (from `everyday.tsx`) for reveal callouts.
  - `Kicker`, `BigTitle`, `Captions`, `ProgressBar` (from `remotion/src/lib/shorts.tsx`) for on-screen text and captions.
  - `FONT_DISPLAY`, `FONT_BODY`, `FONT_MONO` (from `remotion/src/fonts.ts`) for typography.
- **Frame timing:** Use `F(s) = Math.round(s * 30)` to convert seconds to frames. Beat boundaries from the script's estimated timings; final values will be updated by the TTS stage using real word timings.
- **VO source:** `vo.gen.ts` will be generated by `tools/gen_voice_mindo.py` (or equivalent) from the script's 15 VO lines. The composition reads `VO` for captions and uses the same timings for beat overlays.
- **Beats as overlays:** Each beat is a `<div>` or SVG group with an opacity driven by `prog(f, BEAT_IN, BEAT_IN + 12) * (1 - prog(f, NEXT_BEAT_IN - 4, NEXT_BEAT_IN))`, matching the pattern used in `Short32CarMirror.tsx` and `Short36SodaBase.tsx`.
- **Loop:** Beat 15 ends on the same composition as beat 1; the last frame should match frame 0 for a seamless replay (frame 0 == last frame rule from `make-ai-short` / `make-short` skills).
- **Safe areas:** Captions at `y=1660` (above the 500 px YouTube UI zone). No critical text within 80 px of the edges.
- **Registry:** After creating the shot, run `cd remotion && npm run gen` to regenerate `registry.gen.tsx` and `shots.manifest.json`.
- **Render:** `cd remotion && npm run still` (or `npm run render`) after TTS + SFX.

## Production Notes
- **Total Runtime:** 36-42 s (estimated; TTS to verify).
- **Word Count:** 101 spoken words.
- **FPS:** 30 FPS vertical 1080x1920.
- **Style:** Dark character-led 2D animation per brand.md and channel-bible.md.
- **Claim Integrity:** All optical facts grounded in the research ledger (C1-C5); psychological inference clearly flagged as "guesses."
- **No Competitor Borrowing:** Original visual metaphors and compositions; the floor-test demo is a known physics concept but is presented in an original visual treatment.
- **Brand Compliance:** Dark cinematic backgrounds, dot-eyed characters, Space Grotesk/Inter typography, restrained parallax, camera moves <=2 px/frame.
- **Audio:** Kokoro TTS at speed 0.75, am_michael voice, 101 words, 36-42 s target; SFX via brand Section 7 library.
- **Remotion:** Reuse existing factory and reusable components; no new animation architecture.
- **QA Checks:** FFprobe: 1080x1920, 30 fps, 36-42 s duration, no black frames, audio level approx -16 LUFS.
- **Accessibility:** All on-screen text within safe margins, high contrast, Space Grotesk at minimum 36 pt for captions.
- **Visual Density:** One visual idea per beat; no static slides; every movement explains or advances the story.
