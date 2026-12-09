# Scene Generation Report: why-do-elevators-have-mirrors

**Stage:** `scene_generation`
**Episode:** Why Do Elevators Have Mirrors?
**Topic:** That mirror in the elevator isn't just there to check your hair!
**Output files:** `episodes/why-do-elevators-have-mirrors/scene_generation.md` · `episodes/why-do-elevators-have-mirrors/beats.json`
**Date:** 2026-12-09
**Format:** 1080×1920, 9:16, 30 FPS · ~40 s (1200 frames)

## Summary

This stage converts the approved `storyboard.md` into a production-ready scene plan and a structured machine contract. Twelve scenes cover all twelve spoken lines from `script.md`. Every narration beat maps to a visible action, composition, camera move, layer stack, transition, concise on-screen text and named original asset. No static slide: the car squeezes, mirrors expand, light rays ricochet, space morphs, a low mirror glows, a wheelchair character reverses, and a split card animates on both sides.

`beats.json` carries the canonical `vo[]` + `beats[]` contract used by `tools/gen_voice.py` and `tools/auto_sfx.py`, plus scene-plan fields so the Remotion stage can build directly from one file. All timings are estimates pending TTS alignment.

## Locked visual system

- **Medium / grade:** dark character-led 2D animation. Background `#0d1117 → #0E1128`, subtle particle flecks (10–15 s loops).
- **Palette:** indigo `#6366F1` active; cyan key light; amber `#f5d76e` for the second-reason reveal; green `#4ecdc4` for safe path; red X for the hair myth; text `#c9d1d9`, dim `#8b949e`.
- **Typography:** Space Grotesk 600/700 for labels (max 2 words); Inter 500 for captions. Safe margins ≥80 px; captions y≈1660.
- **Characters:** mirror character (rounded-rect mirror, dot eyes, small smile); elevator car character (rounded box, dot eyes, frown→relaxed); wheelchair character (dot-eyed figure in wheelchair). Eye gap 60–120 px at 1080 w. Acting: anticipation, squash/stretch ≤1.1×, follow-through. No spins/elastic/hard snaps.
- **Depth / camera:** BG gradient + flecks; MG characters; FG light rays, arrows, labels. Camera ≤2 px/frame. Hard cut between comfort reveal and safety reveal.
- **Transitions:** 7-frame fade/rise ease-out; 3–4 frame stagger between labels.
- **Metaphors:** hairbrush + red X = myth debunked; squeezing walls = tiny car; expanding mirror + ghost layer = bigger feel; ricocheting rays = light bounce; morphing box + sigh puff = comfort; amber glow + question mark = second reason; reflection hallway = see behind; green arrow = safe path; split card = two jobs; loop back to beat 1 = seamless replay.

## Scene and asset plan

Frames use `F(s)=Math.round(s×30)`. In-points: 0, 60, 96, 138, 186, 228, 258, 333, 366, 402, 447, 495; out-point ~1200 (40 s). Times are estimates pending TTS retiming.

