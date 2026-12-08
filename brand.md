# Brand — the house style the example shorts ship with

> Style contract for every short this repo produces. Every skill (make-short, make-ai-short,
> make-vox, vidtsx-2d-generator, suggest-sfx, source-wikimedia-images) reads this file so all
> videos feel like one channel. **This is the look the 12 example shorts were built in — keep it,
> tweak it, or replace it wholesale with your own brand. If you change it, also update
> `remotion/src/brand.ts` (the same palette, as code).**  
> **Note:** The default production direction has been updated (2026-12-01) to the dark
> character-led 2D animation style described below. The light "AI-studio" aesthetic is retained
> as a legacy reference for the example shorts previously shipped.

## 1. Identity & voice

- **Positioning:** dark **cinematic 2D animation** — character-led, expressive, with strong visual
  metaphors that clarify mechanisms. Premium and calm, never loud or cluttered. Reference polish:
  Linear / Vercel / Anthropic. Motion is purposeful: anticipation, follow-through, parallax, and
  intentional camera moves. No random motion quotas, no spins, no elastic, no hard snaps.
- **Voice:** direct, confident, no hype-filler. On-screen text avoids em-dashes.
- **Energy:** clean and premium, not MrBeast-loud. Motion is purposeful, not decorative. Character
  acting (squash/stretch, rotation, transformation) conveys information; depth comes from layered
  foreground/midground/background with restrained parallax.

## 2. Color palette (exact hex)

| Role | Name | Hex | Use in video |
|---|---|---|---|
| **Primary accent** | indigo | `#6366F1` | key words, highlights, active state, progress |
| Secondary accent | violet | `#9b7cc4` | pairs with indigo in gradients, secondary emphasis |
| Success / positive | teal | `#4db8a8` | "free", confirms, checkmarks, positive callouts |
| Success alt | green | `#4ecdc4` | teal companion for gradients/success |
| Warn / attention | yellow | `#f5d76e` | highlight sweeps, "watch this", attention pops |
| Danger / contrast | pink | `#e8879f` | errors, "the hard/expensive way", negative contrast |
| Ink (text/dark) | ink | `#1a1a2e` | primary text on light; base dark bg |
| Muted text | muted | `#6b6b7b` | secondary text, captions |
| Surface (dark) | paper | `#0d1117` | dark full-screen bg, primary characters |
| Surface 2 (cream) | cream | `#faf8f5` | alt light band / lower-third panels |
| Surface 3 (navy) | indigo-dark | `#161b22` | panels, cards, depth layer |

**Dark cinematic gradients:** indigo → violet → teal (`#6366F1 → #9b7cc4 → #4db8a8`) used for
subtle background accent lines and highlight reveals. A secondary gradient teal → indigo (`#4db8a8 → #6366F1`)
provides reverse emphasis. Full-screen animated backgrounds use a slow-drift dark gradient with
low-opacity particle flecks (not solid color blocks).

**Dark UI / terminal scale** (GitHub-ink — for terminal & code mockups):
`#0d1117` (bg) · `#161b22` (panel) · `#30363d` (border) · `#8b949e` (dim text) · `#c9d1d9` (text).

**Signature gradient:** indigo → violet → teal (`#6366F1 → #9b7cc4 → #4db8a8`). Used for dividers and
subtle background accent lines. A reverse gradient teal → indigo (`#4db8a8 → #6366F1`) provides
secondary emphasis. Full-screen backgrounds drift slowly (8–20s loops) with faint, Purposeful
particle flecks that convey movement without competing with the narration.

## 3. Typography (3-font system)

| Role | Font | Weights | Use |
|---|---|---|---|
| **Display / headlines** | **Space Grotesk** | 500 / 600 / 700 | titles, big statements, kickers |
| **Body / UI** | **Inter** | 400 / 500 / 600 | subtitles, labels, captions |
| **Code / mono** | **JetBrains Mono** | 400 / 500 / 700 | terminal mockups, code, stats, tech labels |

All three load from `@remotion/google-fonts` (see `remotion/src/fonts.ts`) — nothing to install.
Headlines tight tracking; body normal; mono for anything literally code/terminal/numbers.

## 4. Shape & depth

