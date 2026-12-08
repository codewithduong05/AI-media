---
name: source-wikimedia-images
description: Source real, licensed images from Wikimedia Commons for a video's visual beats using the already-connected `wikimedia-image-search` MCP tool `wikimedia_search_images` — AFTER an explanation-first visual plan decides what each beat must show. Used automatically in the image-research phase of any short that needs real / educational / historical / scientific / documentary imagery: decide photograph vs diagram vs animation, write beat-specific English queries, vet titles/descriptions/licenses, download ORIGINAL files with tools/fetch_wikimedia_assets.py, validate them, and write assets_manifest.json for handoff to the existing Remotion pipeline. Image sourcing only — never replaces the project's TSX/video-model pixels, TTS, SFX, subtitles or editing system.
---

# source-wikimedia-images — explanation-first real-image sourcing

This is the **image-sourcing step of the existing video agents**, not a separate video
pipeline. It plugs into whichever track the entry point (`CLAUDE.md`) selected:
`make-vox` (real archival/scientific photos as collage layers), `make-short` (real stills
for otherwise-abstract beats), or `make-ai-short` (real reference/context stills — NEVER
for the locked character). Voice, captions, SFX, music and Remotion stay exactly as they are.

Run everything from the **repo root**. The MCP is already configured; do NOT edit
`opencode.jsonc` or any MCP config.

## The rule that outranks all others

**Every visual must explain the narration, not decorate it.** Search is the LAST step of
planning, not the first. For each beat, answer before touching the MCP:

> What should the viewer SEE, at this exact moment, to understand what the narrator is saying?

A photo of the general topic is not an answer. A close-up of the *actual object being
described* can be. A technical diagram or an animation is usually the answer when the
narrator explains a **mechanism** (layers, pressure, forces, light, flow, cause → effect).
A static photograph cannot explain how something works — build that in Remotion.

Production priority (use in this order; never skip ahead to save effort):

1. **Relevant real photograph** — only if it shows the exact subject the beat explains.
2. **Technical/scientific illustration or cross-section** — when internal structure matters
   more than appearance.
3. **Existing Remotion animation component** — when motion is necessary. Reuse the kit:
   `SketchArrow`/`LabelChip`/`CollageBoard` in `remotion/src/lib/collage.tsx`,
   `ChartFrame`/`Curve`/`Legend` in `chart.tsx`, `PressureGauge` in `ear-pop.tsx`,
   `Photon`/`GravityWave` in `sunlight.tsx`, `BrainCloud`/`PowerGauge` in `brain.tsx`,
   plus the shared primitives in `shorts.tsx` and the `vidtsx-2d-generator` rules.
4. **A new Remotion 2D explanatory scene** — when no real asset exists. Follow the existing
   1080×1920 canvas, typography, palette, frame-based animation and `<Sequence>` timing.

Wikimedia Commons is a source of **visual evidence and reference material**. It is NOT a
replacement for the animation system. "No suitable image" is a perfectly valid result —
build the diagram instead. Priority order of the whole production:
**educational explanation → visual relevance → factual/technical accuracy → clear visual
communication → visual variety → image quality → production efficiency.**

### Sourced images are raw material, not final scenes

Never drop a downloaded Wikimedia photo straight into a composition. Every selected image gets an
`edit_plan` chosen for visibility, storytelling or understanding — crop to the subject, background
removal / cutout, consistent color grade, lighting and contrast, depth and parallax, controlled
zoom / pan / tracking, mask reveal, animated outline, spotlight, foreground/background separation,
subtle dimensional shadow. Never apply an effect just for decoration, and preserve the important
scientific detail of the original. Keep the ORIGINAL file and its attribution intact; generate
edited derivatives inside the project asset workflow and reference those in TSX. Decide at sourcing
time how the photo and the explanatory graphic will share the frame (`composition` below) — photo
plus graphics is ONE scene, not two disconnected styles. See `brand.md` §6.

## The MCP tool (call the real tool — never simulate its results)

