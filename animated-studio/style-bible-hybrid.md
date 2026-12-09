# style-bible-hybrid.md — Hybrid Whiteboard Documentary

Source of truth for `longform-sumerian-underworld-v3-hybrid`. It supersedes the earlier
cartoon-stage style bible for this episode only. 1920×1080, 30 fps, 720 s, warm paper canvas.

## Visual promise

One recognisable narrator guides the viewer through real historical material. The frame is a
teacher's desk, not a cinema: warm off-white paper, ink line work, honest museum objects that
have been edited to make a point, and diagrams that draw themselves. No dark stage by default,
no generic slideshow, no paid image or video generation.

## Canvas and safe areas

- Background `#FFF6E4`; alternate `#F6E9CF`; ink `#24232B`; chalk `#FDFDF7`; accents coral
  `#F06A5C`, mustard `#F2B544`, teal `#2EA9A1`.
- Narrator zone: left 56–416 px (18.75% of frame), top 148–848 px.
- Visual zone: x 454–1864, y 96–886 (73% of frame).
- Captions: paper strip at bottom 42 px, 4 px ink border; active word coral with underline.
- Chapter card: top 28 px above the visual zone, shown for the first 3.4 s of a chapter.

## The narrator

One original stickman/cartoon guide: round head, simple body and limbs, dark outlines, coral
apron, one raised eyebrow, dry and slightly sarcastic. Twelve reusable states: idle, blink,
talk, point, look, think, surprise, laugh, shrug, concerned, sad, excited. Breathing is a slow
sine, blinks are seeded by frame, mouth shapes cycle over measured word windows. The narrator
changes state at least once per narration line and disappears only for seven named full-screen
story moments. Lightweight SVG parts only — no puppet or rig system.

## Four visual modes

- **A — narrator + hero image.** One edited museum object or site on the right, with pan, crop,
  highlight, magnifier, arrow or label. The motion must carry the spoken point.
- **B — four-image collage.** A 2×2 grid of four genuinely relevant images, revealed
  progressively, each panel independently cropped and the discussed panel highlighted. The grid
  collapses back to a hero image when a single object needs closer reading.
- **C — whiteboard explainer.** Hand-drawn boxes, arrows, timelines, maps and comparison tables.
  Marks are drawn with `evolvePath` stroke animation, never plain fades. Every mark explains a
  relationship stated in the narration.
- **D — full-screen historical visual.** Reserved for major story moments. Layered image,
  gradient wash and title. Seven moments in this episode. Never the default for a whole act.

## Image contract

A sourced photograph is raw material, not a finished scene. Every asset has an `edit_plan`
and a `composition` in the manifest, an original URL, licence and attribution in
`asset-ledger.csv`. Originals are untouched. Derivatives are composed in Remotion together
with 2D graphics in one coherent frame. No raw-photo slideshow, no decorative stock, no
competitor frames, no NC/ND licences.

## Rhythm

Two visual beats per narration line (~4–5 s), changing when the spoken idea changes. A visual
may be held when the narrator is making a single sustained point; it must never be held with
only a zoom. Camera-like motion follows an explanation. No whoosh on every cut, no random
shake, no unmotivated zoom.

## Audio contract

English narration is generated first with free local Edge TTS (`en-US-AndrewMultilingualNeural`,
WordBoundary timing). Captions, mouth shapes, image changes, diagram reveals and SFX all use
those measured times. SFX are physical or atmospheric and anchored to actual word events;
narration stays dominant (SFX ≤ −18 dB, ducked under speech). Silence is allowed for gravity.
Music is optional and quiet. No generated modern mechanical sounds for ancient actions.

## QA gate

Render stills at phone-scale samples, read them, and reject: wrong image, wrong figure,
repeated unchanged image, unrelated panel in a grid, unreadable whiteboard, clipped text,
static narrator, random SFX, or SFX above the voice. `qa-report.md` records the verdict.