| # | Scene / time (est.) | Composition & camera | Object / character action | Layers (BG/MG/FG) | Transition | On-screen text | Asset IDs | Claim |
|---|---|---|---|---|---|---|---|---|
| 1 | Hook · 0.0–2.0 s | Center car, mirror on back wall; 1 px/frame push-in on X | Hairbrush icon pops up; red X crosses it out | gradient+flecks / car+mirror / hairbrush+redX | fade/rise 7f from frame 0 | NOT HAIR | elevator-car, mirror-char, hairbrush-icon, red-x | C1 |
| 2 | Tiny car · 2.0–3.2 s | Hold; slight push-in on squeeze | Walls squeeze inward; eyes widen + frown; "TINY" label | gradient / car / TINY label | fade/rise 7f | TINY | elevator-car, tiny-label | C1 |
| 3 | Bigger · 3.2–4.6 s | Slow push-in ≤2 px/frame on mirror | Mirror expands; ghost reflection layer doubles depth | gradient / car+mirror+ghost / none | fade/rise 7f; parallax 1 px/f | FEELS BIGGER | mirror-char, ghost-layer, bigger-label | C4 |
| 4 | Light bounce · 4.6–6.2 s | Gentle pan following rays | Rays ricochet point source→mirror→wall; eyes blink | gradient / car+mirror / rays+blink | fade/rise 7f | LIGHT BOUNCE | light-rays, blink-eyes | C4 |
| 5 | Less box · 6.2–7.6 s | Slow pull-out to reveal roomier space | Box morphs roomier; character relaxes + sigh puff | gradient / car / sigh-puff | fade/rise 7f | LESS BOX | elevator-car, sigh-puff, lessbox-label | C4 |
| 6 | Second reason · 7.6–8.6 s | Hold; slight push-in on low mirror | Low mirror glows amber; question mark floats | gradient / wall+low-mirror / amber-glow+? | fade/rise 7f | SECOND REASON | low-mirror, amber-glow, question-mark | C2,C3 |
| 7 | See behind · 8.6–11.1 s | Slow push-in ≤2 px/frame on reflection | Wheelchair faces low mirror; reflection shows hallway | gradient / wheelchair+mirror / reflection-hallway | fade/rise 7f; parallax 1 px/f | SEE BEHIND | wheelchair-char, low-mirror, reflection-hallway | C2,C3 |
| 8 | Safe path · 11.1–12.2 s | Gentle pan following reverse motion | Wheelchair reverses toward doors; green arrow shows safe path | gradient / wheelchair+doors / green-arrow | fade/rise 7f | SAFE PATH | wheelchair-char, doors, green-arrow | C2,C3 |
| 9 | Two jobs · 12.2–13.4 s | Hold on split card | Split card: SPACE (left) / SAFETY (right) with icons | gradient / two-cards / icons | fade/rise 7f | TWO JOBS | split-card, space-icon, safety-icon | C1–C5 |
| 10 | Calm · 13.4–14.9 s | Hold; subtle parallax between cards | Left card animates: cramped car widens, character relaxes | gradient / left-card-anim / none | fade/rise 7f | CALM | left-card-anim, calm-label | C4 |
| 11 | Safe · 14.9–16.5 s | Hold; subtle parallax between cards | Right card animates: wheelchair backs out safely | gradient / right-card-anim / green-arrow | fade/rise 7f | SAFE | right-card-anim, safe-label | C2,C3 |
| 12 | Loop · 16.5–18.0 s | Slow push-out, then cut to beat 1 frame | Mirror smiles; car returns to beat-1 composition | gradient / mirror+car / none | fade/rise 7f; loop to beat 1 | DESIGN | mirror-char, elevator-car, design-label | C1–C5 |

## Asset plan — originality and licensing

All visuals are original vectors drawn in TSX/SVG with existing primitives. External resources: brand fonts via @remotion/google-fonts (SIL OFL). No paid generation API.

| Asset ID | Description / states | Build method | Scenes |
|---|---|---|---|
| elevator-car | rounded box with dot eyes; frown when cramped, relaxed smile when roomier | SVG + Eyes | 1,2,5,10,12 |
| mirror-char | rounded-rect mirror with dot eyes + small smile | SVG + Eyes | 1,3,12 |
| low-mirror | smaller mirror mounted low with amber glow state | SVG + Eyes | 6,7 |
| hairbrush-icon | small prop icon; crossed out by red X | SVG | 1 |
| red-x | animated red X over hairbrush | SVG path | 1 |
| tiny-label, bigger-label, etc. | max 2-word labels | Kicker/BigTitle React text | all |
| ghost-layer | ghosted reflection layer doubling depth | SVG with opacity | 3 |
| light-rays | thin white lines ricocheting | SVG paths animated | 4 |
| blink-eyes | car eyes blink variant | Eyes variant | 4 |
| sigh-puff | small puff on relax | SVG | 5 |
| amber-glow | amber glow on low mirror | SVG + RingPulse | 6 |
| question-mark | floating "?" | React text | 6 |
| wheelchair-char | dot-eyed figure in wheelchair, arms on wheels | SVG + Eyes | 7,8,11 |
| reflection-hallway | hallway shown in mirror reflection | SVG | 7 |
| doors | elevator doors | SVG | 8,11 |
| green-arrow | safe path arrow | SVG | 8,11 |
| split-card | two-panel card SPACE/SAFETY with icons | InfoCard | 9,10,11 |
| particle-flecks | 10–15 s looping BG flecks | ShortsBackdrop | all |