- Server: `wikimedia-image-search`
- Tool: `wikimedia_search_images`
- Parameters: `query` (required), `limit` (<=50), `offset`, `license` (`all` | `no_restrictions`),
  `include_thumbnails` (true | false).
- Use **English** search terms even for Vietnamese narrations. Search the exact object,
  mechanism, place or event being narrated — not the theme of the video.

Raw result shape (verified live 2026-11-24): `caption` (file title), `description`,
`descriptionurl` (a `Special:Redirect/page/...` link), `url` (**thumbnail** url containing
`/thumb/` and a `330px-` segment), `width`, `height`, `size`, `date`, `credit`, `artist`,
and `license: { name, usageTerms, url }`.

## Visual Explanation Engine (do this BEFORE searching)

For every visual beat, answer all seven questions:

1. What object, structure, process or phenomenon is being explained?
2. What information does the viewer need to understand?
3. What visual representation communicates that information most clearly?
4. Is a real photograph sufficient?
5. Would a technical illustration explain it better?
6. Does the scene require an animated diagram or simulation?
7. Can this be created with the existing Remotion skill?

Classify each beat into exactly one primary type:

| Type | Use when | Typical production method |
|---|---|---|
| **`photograph`** | Narration is about actual objects, places, organisms, equipment, experiments, historical events or physical environments | Wikimedia original showing the real thing |
| **`diagram`** | Internal structures, mechanical components, layers/materials, anatomy, hidden mechanisms, component relationships | Wikimedia technical diagram if one genuinely exists, otherwise Remotion SVG/`<Sequence>` graphic |
| **`microscopy`** | Cells, tissue, molecules, particles, material surfaces, scientific observations | Real microscopy/ lab imagery if available, otherwise a Remotion schematic |
| **`comparison`** | Before/after, normal vs abnormal, small vs large, different layers or conditions | Side-by-side layout, sequential transition, or a Remotion split/highlight |
| **`animation`** | How something works, why something happens, forces, pressure, light paths, motion, cause → effect | Remotion (arrows, motion paths, highlights, labels, simulation) — **do not search for a photo** |

The classification drives the `asset_source`: `wikimedia`, `existing_asset`, or
`remotion_graphic`. Only `wikimedia` beats go through the MCP and the downloader.

### Worked example — "why airplane windows have a small hole"

| Narration concept | Required visual | Type / source |
|---|---|---|
| Windows contain multiple layers | Technical cross-section exposing the panes | `diagram` — find a real one, else build in Remotion |
| The hole is in the inner/middle pane | Close-up showing its actual location | `photograph`/`diagram` — specific close-up, not a generic window |
| Cabin pressure differs from outside | Cabin vs exterior pressure comparison | `comparison` — gauges/labels in Remotion |
| Pressure balances through the opening | Animated airflow / equalization | `animation` — Remotion arrows, **no photo search** |
| The outer pane carries the load | Diagram highlighting the structural pane | `diagram` — component highlight |
| The hole manages moisture | Close-up or explanatory schematic | `photograph`/`animation`, only if the narration supports it |

Rejected for every beat above: a generic airplane in the sky, an airport photo, a random
cabin, or the same clouds/window photo repeated with different captions. Those establish
context at most; they explain nothing.

Query examples for the *real-world* beats (note: Wikimedia uses strict keyword matching —
long, diagram-style phrases usually return nothing, which is a signal to build the diagram,
not to substitute a generic airplane photo):

```text
aircraft passenger window cross section multiple panes
aircraft window bleed hole close up
aircraft cabin window inner middle outer pane diagram
aircraft cabin pressure differential illustration
aircraft window pressure equalization technical diagram
aircraft passenger window moisture condensation
```

Broader fallbacks for genuine real-object beats: `aircraft window`, `airplane window`,
`window view clouds`.

## Visual storyboard contract (extend the existing storyboard, don't fork it)

