# CLAUDE.md — claude-faceless-shorts-creator

A **faceless-shorts factory** driven by Claude Code. Three production tracks, one repo — the
right skill is picked automatically from the request:

| The user asks for… | Skill | Pixels come from | Projects live in |
|---|---|---|---|
| "make a short about X" (default) | `/make-short` | 100% TSX (Remotion animation) | `shorts/short-N-<niche>/` |
| "make an AI video short", "blue-man video" | `/make-ai-short` | a fal video model (locked recurring character) | `ai-shorts/<series>/` |
| "vox style / documentary / explainer short" | `/make-vox` | layered paper-collage (AI images + cutouts) | `vox-shorts/vox-N-<topic>/` |
| "animated story", "cartoon explainer", "animation proof" | `/animated-story-producer` | rigged SVG characters acting in real 16:9 scenes, local voice only | `animated-studio/` |

All three share the same backbone: a `beats.json` contract, voice with word-exact captions,
frame-by-frame QA at phone scale, library-first SFX (`/suggest-sfx`), optional music bed,
seamless frame-0==last-frame loops, no CTA outros. TSX crash rules live in
`/vidtsx-2d-generator`.

**Voice by language (hard rule):** English shorts use ElevenLabs (`gen_voice.py`). Every
**Vietnamese** short uses `tools/gen_voice_vieneu.py` — VieNeu-TTS preset **"Hải Đăng"** at speed
**1.05** with faster-whisper `language=vi` word alignment. Never use edge-tts
`vi-VN-HoaiMyNeural` (female voice was auditioned and rejected). The preset lives in
`tools/voice_config.py`; change it there once, not per project.

## Layout

```
tools/            Python tools: gen_voice (EN/ElevenLabs), gen_voice_vieneu (VI/Hải Đăng),
                  voice_config (single source of truth), gen_voice_local (legacy edge-tts),
                  gen_sfx, gen_music, mix_sfx, mix_music, gen_chords, gen_image, gen_clip,
                  bakeoff_clip, cutout, capture_web
remotion/         the Remotion project — src/lib/ (shared + niche kits incl. collage.tsx),
                  src/shots/{short-N, ai-N, vox-N}/
media/            Remotion's public root: library/ (reusable: sfx, music, logos)
                  + projects/<proj>/ (media for ONE video — incl. committed AI clips & layers)
shorts/           TSX shorts: script.md, beats.json, sfx-plan.json each
ai-shorts/        generative shorts: + character.json (LOCKED reference), shot sidecars, IDEAS.md
vox-shorts/       collage shorts: + DESIGN.md (the visual language — read before any vox work)
brand.md          the style contract every skill reads (palette, motion, safe areas, SFX taste)
IDEAS.md          the TSX-shorts idea bank + niche ranking
.claude/skills/   make-short, make-ai-short, make-vox, vidtsx-2d-generator, suggest-sfx,
                  animated-story-producer (new rig-driven long-form track; see animated-studio/)
```

## Conventions (hard rules)

- **Run everything from the repo root.** Tools resolve engine paths (media/library, catalogs)
  against their own location, but project paths (`shorts/...`) against the CWD.
- **Python:** any Python 3.10+ — the core pipeline is stdlib-only. Only vox layer production
  needs extras: `pip install pillow rembg` (cutout.py) and `pip install playwright &&
  playwright install chromium` (capture_web.py). `ffmpeg`/`ffprobe` and `node`/`npx` on PATH.
- **Vietnamese voice:** run `python3 tools/gen_voice_vieneu.py --beats <beats.json> --emit-ts
  ... --mux ...` from the repo root. It shells out to `a.py` with the `tts-env` interpreter
  (VieNeu lives there) and does whisper-vi word alignment itself; paths are in
  `tools/voice_config.py` and overridable with `SHORTS_TTS_SCRIPT` / `SHORTS_TTS_PYTHON`.
- **SFX from a title only:** after voice + render, `python3 tools/auto_sfx.py --beats
  <beats.json> --mix` writes `sfx-plan.json` and renders `<id>-sfx.mp4`. It picks a topic from
  the title, picks library clips, and anchors every cue to real beat/word times — no manual cue
  sheet needed. Hand-tune the plan only if the user asks.
- **API keys** live in `.env` at the repo root (copy `.env.example`). Never commit `.env`.
  ELEVENLABS_API_KEY = voice/SFX/music · FAL_KEY = AI clips + images · GEMINI_API_KEY = images.
- **Registry is generated:** after adding/renaming a shot, `cd remotion && npm run gen`
  (frames.mjs/render-all.mjs do NOT run it themselves).
- **Media rules:** `media/library/` is for CROSS-VIDEO reusable assets only (each with a
  catalog). Anything generated FOR ONE video (story frames, AI clips, collage layers) goes in
  `media/projects/<proj>/`, referenced as `staticFile('projects/<proj>/x')`. Reuse before you
  generate — check the catalogs first.
- **Real photo sourcing:** for photographic scenes, use the `wikimedia-image-search` MCP tool
  `wikimedia_search_images` with beat-specific English queries, per `/make-short` Stage 1.5.
  It only supplies images — the TTS/SFX/caption/Remotion workflow is unchanged. Record every
  asset's license + attribution in the project's existing `assets_manifest.json`.
- **Committed vs gitignored media:** AI-generated clips and collage layers in
  `media/projects/` ARE committed (paid, non-reproducible pixels). `*/voice/` and `*/output/`
  are gitignored everywhere (regenerable); `ai-shorts/*/shots/*.mp4` working copies too — the
  canonical clip lives in `media/projects/<name>/`.
- **Costs (ai-shorts only):** state the derived generation cost BEFORE spending it, and never
  regenerate a locked character from text (see /make-ai-short's iron rules).
- **QA is not optional:** render frames at phone scale and READ them before any full render.
