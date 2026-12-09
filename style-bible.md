# style-bible.md — Original Vietnamese Cartoon Storytelling

**Source of truth for every frame.** This is an original identity. It is not a recreation of
Good Enough, Historically or Vui Vẻ: different cast, different line language, different
palette, different joke mechanics. No asset from a reference channel is used.

Canvas for the new long-form track: **1920×1080, 30 fps, 16:9**. Safe area: 96 px left/right,
72 px top/bottom; subtitles sit in a paper strip at y≈930, never over a character's face.

---

## 1. Visual promise

> Hand-drawn-feeling 2D cartoon acting in warm, story-specific places.
> The audience sees the story happen: bodies move, props are handled, faces react,
> environments change. What the narrator says is only half the movie.

Never: dark default stage, one image per beat, image zoom as "animation", changing character
design between shots, AI-generated stills, generic stock montage, sticker-pop Memphis look.

## 2. Line art rules

- Stroke: `#24232B`, width **4 px** at 1920×1080 in the base SVG (`vectorEffect="non-scaling-stroke"` on detail lines where the camera scales the group).
- Rounded linecaps and linejoins; slightly uneven but **deterministic** path wobble (seeded by character id + frame bucket). Wobble amplitude ≤1.5 px — never a vibrating outline.
- Flat fills with **exactly one shadow tone** per colour (mix 12% `#24232B`). No photo textures, no gradients on characters. Backgrounds may use a flat two-tone wash.
- No pure black fills and no pure white fills on characters; use ink `#24232B` and paper `#FFF9EC`.
- Thickness hierarchy: outer silhouette 4 px, internal part seams 2.5 px, facial detail 2 px.
- All parts are vector `<g>` groups with explicit pivots. Never rotate/scale a flattened character bitmap.

## 3. Palette

| Role | Hex | Use |
|---|---|---|
| Paper (base background) | `#FFF6E4` | warm default, not black |
| Cream (alt background) | `#F6E9CF` | interiors, parchment |
| Ink | `#24232B` | outlines, hair, text |
| Skin warm | `#F2C6A0` | Khoai, most townsfolk |
| Skin deep | `#B97C5B` | supporting cast variety |
| Coral | `#F06A5C` | Khoai's apron, danger accents, red X card |
| Mustard | `#F2B544` | Bé Xì's raincoat, warm highlights |
| Teal | `#2EA9A1` | Cô Bút's coat, lab equipment |
| Sky blue | `#8FC7E8` | daylight outside, water |
| Leaf green | `#6BA368` | plants, countryside |
| Plum | `#8A6BBE` | night/mystery props, occasional scenery |
| Chalk | `#FDFDF7` | highlight inside eyes, paper sheets |

Rule: each scene picks **one dominant background tone + two accents**. Never all accents at once.
Light/warm is the default; dark is allowed only for a story reason (dark room for X-rays,
night forest) and still uses ink outlines on coloured shapes — not black-on-black.

## 4. The cast

All three leads share one modular rig (`cartoon/rig`). Different silhouettes come from
different head/torso shapes and proportions — **not** from different drawing systems.

### 4.1 Khoai — narrator / host (recurring in every episode)

- **Silhouette:** tall and narrow (7 heads high), rectangular head with a single upward tuft,
  long straight apron, slightly stooped shoulders, hands often tucked behind back.
- **Clothing:** coral apron `#F06A5C` over a cream shirt, dark trousers, round spectacles
  `#24232B` 2.5 px, one eyebrow permanently higher than the other.
- **Personality:** dry, curious, unimpressed by his own mistakes; speaks to the viewer.
- **Signature acting:** slow blink, glasses-slide-down-the-nose on disbelief, points at the
  object of the joke, then looks at the camera.
- **Voice:** the single local narrator voice (Hải Đăng @1.05). The character never uses a
  different generated voice per episode.

### 4.2 Bé Xì — the eager assistant (supporting)

- **Silhouette:** short and round (4 heads high), bowl haircut, oversized mustard raincoat
  with sleeves past the hands, one visible tooth gap.
- **Clothing:** mustard `#F2B544` raincoat, teal boots, always carries a small red notebook.
- **Personality:** asks the question the audience is thinking; overreacts physically; gets
  knocked over, launched, or covered in props.
- **Signature acting:** wind-up arms before running, full-body squash on impact, notebook
  flies out on surprise.

### 4.3 Cô Bút — the fact-checker (supporting)

- **Silhouette:** medium (6 heads high), square jaw, hair bun with one loose pencil, teal lab
  coat, square glasses, clipboard permanently in the left hand.
- **Clothing:** teal `#2EA9A1` coat, chalk shirt, plum skirt/trousers.
- **Personality:** pragmatic, interrupts with a red paper X, delivers the sourced correction.
- **Signature acting:** flat stare over glasses, red-X stamp (physical prop, not a text overlay),
  clipboard tap when a claim is confirmed.

### 4.4 Background cast library