`script.md` + `beats.json` / `scenes.json` stay the single storyboard. The explanation
fields below are recorded **on the asset spec** and land in the canonical
`assets_manifest.json` next to the existing `beat`, `license_status`, `attribution` and
`status` fields (the downloader passes them through). `remotion_graphic` beats have no
manifest entry — document them in `script.md` and name the component in the shot.

```json
{
  "scene_id": "scene_04",
  "narration_segment": "Exact narration segment",
  "duration": 2.5,
  "explanation_goal": "What the viewer should understand",
  "visual_subject": "The exact object or mechanism",
  "visual_type": "photograph | diagram | microscopy | comparison | animation",
  "visual_description": "What must appear on screen",
  "visual_action": "What changes or moves during this scene",
  "search_query": "Specific Wikimedia search query",
  "asset_source": "wikimedia | existing_asset | remotion_graphic",
  "selected_asset": "Filled by the downloader after download, else null",
  "license_status": "Verified by the downloader (unrestricted | review | rejected)",
  "attribution": "Creator and attribution information",
  "explanation_reason": "Why this visual helps explain the narration",
  "edit_plan": "Crop to the subject, clinical grade, slow push-in, spotlight the region",
  "composition": "image+overlay | subject+supporting-graphic | split-comparison | layered-cinematic"
}
```

`composition` picks one layout from `brand.md` §6 / `vidtsx-2d-generator` "Photo + graphics
integration": overlay on the real object, subject plus a connected supporting graphic, a split
only for a genuine comparison, or layered cinematic depth. Never photo-left / unrelated-diagram-right.

A beat is complete only when its visual fulfills `explanation_goal` — assigning an image is
not completion. Target ~20–26 visual beats for a ~40–50s short and ~16–22 distinct real
assets where the narration supports them; these are planning guides, never quotas. Avoid
long runs of empty black, text-only, unchanged static, or repeated/decorative visuals.
Text supports the visual; it does not replace it. Reuse a visual only with a changed
explanatory focus (return to the same window to highlight a different layer, zoom in,
transition from photo to cross-section) — never display the unchanged image twice.

## Workflow (do this for every video that needs real imagery)

0. **Build the visual explanation plan first** (section above). No plan, no search.
1. **Read the final narration + storyboard** (`script.md`, `beats.json` / `scenes.json`).
2. **Break the narration into visual beats.** One beat = one visual subject; classify each
   and decide `asset_source` before searching. Mechanism beats go straight to Remotion.
3. **Name the exact subject of each real-image beat** in writing before searching.
4. **Write one specific query per subject** from step 3. Never one broad query for the video.
   Example for reflective road markings: `retroreflective road marking glass beads`,
   `road marking reflective beads microscopy`, `car headlights illuminating road markings at night`,
   `road marking glass beads close up`, `retroreflector light reflection diagram`.
5. **Call `wikimedia_search_images`** per subject. Start with `license: "no_restrictions"`,
   `include_thumbnails: true`, `limit: 5–10`. Use `offset` to paginate.
6. **Review results conservatively:** titles, `description`, `date`, `artist`, license. The
   `caption` is the file title — do NOT accept an image just because its filename matches.
   Compare candidates via the thumbnail composite when it is actually visible to you.
7. **Select only beats whose image genuinely matches the narration AND the explanation
   goal.** Poor results → rephrase and search again (`license: "all"` if needed) before
   giving up on a beat; if still unsuitable, build the Remotion graphic.
8. **Download ORIGINALS, not thumbnails** — pass the chosen raw results to the tool below.
9. **Validate** existence, HTTP 200, image content type, magic bytes and real dimensions;
   the tool does this and records any mismatch against the MCP-reported size.
10. **Hand off** asset paths + `assets_manifest.json` to the existing Remotion composition.

## Visual relevance + mandatory rejection

Evaluate every candidate against its assigned beat: does it show the required subject and
explain the concept? Is the relevant part clearly visible and technically consistent with the
research? Is it usable in a 9:16 composition, high enough resolution, and is its license
known? Will the viewer understand why it appears at this moment?

**Reject a visual sequence when:**