## Structured beats.json contract

- `format`: 1080×1920, 30 fps, 9:16, durationSec 40.
- `vo[]`: 12 entries matching script's 12 clean lines. Each carries id, scene, text, tts, start, end, timing estimated, word-level {w,start,end}. 90 words total. Word times distributed deterministically; placeholders not measured speech.
- `beats[]`: 12 scene entries with id, start, end, frames, visual, composition, camera, action, layers, transition, text, assetRefs, claims, voLines.
- `claimLedger`: C1–C5 from research.md.
- `voiceStatus`: pending-tts.
- Retiming rule: tts_generation overwrites vo timings and recalculates beat frames.

## Implementation notes — compatible with repository

- **Composition ID:** use `compositionId` from `episode.json` verbatim — `why-do-elevators-have-mirrors`.
- **Shot directory (new):** `remotion/src/shots/minddo-elevator-mirror/` with `MinddoElevatorMirror.tsx` and `vo.gen.ts`.
- **Config:** `{ id: 'why-do-elevators-have-mirrors', durationInSeconds: 40, fps: 30, width: 1080, height: 1920 }`.
- **Frame timing:** `const F = (s) => Math.round(s*30)`; in-points above. Use `prog(f,in,out)` with 7-frame fades and 3–4 frame label stagger.
- **Reuse:** LayeredStage, Eyes, InfoCard, RingPulse from everyday; Captions, Kicker, BigTitle, ProgressBar, prog, ShortsBackdrop, SAFE from shorts; fonts from fonts.
- **Hard Remotion rules:** frame-based only; monotonic interpolate; Easing.bezier; watch chroma-js/@remotion/paths imports.
- **Safe area:** captions y=1660, ≤2 words per label, nothing critical within 80 px edges.
- **Registry/render:** run `cd remotion && npm run gen`; preview `npm run studio`; stills `npm run still`; render `npm run render`.
- **Audio handoff:** captions and beat overlays read from single vo.gen.ts/beats.json. SFX cued: red X (1), squeeze (2), expand (3), ray ricochet+blink (4), morph+sigh (5), amber glow (6), reverse+green arrow (8), card flips (9–11), loop (12).

## Originality check

No competitor scene design, artwork, character, composition or wording copied; no competitor sample provided. At least three distinguishing choices: explanatory lens (spatial perception + accessibility two-jobs), example sequence (myth→tiny→bigger→light→comfort→second reason→wheelchair→safe path→two jobs→calm→safe→design), visual metaphor/composition (dot-eyed mirror/car/wheelchair actors, red X hair myth, ricocheting rays, split card). Topic is common design fact; expression is MindoMation-original, consistent with dark character-led baseline.

## Blockers / limitations

- TTS timing not measured; all timestamps/word times/frame boundaries estimates; tts_generation must retime.
- Remotion implementation deferred; no shot code created.
- No rendered video/audio/ASR verification yet.
- No third-party assets required; nothing pending license review.

## Files updated

- `episodes/why-do-elevators-have-mirrors/scene_generation.md` — this scene and asset plan.
- `episodes/why-do-elevators-have-mirrors/beats.json` — structured VO + scene contract.
- No source code, project configuration, episode.json, or existing render changed.