Built from the same rig with palette/props swapped only:
`villager`, `barber`, `scientist`, `soldier`, `choir-singer`, `market-seller`, `child`,
`guard`, `dog (simple 4-leg rig)`. No new silhouette vocabulary; each has a fixed idle
pose and one signature gesture. Recurring extras get a name tag in the script only.

### 4.5 Proportion + continuity rules

- Khoai = 420 px tall in base SVG; Bé Xì = 240 px; Cô Bút = 360 px; dog = 150 px.
- Feet always sit on the same ground line for a given shot. Shadows are one flat ellipse
  `#24232B` at 12% opacity under feet/objects.
- Screen direction: Khoai faces screen-right, Bé Xì faces screen-left when they talk (180° line).
- Clothing colours and head shapes are locked. If a scene needs disguises, add a prop over the
  rig (hat, coat) — never redraw the character.
- Character SVG turnaround/ref sheets live in `animated-studio/assets/characters/*.svg`.

## 5. Expression guide

| Expression | Brows | Eyes | Mouth | Body |
|---|---|---|---|---|
| neutral | default | open 1.0 | closed slight | idle breathe |
| curious | one raised | look toward prop | slightly open | head tilt, hand to chin |
| surprised | both high | wide 1.3 | fully open | jump-back, arms out |
| scared | inner corners up | wide 1.4 | wide oval | lean away, knees bend |
| angry | inner corners down | narrow 0.6 | frown | shoulders forward, fist |
| happy/laugh | raised | squint 0.4 | smiling open | head back, shoulder bounce |
| sad/cry | outer corners up | squint + tear drops | frown | slump, hand over eyes |
| skeptical (Khoai) | one high one low | half-lid 0.5 | flat line | glasses slide, stare |
| smug (Cô Bút) | level | half-lid | small smile | clipboard tap |

Mouth shapes are reusable SVG paths: `closed`, `slight`, `open`, `wide`, `smile`, `frown`.
Speech uses those shapes switched by word timing — **no invented phoneme timestamps**:
derive syllable boundaries from the aligned `words[]` already produced by the local
aligner and cycle shapes deterministically over each word window.

## 6. Camera language

- Shot sizes: **wide** (whole environment + body), **medium** (waist up), **close-up** (head +
  shoulders), **insert** (prop only). Every change is motivated by story attention.
- Cut on action: a character starts a move in the wide and finishes it in the medium.
- Camera moves are *relative to the stage*: track/pan with the walking character, settle on
  reaction, push in only for a reveal. Zoom alone never counts as character animation.
- Three depth planes with per-plane parallax: far (0.35), mid (1.0), near (1.6).
- Hold for comedy: deadpan pause 8–14 frames after a punchline before the cut.
- Respect the 180° line; a switch is a deliberate cut with a neutral in-between shot.

## 7. Environment rules

Each scene chooses its environment from the story, never from a global theme:
`village`, `lab`, `kitchen`, `forest`, `office`, `choir-hall`, `dark-room`, `market`, `ship`.
Every environment has: a back plane, a mid plane with interaction surfaces (table, shelf,
door), and a near plane silhouette for depth. Environment motion is diegetic: steam, swaying
curtain, dust motes, flickering screen, leaves, clock pendulum.

## 8. Motion principles

- Every action has **anticipation → action → follow-through → settle**. No instantaneous
  pose changes except deliberate snap for comedy (which needs a 2-frame hold before).
- Walk cycle: 16 frames; run: 10 frames with airborne phase; jump: crouch 4 / launch 3 /
  arc 12 / land 4 with squash; fall: speed-increasing translate + limb flail.
- Breathing: 42-frame sine on torso scaleY 0.99–1.01; blink: 4 frames every ~104 frames,
  seeded per character so they never blink in sync.
- Gestures overlap speech; the pose changes at least once per 1–3 s during active narration.
- Object interaction uses the IK helper: the hand reaches a target, the object moves with the
  hand after the grip frame, then follows its own arc when released.
- No robotic easing: `spring()` with moderate damping for prop reactions, `EASE.out` for
  settle, `EASE.inOut` for camera moves.

## 9. Audio/visual contract

- Voice: local VieNeu "Hải Đăng" @1.05 + whisper-vi word alignment. Audio generated **before**
  final scene timing; scene durations follow measured clip durations.
- Subtitles are a paper strip with ink text; active word gets coral underline.
- SFX are physical: footstep on step, thock on object contact, paper on page turn, thud on
  landing. Silence is used for punchlines. No whoosh on every cut.
- Music optional; if used it is quiet under voice and stops for reveals.

## 10. Anti-pattern checklist (QA fails if any are present)

- [ ] A static picture held >3 s with only scale/translate.
- [ ] Character design changed between shots.
- [ ] Dark background used as the default stage.
- [ ] Mouth moving without aligned word timing.
- [ ] Object floating without a grip/release hand pose.
- [ ] Camera zoom standing in for acting.
- [ ] Dialogue invented but not labelled dramatized.
- [ ] A reference channel's character, logo, line style or joke reused.