- **Radius:** ~14px (cards/panels), pills fully rounded. Terminal/code windows: ~10px with a title bar.
- **Depth:** soft shadows (e.g. `0 8px 32px rgba(0,0,0,.10)`), 1px light borders. Dark cinematic
  atmosphere with layered foreground/midground/background and restrained parallax.
- **Never:** hard offset shadows (`4px 4px 0 #000`), 3px black borders, sticker/pop look.
  - **Exceptions:** character squash/stretch, rotation transforms, and camera zoom gestures are
    permitted when they convey story information.
- **Window chrome** (browser/terminal mockups): rounded panel, top bar with 3 traffic-light dots
  + a mono label; content on the dark ink scale.
- **Character proportions:** consistent silhouette width, eye line placement, and silhouette
  readability at small sizes. Dot-eyed characters have a minimum eye gap of 60px at 1080 width
  and a maximum of 120px.

## 5. Motion language — calm & premium

- **Entrances:** fade + rise. `opacity 0→1` and `translateY 24px→0` over ~7 frames at the shorts'
  30fps, ease-out (or spring: damping 200, mass 0.8, stiffness 120). No overshoot, no bounce.
  - **Character entrances** may include a subtle scale pop (max 1.05) and a motion path that
    conveys direction of travel.
- **Exits:** fade + fall, a bit faster than entrances.
- **Emphasis:** indigo highlight/underline wipe behind a key word; scale pop max 1.03–1.06.
  - **Character emphasis** may include a controlled squash/stretch (max 1.1x) and a subtle
    color-shift accent (indigo → violet) on the character’s accent element.
- **Stagger:** 3–4 frames between list items / lines.
- **Backgrounds:** slow drifting dark gradient with faint, purposeful particle flecks (8–20s loops).
  - **Foreground/midground/background layers** move at different rates for restrained parallax.
  - **Camera moves** (slow push, pull, or pan) are permitted when they follow the narration’s
    focal point and do not exceed 2 pixels/frame of displacement.
- **Visual metaphors:** arrows = direction · circles = identify · lines = connections · color = 
  structure · transparency = hidden parts · particles = movement · scale = size difference · 
  before/after = change · motion paths = physical process. No random bounce, spin, or decorative
  transitions. Every motion cue must advance the story — if removed, the narration still makes
  sense without it.
- **Feel:** premium, restrained, "Linear/Anthropic." No spins, no elastic, no hard snaps.
  Character acting should feel performative, not cartoonish.

## 6. Edited real imagery + integrated 2D graphics (hard override)

Real photographs are **raw material**, never finished scenes. Never paste a raw Wikimedia image
behind a caption and call it a video. Every sourced image is artistically integrated into the
explanation. The target is edited documentary footage + motion graphics in ONE visual system —
high-level inspiration only from polished educational explainers; never copy a creator's exact
visual identity, and never produce a slideshow.

- **Edit every sourced photo with purpose.** Crop to the subject, remove/soften the background
  when useful, cut out and layer subjects, grade consistently (contrast / lighting / color),
  build depth and parallax, use controlled zoom / pan / tracking, mask reveals, animated outlines,
  spotlighting, foreground/background separation and subtle dimensional shadows — **only when the
  operation improves visibility, storytelling or understanding**. Preserve the scientific detail
  of the original. Keep the original file + attribution intact; write edited derivatives into the
  project's asset folder (see `/source-wikimedia-images`).
- **Photograph and graphic are ONE composition.** Overlay arrows / labels / cross-sections
  directly on the real object; or place a small technical illustration beside the subject joined
  by an animated line; or use a split ONLY for a genuine comparison; or separate subject,
  background and graphics into depth layers that move together. Never a photo on the left and an
  unrelated diagram on the right — the animation must explain the photograph.
- **Motion communicates information.** Arrows = direction · circles = identify · lines =
  connections · color = structure · transparency = hidden parts · particles = movement · scale =
  size difference · before/after = change · motion paths = physical process. No random bounce,
  spin or decorative transitions.
- **Pacing & retention.** Introduce a new visual focus when the narration introduces a new idea.
  One photo may carry several beats when the crop, highlight, mask or animation changes its
  explanatory focus. Connect each transition to the next explanation. No long unchanged holds,
  no rapid cuts between unrelated photographs, no over-complicated composition.