- A complex mechanism is explained only through unrelated photographs.
- A scene contains only text despite requiring a visual explanation.
- The same photograph is repeated without a meaningful transformation.
- An image is selected only because its title contains a keyword.
- A diagram does not accurately represent the explained structure.
- The visual does not correspond to the narration timing.

Also reject: generic skylines/landscapes/cabs unrelated to the exact explanation, decorative
backgrounds with no educational value, low-resolution thumbnails, misleading descriptions,
and images contradicting the narration. Prefer a smaller honest set over padding.

**Visual-verification honesty:** `include_thumbnails` may return a composite, but if the
current model cannot actually see/inspect that image, you MUST NOT claim visual verification.
Set the entry's `review` to `"metadata-only"`; mark anything uncertain `"manual"` and say so
in the final report. Only `"visually-verified"` is allowed after you truly looked at the pixels.

## License + attribution

- Prefer `license: "no_restrictions"` (CC0 / public domain). When results are thin, use
  `license: "all"` and read each item's `license.name` / `usageTerms` / `url` before using it.
- Never assume a Commons image is free. Reject `NonCommercial`/`NC` and `NoDerivatives`/`ND`
  for this edited-video workflow. `CC BY-SA` / ShareAlike is allowed only with full
  attribution and is flagged `review` in the manifest (it imposes share-alike terms).
- The downloader records, per asset: original file title, original file URL, Commons File
  page URL, `descriptionurl`, author/creator, exact license name, license URL, attribution
  text, downloaded filename, storyboard beat, dimensions, size, sha256, review status, plus
  any explanation-plan fields supplied in the spec.

### Canonical manifest (ONE per project, no second manifest)

`media/projects/<project>/assets_manifest.json` — assets in
`media/projects/<project>/images/`, exactly alongside the project's existing media.
This is the only real-image attribution manifest; SFX/music catalogs and
`remotion/src/shots.manifest.json` are different systems — do not duplicate them.

## Download + validate with the tool

Write a spec of CHOSEN results (the agent chooses; the tool never picks) and run:

```bash
python3 tools/fetch_wikimedia_assets.py <spec.json>
```

```json
{
  "project": "short-27-roadmarkings",
  "assets": [
    {
      "beat": "REVEAL 2 — glass beads close-up",
      "scene_id": "scene_04",
      "narration_segment": "The beads bounce light back to the driver",
      "explanation_goal": "Show the actual retroreflective beads, not just a road",
      "visual_subject": "Glass microspheres used in road markings",
      "visual_type": "microscopy",
      "visual_action": "Slow push-in on the bead layer",
      "search_query": "road marking glass beads microscopy",
      "asset_source": "wikimedia",
      "explanation_reason": "The beads are the mechanism the narrator is describing",
      "review": "metadata-only",
      "filename": "glass-microspheres.jpg",
      "result": {
        "caption": "Glass_microspheres",
        "description": "Glass microspheres (glass beads) used for road safety markings",
        "descriptionurl": "https://commons.wikimedia.org/wiki/Special:Redirect/page/6863615",
        "url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cd/Glass_microspheres.jpg/330px-Glass_microspheres.jpg?utm_source=commons.wikimedia.org",
        "width": 1352, "height": 1199, "artist": "Cjp24", "credit": "Own work",
        "license": {"name": "Public domain", "usageTerms": "Public domain", "url": ""}
      }
    }
  ]
}
```

The tool derives the ORIGINAL url from the thumbnail (`/thumb/` + `NNNpx-` stripped, keeping
`/wikipedia/`), the canonical File page from the title plus extension, and a plain-text
attribution from `artist`/`credit`. It dedupes by URL and sha256 (a colliding filename gets a
`-2` suffix, never an overwrite), refuses NC/ND unless `--allow-restricted`, records failures
instead of silently substituting an image, and exits non-zero (2) when anything failed/rejected.
`--force` re-downloads. Override any derived field per asset (`original_file_url`,
`file_page_url`, `license_name`, `author`, `title`, `attribution`) when metadata is wrong.
Explanation fields are optional and pass through unchanged; `selected_asset` is filled with
the downloaded path on success.

