# Animated Test Human

A **character-only animation test dashboard**. This is not a video, an episode, or a slideshow. It exists so the narrator can be visually approved before being used in real production.

Open the dashboard, click **Happy**, **Sad**, **Angry**, **Surprised**, **Thinking**, **Laughing** — the character reacts immediately. Then try every gesture, mouth shape, head motion and visual effect individually.

## Run it

```bash
cd animated-test-human
npm run dev
# open http://localhost:4173
```

`npm run dev` bundles with the **esbuild already installed in `remotion/node_modules`** and starts a dependency-free Node static server. No installs, no API keys, no paid models.

Other commands:

```bash
npm run build      # rebuild dist/app.js + dist/index.html
npm run typecheck  # TypeScript check using remotion's installed tsc
npm run start      # serve an existing build
```

## What is in here

| Area | File | Notes |
|---|---|---|
| Character anatomy + base pose | `src/character/anatomy.ts` | One consistent set of proportions; palette imported from `remotion/src/lib/cartoon/palette.ts` |
| Head / face (reusable) | `src/character/Head.tsx` | Eyes, pupils, brows, nose, blush, tears, sweat, mouth |
| Body / limbs (reusable) | `src/character/Body.tsx` | Every limb is an independently pivoted SVG `<g>`; hands are children of forearms |
| Full rig | `src/character/HumanRig.tsx` | Pure SVG React component, safe to drop into Remotion |
| Expressions | `src/character/expressions.ts` | 25 hand-authored face + posture presets |
| Mouth shapes | `src/character/mouths.ts` | 13 shapes (6 base + 7 talking/viseme) |
| Gestures | `src/character/gestures.ts` | 22 body/hand actions |
| Head movement | `src/character/headMotion.ts` | 12 head motions |
| Visual effects | `src/character/effects.tsx` | 11 context-aware SVG overlays |
| Motion math | `src/animation/easing.ts`, `pose.ts` | Easing, pose blending, breathing, blink, talking cycle |
| Animation clock | `src/animation/controller.ts` | requestAnimationFrame clock with play/pause/reset/loop/speed |
| Test sequences | `src/animation/sequences.ts` | Sequences A–F |
| Dashboard | `src/dashboard/Dashboard.tsx`, `Controls.tsx`, `styles.ts` | All selectors and playback controls |

## Controls

- **A** Large character preview
- **B** Expression selector — 25 expressions
- **C** Gesture selector — 22 gestures
- **D** Head movement selector — 12 motions
- **E** Mouth animation selector — auto, talking demo, 13 shapes
- **F** Visual effects selector — auto, none, 11 effects
- **G** Animation speed — 0.25× to 2.5×
- **H** Background — white, warm white, light grey, checkerboard
- **I/J/K/L** Play, Pause, Reset, Loop toggle

Selecting an expression changes the face immediately. Selecting a gesture or head motion restarts and plays that action. Expression and gesture can be combined (e.g. **Thinking** + **Hand on chin**, **Laughing** + **Laugh body**).

`Auto` effect mode shows an effect only when the expression calls for it (tears when crying, anger marks when angry, surprise marks when shocked, sweat when scared/worried, stars/hearts for excited/embarrassed, thought bubble for thinking, question marks for confused). Manual selection overrides it. Nothing decorates the character permanently.

## Automated test sequences

| Sequence | What it demonstrates |
|---|---|
| **A — Emotional Expressions** | All 25 expressions in order |
| **B — Talking & Mouth Shapes** | All 13 mouth states plus a natural talking passage |
| **C — Reactions** | Surprised, confused, scared, angry, laughing combined with body movement |
| **D — Gestures** | All 22 hand/body actions |
| **E — Idle & Secondary Motion** | Breathing, blinking, double blinking, subtle secondary movement |
| **F — Storyteller** | Talking → point right → address audience → think → surprise → laugh → neutral |

Each is independently playable with its own button, and **Stop sequence / manual mode** returns control to the selectors.

## Reusing the character in Remotion

`HumanRig` takes a pure `CharacterPose` object and a frame number. It has no hooks and no browser-only APIs, so it can be rendered inside any Remotion composition:

```tsx
import { HumanRig } from '../../animated-test-human/src/character/HumanRig';
import { poseFrom } from '../../animated-test-human/src/animation/pose';
import { expressionPose } from '../../animated-test-human/src/character/expressions';

const pose = poseFrom(expressionPose('surprised'));
<HumanRig pose={pose} frame={useCurrentFrame()} effect="auto" />
```

For Remotion, drive animation time from `useCurrentFrame()` instead of the dashboard's `useAnimationController` (which uses `requestAnimationFrame`).

No files outside `animated-test-human/` were modified. The existing `remotion/src/lib/cartoon/` rig and `animated-studio/` data were left untouched.
