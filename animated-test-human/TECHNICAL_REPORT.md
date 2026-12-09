# Technical Report — Animated Test Human

## Scope

Character design and animation validation only. No narration, no episode, no long-form pipeline, no paid APIs, no new dependencies.

## Implementation

### Character rig

One original narrator ("the presenter"): rounded rectangular head, hand-drawn hair tuft, large white eyes with pupils and highlights, thick brows, teal shirt with cream collar and coral scarf, dark trousers, black shoes.

The rig follows the repo's established cartoon conventions:

- Head and body are separate reusable components (`Head.tsx`, `Body.tsx`).
- Every arm, forearm, hand, thigh, shin and foot is its own `<g>` with a real rotational pivot. Hands are nested inside forearms, so limbs cannot detach.
- All proportions come from a single `DIM` table in `anatomy.ts`, so expressions and poses never change the character's design.
- Clean ink outlines (`#24232B`) and a limited palette reused from `remotion/src/lib/cartoon/palette.ts`.
- Pure SVG output; no CSS animation framework, no canvas, no external assets.

### Pose model

`CharacterPose` carries body transforms (`dx`, `dy`, `scaleX`, `scaleY`, `torso`), limb angles (`uaL/R`, `faL/R`, `handL/R`, `hipL/R`, `kneeL/R`, `footL/R`), head transforms (`head`, `headDx`, `headDy`), face state (`lookX/Y`, `eyeShape`, `eyeOpen`, `browL/R`, `browTiltL/R`, `mouth`, `blush`, `sweat`, `tears`) and hand modes (`open`, `fist`, `point`, `thumbsUp`).

`blendPose()` interpolates all numeric fields and switches discrete fields past the midpoint, enabling smooth expression transitions and anticipation/follow-through.

### Expressions

25 expressions, each authored as a distinct combination of eye shape, eye opening, brow height/tilt, mouth shape, head posture and torso posture — not text on an unchanged face. Examples:

- **Crying**: closed/squinted eyes, inner brows raised, open mouth, head down, tear streams.
- **Shocked**: maximum eye width, high brows, wide open mouth, backward recoil, surprise marks.
- **Sarcastic**: half-lidded eyes, asymmetric brow, smirk, head tilt and sideways look.
- **Determined**: narrowed eyes, deeply lowered brows, pressed mouth, forward torso.
- **Sleepy**: closed eyes, low brows, small mouth, heavy head droop.

### Mouth animation

13 states: closed, slightly open, open, wide open, smile, frown, Talking A/E/O/M/F-V/L/rest. Each is a generated SVG path; open shapes include tongue or teeth where appropriate. `talkingMouth()` cycles visemes at irregular intervals so speech does not look mechanical. Speed is controlled globally by the slider.

### Gestures and head motion

22 gestures and 12 head motions are modelled as timed pose samplers. One-shot actions rise with easing and hold for inspection; cyclic actions (walk, run, breathe, clap, laugh, nervous) repeat continuously. Jump uses a three-phase curve: anticipation squash, airborne stretch, landing squash.

### Effects

11 SVG overlays. Auto mode derives an effect from the active expression; manual override is always available. Effects animate gently with the frame clock and appear only when relevant.

### Controller

`useAnimationController()` runs a `requestAnimationFrame` clock at 30 logical fps. Speed scales accumulated time; pause stops the clock; reset zeros the frame; loop selects between repeating and holding a motion. Expression transitions use a 9-frame blend while playing and apply instantly while paused (see Verification, bug fix below).

## Verification — actually executed

Environment: Node v22.18.0, Brave Browser headless driven through Chrome DevTools Protocol using Node's built-in WebSocket. No Playwright install was needed (system Chrome was absent).

- `npm run typecheck` — passed with zero errors.
- `npm run build` — passed, `dist/app.js` produced.
- Static server started on `http://localhost:4173`, page loaded in a real browser.
- **107 automated browser checks, 107 passed** (`qa/results.json`). These covered:
  - all 25 expressions (status label + rendered face signature changed for every one),
  - all 22 gestures, all 12 head motions, all 15 mouth selections, all 13 effect selections,
  - all 4 backgrounds,
  - play, pause, reset, loop toggle, speed slider,
  - all 6 test sequences starting and advancing frames,
  - animation frame rate (measured **60 fps** in headless Chromium).
- 22 screenshots were captured and visually inspected (`qa/*.png`): expressions, gestures, mouths, effects and sequences.

### Bugs found and fixed during verification

1. **Paused expression transition** — while paused the clock did not advance, so a 9-frame expression blend never completed and the previous expression's numeric pose stayed on screen (e.g. Angry displayed Crying's tears). Fixed by applying expression changes instantly when paused and only blending while playing. Re-verified: Angry now renders lowered brows, narrowed eyes, frown and anger marks.
2. **Arms Crossed read as hands on hips** — arm angles were wrong. Corrected the forearm rotations so the arms fold across the chest. Re-verified visually.

## Honest limitations

- This is a **rig test**, not a rendered video and not a narration product.
- The dashboard clock is browser-specific (`requestAnimationFrame`); a Remotion integration should drive `pose` from `useCurrentFrame()` instead. This is documented in the README, but no actual Remotion composition was produced here.
- Visual QA was done on the automated dashboard state at single frames and short playback windows; long-duration aesthetic judgement (e.g. watching all of sequence A from start to finish) was not performed. Frame rate and transition correctness were measured, not subjectively rated.
- The `Auto` effect mode uses expression-to-effect hints; effects such as motion lines, exclamation marks and speech bubbles are available only through manual selection.

## Artifacts

- Source: `src/`
- Build: `build.mjs`, `serve.mjs`, `dist/`
- QA evidence: `qa/results.json` and 22 PNG screenshots
- Docs: `README.md`, this report