If `upload.wikimedia.org` is unavailable/rate-limited (HTTP 429 happens), the tool falls back
to the MCP's OWN thumbnail url widened to full resolution — the same image, recorded as
`download_source: "thumbnail-fallback"` with `download_url_used` and `download_note`; a size
difference from MCP-reported dimensions is recorded in `dimension_note`. This is NOT an
unrelated substitute and must be reported. A true failure is still recorded with
`status: "failed"` and `download_error` — report it and re-search, never auto-replace.

## Handoff to the existing Remotion pipeline

- Reference committed files as `staticFile('projects/<project>/images/<file>')` using the
  project's existing `<Img>`/`<OffthreadVideo>` + `<Sequence>` pattern (see `vidtsx-2d-generator`
  for the frame-based hard rules). For `make-vox` these become `Cutout`/`ArchivalPhoto`
  layers under `CollageBoard`; for `make-short` they are stills on the persistent canvas.
  Place the image with intent: full-frame only when the frame *is* the evidence; otherwise
  position it beside a diagram, crop/zoom to the relevant part, or highlight it — never just
  paste it behind a text block.
- Mechanism beats built in Remotion reuse the existing kits (arrows, gauges, charts, chips,
  `SketchArrow`, `CollageBoard`); they are never replaced by sourced photos.
- Assets land in `media/projects/<project>/images/` (committed — paid/irreplaceable pixels
  belong in the repo; only `voice/` and `output/` are gitignored). Keep `assets_manifest.json`
  beside them. Keep each original untouched; write edited derivatives (cutouts, graded/cropped
  versions) into the same project asset folder with descriptive names and record the derivative
  path on the asset entry (`edited_asset`). Attribution follows the asset even when only a
  derivative is rendered.
- Then continue with the track's normal stages: QA frames at phone scale → voice
  (`gen_voice.py` / `gen_voice_vieneu.py`) → `auto_sfx.py` → optional music. This skill never
  changes those stages.

## Fallback ladder (use only what the current task needs)

1. **Wikimedia Commons MCP** — educational / historical / scientific / documentary images.
2. **`image-search` MCP** — when Commons has no suitable result.
3. **Exa / TinyFish** — research and source discovery.
4. **Playwright MCP** — browser-based visual research when necessary.

Playwright screenshots and Google Images thumbnails are RESEARCH REFERENCES only, never
production assets. Do not call every MCP for every scene. For concepts better explained by
motion, stop searching and use Remotion.

## Final visual quality gate (run before the track's own QA)

Walk the whole timeline beat by beat and check:

1. Does this scene illustrate the exact narration at this moment?
2. Can a viewer tell what the image/graphic is demonstrating?
3. Does it show the important object or mechanism (not just the general topic)?
4. Would a diagram or animation explain the concept more clearly? If yes, replace the photo.
5. Is any visual repeated unnecessarily or left unchanged across beats?
6. Is every scene visually meaningful rather than merely decorative?
7. Is there an appropriate visual throughout the narration (no dead black/text-only runs)?
8. Are transitions visually logical (context photo → cross-section → animation)?
9. Are all factual annotations consistent with `research.md` / verified sources?
10. Does each manifest entry carry its explanation fields and full attribution?

Apply the mandatory rejection conditions above. When a scene fails, **fix the visual itself**
— do not simply add more images.

## Done =

Every beat has a specific matched subject AND a recorded explanation goal · mechanism beats use
Remotion, not generic photos · beat-specific Wikimedia queries (not one broad one) · originals
downloaded and validated · NC/ND rejected · canonical `assets_manifest.json` with full
attribution and explanation fields for every asset · every image has an `edit_plan` and a
`composition`, with originals preserved and edited derivatives recorded · failed items re-searched
or reported · uncertain items flagged `manual` / `metadata-only` · final visual quality gate
passed (`brand.md` §6) · asset paths passed into the unchanged Remotion/TTS/SFX/subtitle workflow.
