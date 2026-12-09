---
name: animated-story-producer
description: Build an original 2D animated Vietnamese storytelling episode with real rigged characters, physical acting, scene-based choreography, local-only voice and SFX, and frame-level QA. Use when the user asks for "animated storytelling", "cartoon explainer", "dramatized history animation", "character-led story", "what-if animation", a long-form 16:9 cartoon video, or an animation proof. Not for the vertical 100%-TSX Shorts track (make-short), fal video-model clips (make-ai-short), or paper collage (make-vox). Reads style-bible.md as the source of truth and defers TSX crash rules to vidtsx-2d-generator and SFX taste to suggest-sfx + brand §7.
---

# animated-story-producer — original 2D cartoon storytelling

Everything is a rigged SVG stage in Remotion: no slideshow, no one-image-per-beat, no
AI-generated character per scene, no dark default background. A scene is a sequence of
physical actions by characters and props, with a motivated camera. The recurring cast is
Khoai (host/narrator), Bé Xì and Cô Bút, defined in `style-bible.md`.

Run everything from the **repo root**. Python 3.10+, `ffmpeg`/`ffprobe`, Node 18+ and the
existing `remotion/node_modules` are required. **No API keys are used by this track.**

## Artifact contract

```
animated-studio/
  reference-analysis.md      competitor research (YouTube MCP), observations vs interpretations
  style-bible.md             SOURCE OF TRUTH — cast, palette, line art, camera, continuity
  research.md                sourced facts + explicit gaps
  source-ledger.json         id -> url/publisher/claims; conflicts marked
  topic-opportunities.md     ranked topic candidates
  scenes.schema.json         machine schema for scenes.json
  scenes.json                scene-by-scene choreography contract
  script.md                  cold open -> callback ending; no CTA
  dialogue.json              tagged dialogue, real word timings
  storyboard.md              shot plan + continuity notes
  sfx-plan.json              every cue anchored to a physical event
  motion-presets.json        action frame budgets, pivots, mouth shapes
  model-routing.md           verified free models, no silent paid switch
  assets/characters/*.svg    locked turnaround sheets
  proof/beats.json           VO contract (written back by the local TTS tool)
  proof/voice/               regenerated local voice + words.json        [gitignored]
  qa/animation-test-qa.md    actual rendered-frame verdict
  animation-test.mp4         the 12-15 s proof (gate before any full episode)
  tools/gen_local_foley.py   deterministic local SFX, no API
remotion/src/lib/cartoon/    reusable rig, camera, environments, props, scene player
remotion/src/shots/animation-proof/AnimationProof.tsx + vo.gen.ts
media/projects/animation-proof/   voice.wav + sfx/ (Remotion publicDir)
```

Shared kit lives in `remotion/src/lib/cartoon/` (do not put project-specific hacks there):
`rig/types.ts` (CAST), `rig/poses.ts` (20 actions + IK + speech mouths), `rig/Face.tsx`,
`rig/CartoonRig.tsx`, `scene/Camera.tsx`, `scene/Environment.tsx`, `scene/ScenePlayer.tsx`,
`props/Props.tsx`.

## Stage 1 — research before writing

Use the MCPs by responsibility: YouTube for competitor/format signals, EXA for source
discovery, TinyFish to read and cross-check source pages, Context7 for Remotion/React APIs,
Wikimedia/Image Search only for reference material. Do **not** call every MCP for every task.

Write `research.md` + `source-ledger.json` + `topic-opportunities.md`. Every claim gets a
source id. If sources conflict, say so and speak conservatively on screen. Nothing in
`reference-analysis.md` may be copied as artwork or dialogue.

## Stage 2 — story and script

Pick a format: ranked story, dramatized history, complete explainer, what-if, or
character-led. Structure: cold open → immediate curiosity → setup → character intro →
conflict/mystery → escalation → unexpected reveal → payoff → callback ending. Default pilot
is 4–6 min, 1920×1080 @30.

Write `script.md` and `dialogue.json`. Tag every invented character line `[dramatized]`.
Vietnamese narration must sound like a person talking to a friend, not a presenter reading
facts. Humour comes from situations and character contradictions, not memes.

## Stage 3 — scene choreography

Author `scenes.json` against `scenes.schema.json`. Every scene specifies: id, purpose,
location, starting positions, character actions (action/from/to/target/look/expression),
props (with grip or open timing), environment animation, camera keys, transition, sfx,
effects and duration. A scene with only a static image and a zoom is invalid.

Animation density: change a meaningful body/prop action roughly every 1–3 s during active
storytelling. Cut on action, use reaction shots, and leave deliberate silent holds for jokes.
Never default to a dark stage.

## Stage 4 — local voice first

```bash
python3 tools/gen_voice_vieneu.py --beats animated-studio/proof/beats.json \
  --emit-ts remotion/src/shots/animation-proof/vo.gen.ts
```

For a full episode, create its own `<episode>/beats.json` with `language: "vi"` and run the
same tool with that path. Voice is VieNeu "Hải Đăng" @1.05, aligned by faster-whisper
`language=vi`; it runs locally through `tools/voice_config.py` (paths may be overridden with
`SHORTS_TTS_SCRIPT` / `SHORTS_TTS_PYTHON`). **Never use ElevenLabs or any paid TTS.** Copy
the resulting `voice.wav` into `media/projects/<slug>/voice.wav`. Use real `end` and `words[]`
written back into beats.json for mouth shapes and captions; never invent word timestamps.

## Stage 5 — SFX

Generate action foley locally:

```bash
python3 animated-studio/tools/gen_local_foley.py
```

Write `sfx-plan.json`: each cue anchors to a physical event and a real frame/word time.
Footsteps on steps, impact on contact, cloth on gesture, paper on page. No whoosh on every
cut; silence for punchlines. Keep every cue under the voice. Reuse `media/library/sfx/`
clips where they fit; that catalog is already loudness-normalised.

## Stage 6 — render and QA

```bash
cd remotion && npm run gen
node scripts/frames.mjs AnimationProof 0,60,110,140,170,190,240,300,370,419 --scale=0.5
node scripts/render-all.mjs AnimationProof --scale=1
cd ..
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate \
  -show_entries format=duration,size -of default=noprint_wrappers=1 animated-studio/animation-test.mp4
```

Read the actual PNG frames. Check silhouette consistency, joint bends, mouth shape vs word
time, prop grip, camera continuity, subtitle safety, and the `style-bible.md` §10 anti-pattern
list. Measure inter-frame difference and audio levels; write `qa/animation-test-qa.md` with
numbers. **Do not claim QA passed without running these commands.**

## Stage 7 — full episode gate

Only after the animation proof passes visual review: extend `scenes.json` scene by scene,
write the generated episode module through the existing `video-builder`/registry convention
(`npm run gen`), render chapter by chapter, and QA again. Preserve every existing Shorts
project and video; this track never modifies them.

## Done =

- [ ] All research claims carry source ids; conflicts are stated.
- [ ] Cast and palette match `style-bible.md` with no reference-channel artwork.
- [ ] `scenes.json` validates against `scenes.schema.json`.
- [ ] Voice is local, generated before final timing, and word timings are real.
- [ ] Every body part is an independently transformed SVG group with a real pivot.
- [ ] At least 20 reusable actions exist in `rig/poses.ts`.
- [ ] SFX cues are physical and frame-anchored; no paid audio service used.
- [ ] Proof renders at 1920×1080, 14 s, with measured motion and audio.
- [ ] Frames were visually inspected; `qa/animation-test-qa.md` records a verdict.
- [ ] No existing skill, Shorts project or completed video was changed or deleted.
- [ ] No commit or push was made.