- **Vietnamese audience.** Natural Vietnamese labels; translate hard terminology into plain
  Vietnamese on first use; introduce technical terms only when they add value; familiar real-world
  examples for abstract ideas; immediately recognizable subject; short, high-contrast text readable
  on a phone; clear visual hierarchy. Avoid heavy English, childish cartoon aesthetics and stiff
  academic layouts. Intelligent, approachable, never childish or overly formal.
- **One production.** Identical grading, contrast, typography, annotation style, motion timing,
  shadow/depth treatment, hierarchy and spacing from first frame to last. No sudden aesthetic
  switches; graphics complement the photographic material instead of fighting it.
- **Reusable kit first:** `remotion/src/lib/photo.tsx` (`EditedPhoto`, `HighlightRing`,
  `CalloutLine`) plus the existing `KenBurnsImage`, `Cutout`, `ArchivalPhoto`, `LabelChip`,
  `SketchArrow`, `CollageBoard` and chart kit. Grow these generically — never build a second
  rendering framework.
- **Final visual quality test** (full checklist in `vidtsx-2d-generator`): edited not pasted ·
  graphics connected to the subject · animation explains the narration · balanced layers · smooth
  meaningful transitions · Vietnamese-mobile-readable type · one cohesive production · no
  stock-photo slideshow · no distracting motion · every element has a reason to exist. A raw photo
  with unrelated text, or a photo beside an unrelated diagram, must be redesigned.

## 7. Delivery specs (shorts)

- **Canvas:** 1080×1920 (vertical), **30 fps**, ~38–42s.
- **Safe areas:** captions block centered ~y1500; nothing critical in the bottom 340px (YouTube UI)
  or the right 160px (like/share rail). Keep text ≥ 5% from edges.
- **Frame 0 is the thumbnail** — fully composed, payoff visible, no fade-from-black.

## 8. Sound design — SFX

Same energy as the motion: **calm/premium, felt-not-heard.** SFX are seasoning on the edit, never
the show. Choose every cue by its FUNCTION (3+1 foundational sounds do the heavy lifting):

| Function | Sound | Its job | Calm sub-types |
|---|---|---|---|
| **Motion** | whoosh | direction/speed; carry one beat into the next | `whoosh-soft`, `whoosh-wind` |
| **Tension** | riser | "something is coming"; hold before a reveal | `riser-soft` (NO cymbal-urgency) |
| **Emphasis** | impact / pop | "this moment matters"; lands on the reveal | `impact-soft`, `impact-deep-soft`, `pop-reveal` |
| **Snap** | click | small, satisfying, alive | `ui-click-soft`, `ui-toggle-on`, `ui-send` |

Plus extras like `page-flip` (storybook) and `chime-reward` (the gift moment).

- **Under the voice, always.** Quiet, tasteful, never louder than the narration. Silence is part of
  the mix; never wall-to-wall.
- **Layer the big moments (build-and-drop):** riser → impact on a scripted reveal, whoosh → pop on a
  cut. A layer is two events at the same/adjacent `at_s`. Reserve for the 2–3 hero beats.
- **Density:** score key transitions, reveals, and one-gesture click-sequences — not every sub-frame.
  Everything genuinely deniable is `"optional": true`.
- **Sync to the VISUAL beat and often the exact word.** Off-by-100ms reads as sloppy — use real frame
  and word times, never guesses.
- **Levels.** Library clips are normalized to ~−20 LUFS with a −1.5 dBFS peak ceiling, so per-cue
  `gain_db` is perceptually meaningful. **Shorts calibration:** under a short's near-continuous
  narration a conservative gain table runs 4–8 dB too quiet — start at transitions/whooshes **−3**,
  story pops/impacts **0..+3**, stamps/snaps **0..+7**, layered-hero risers **0..+2**.
- **No static/glitch textures under narration** — they read as NOISE over the voice at any gain.
  Error/delete moments during speech get silence or one clean mechanical snap; save glitch textures
  for gaps where the voice is silent.
- **Diegetic action sounds are the content** in a fully-synthetic short (piece thocks, digit pops) and
  may exceed long-form density.
- **Source.** ElevenLabs Sound Effects API is primary (owned, consistent, reusable); curated
  royalty-free is the fallback. Every clip's `source` + `license` is recorded in the catalog.
- **Library is the durable asset** — shared, cross-project at `media/library/sfx/` (`catalog.json` +
  `clips/`), seeded from `palette.json`. It grows with every video; reuse before generating.
