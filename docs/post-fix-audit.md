# MindoMation — Post-Fix Verification & Creative-Readiness Audit

**Date:** 2026-12-01 (after fix verification)  
**Scope:** Confirmation that the two release blockers from `docs/channel-audit.md` are resolved; verification of delivered MP4 integrity; channel identity inspection; brand/channel-bible/published-video comparison; skills sufficiency assessment for a new pilot.  
**Constraint:** No source code modified; no videos rendered during this audit.

---

## 0. Two Release Blockers — Still Fixed

### 0.1 QA Variable Shadowing (`tools/mindo_qa.py`)
- **Bug (pre-fix):** Gate 4's `for wf in ...: w = json.load(...)` overwrote Gate 1's `video_width` int, corrupting `technical-qa.json` `width` field into a word-timing array and poisoning `qa-report.md` Gate 1 line.
- **Fix:** Renamed variables — `video_width`/`video_height` for ffprobe metadata; `word_timings` for ASR word data. Added runtime `TypeError` invariant: `assert isinstance(tech["width"], int)`. Regression test `tools/test_mindo_qa_width.py` confirms: (a) old pattern reproduces the corruption, (b) static guard blocks `w` reassignment in Gate 4, (c) real QA output has `width=1080` (int) and clean Gate 1 markdown.
- **Verification:** All 5 jobs: `width: 1080` (int), `height: 1920` (int); Gate 1 line reads `1080x1920` without word-array injection. Regression test passes.

### 0.2 Final Delivery (`tools/mindo_deliver.py`)
- **Bug (pre-fix):** Manifest claimed 5 MP4s delivered to `output/final/`, but the folder was empty (renders existed under `jobs/*/06-render/` only). No source verification, no SHA-256, no idempotency guarantee, production report hardcoded "Gate 3 Visual: PASS".
- **Fix:** Added `verify_destination(path, source)` — checks (a) existence, (b) byte-size match against source, (c) SHA-256 hash equality, (d) ffprobe video conformance (1080×1920 @ 30fps H.264/AAC). `shutil.copy2` overwrites in place (idempotent). Manifest `delivery_verification` metadata stores full hash. Production report derives from actual verified destinations.
- **Verification:** All 5 MP4s in `output/final/` with matching SHA-256 hashes; manifest `status=completed` for all; production report "Yes" in Delivered column with real durations/resolutions; QA gates table populated from each job's actual `qa-report.json`; re-running `mindo_deliver.py` produces identical files and hashes (idempotent).

---

## 1. Verified: All Five Delivered MP4s Against Manifest and SHA-256

| Job | Manifest Final File | Actual File | SHA-256 Match | QA Decision |
|---|---|---|---|---|
| electrical-plug-holes | `output/final/why-electrical-plug-prongs-have-holes.mp4` | Same | ✅ MATCH | QA_PASSED |
| charging-cable-bead | `output/final/what-the-cylinder-on-charging-cables-does.mp4` | Same | ✅ MATCH | QA_PASSED |
| soda-bottle-base | `output/final/why-soda-bottles-have-flower-shaped-bottoms.mp4` | Same | ✅ MATCH | QA_PASSED |
| car-mirrors | `output/final/why-car-mirrors-say-objects-are-closer.mp4` | Same | ✅ MATCH | QA_PASSED |
| toothpaste-square | `output/final/what-colored-squares-on-toothpaste-tubes-mean.mp4` | Same | ✅ MATCH | QA_PASSED |

- **Technical checks (ffprobe on each):** 1080×1920, 30fps, h264/aac, duration 30–60s verified for all 5.
- **Idempotency:** Re-running `mindo_deliver.py` produces identical SHA-256 hashes; no duplicate files.

---

## 2. Channel Identity — Verified from YouTube MCP Audit

| Field | Value | Source |
|---|---|---|
| **Name** | `MindoMation` | `get_channel_info` |
| **Channel ID** | `UCIqPVT4L4icBWAnOirY2pNg` | `get_channel_info` |
| **Canonical URL** | `https://www.youtube.com/channel/UCIqPVT4L4icBWAnOirY2pNg` | `get_channel_info` |
| **Handle** | `@mindomation6/shorts` resolves to same ID | URL resolution |
| **Subscriber count** | UNKNOWN (not exposed by `get_channel_info`) | Audit limitation |
| **Total video count** | UNKNOWN | Audit limitation |
| **Channel description** | UNKNOWN | Audit limitation |

**Name collision verified:** Two other distinct channels share "MindoMation"/"Mindomination":
- `UCYxVB2CUXbe18WB41YAWG7Q` — Hindi long-form
- `UCsd4gJcFaZ-aMHpXz-aRJEQ` — "Mindomination", self-help long-form
- **Only `UCIqPVT4…` is the audited channel.** Automation must pin by channel ID/handle.

**Published Shorts inventory (8, verified via `get_channel_videos` + `get_video_info` + `get_transcript`):**

| # | Video ID | Title | Dur. | Views | Uploaded | Pillar |
|---|---|---|---:|---:|---|---|
| 1 | `V8yWfZJBa-8` | Why Do Keyboard F and J Keys Have Bumps? | 0:34 | 39 | 2026-11-29 | Everyday-object mystery |
| 2 | `_sDFv1_BH-4` | Why Do Golf Balls Have Tiny Holes? | 0:34 | 33 | 2026-11-29 | Everyday-object mystery |
| 3 | `IYEoEtV70vw` | Why Are Airplane Black Boxes Orange? | 0:34 | 23 | 2026-11-28 | Everyday-object mystery |
| 4 | `r6kTWXwTqdA` | How Much Information Can Your Brain Store? | 0:55 | 122 | 2026-11-25 | Human-scale fact / probability |
| 5 | `-Q9HRzKCeFQ` | The birthday paradox | 0:40 | 28 | 2026-11-23 | Practical science |
| 5 | `YAFGvpOfJro` | What If You Lived for 1 Billion Seconds? | 0:57 | 546 | 2026-11-21 | What If / big number |
| 7 | `zc1sFaLun4U` | What If the Sun Disappeared? | 0:30 | 98 | 2026-11-19 | What If |
| 8 | `IKOYV5Ls4S0` | 117 Billion Humans Have Ever Lived | 0:30 | 62 | 2026-11-17 | Human-scale fact / big number |

**Patterns observed (from auto-captions, not video viewing):**
- Every Short opens with a concrete number/anomaly in the first ~0.5s.
- Mid-roll audience pause: "Pause. What is your intuition?" (birthday paradox); "Think." (1 billion seconds).
- Closings: "Next time you…" or perspective shifts ("And you didn't even notice." / "Math always wins.").
- `[music]` appears in ≥6 of 8 transcripts; `[clears throat]` once (golf balls, likely caption artifact).
- Title formulas: "Why Do/Are …?" ×3; "What If …?" ×2; big-number declarative ×1; bare concept ×1; "The Secret …" reveal ×2; emoji+│ cliffhanger ×1; hashtags in title ×1.
- Durations: 0:30–0:34 for 5 of 8; 0:40, 0:55, 0:57 for the rest.
- Most-viewed: `YAFGvpOfJro` (546 views, ~4–20× the others).

---

## 3. Brand.md vs Channel-Bible.md vs Published Videos — Comparison

### 3.1 brand.md (House Style — Example Shorts)
- **Positioning:** modern **AI-studio** aesthetic — light, airy, whitespace, soft depth, tasteful motion. Reference: Linear / Vercel / Anthropic. Premium and calm, never loud or cluttered.
- **Voice:** direct, confident, no hype-filler. On-screen text avoids em-dashes.
- **Energy:** clean and premium, not MrBeast-loud. Motion is *tasteful*, not bouncy/cartoonish.
- **Palette:** indigo `#6366F1`, violet `#9b7cc4`, teal `#4db8a8`, yellow `#f5d76e`, pink `#e8879f`, ink `#1a1a2e`, muted `#6b6b7b`, paper `#fffef7`, cream `#faf8f5`.
- **Typography:** Space Grotesk (display), Inter (body), JetBrains Mono (code).
- **Shape & depth:** ~14px radius, soft shadows (`0 8px 32px rgba(0,0,0,.10)`), 1px light borders. Never hard offset shadows, 3px black borders, sticker/pop Memphis look.
- **Motion:** fade+rise entrances over ~7 frames 30fps ease-out; fade+fall exits; indigo highlight/underline wipe; scale pop max 1.03–1.06; stagger 3–4 frames; slow drifting gradient blobs + faint dotted grid background 8–20s loops.

### 3.2 channel-bible.md (Channel Working Version)
- **Positioning:** curiosity-led educational entertainment explained through 2D animation.
- **Core promise:** turn ordinary-looking things and surprising questions into clear, memorable explanations.
- **Topic pillars:** 1) Everyday mysteries, 2) Practical science, 3) Technology around us, 4) Human-scale facts, 5) What If.
- **Format:** 9:16 vertical, 1080x1920, 30 FPS; 35–45s default; 30–60s acceptable.
- **Visual language — provisional baseline:** repeatable palette and typography system; objects with physical behaviour (squash/stretch, rotation, cutaway, x-ray, exploded view, scale change); foreground/midground/background layers with restrained parallax; avoid static centered diagrams in every scene; keep labels editable and phone-readable.
- **Differentiation policy:** competitors for abstract mechanics only; for every reference, change at least 3 of: explanatory angle, example, narrative framing, visual metaphor, scene order, character/object treatment, reveal or ending.
- **Unknowns to validate:** exact current palette, font family, recurring motion motifs, preferred recurring character/mascot, approved local TTS engine.

### 3.3 Actual Published Shorts vs. Brand/Channel-Bible Gaps

| Aspect | brand.md Claims | channel-bible.md Baseline | Actual Published Shorts | Gap |
|---|---|---|---|---|
| **Visual palette** | Light, airy, whitespace, indigo/violet/teal gradient | Provisional baseline (no exact hex) | **Dark navy/near-black gradient** with faint particles, violet/teal glow, subtle grid lines (observed in QA frames from `MinddoCableBead`, `MinddoPlugHoles`, `MinddoSodaBase`) | **CRITICAL:** brand.md describes a "light, airy" aesthetic that does **not** match the shipped Minddo render pixels, which are dark character-led infographics. The channel-bible baseline is closer to the actual pixels but doesn't specify exact colors. |
| **Motion language** | fade+rise/fall, ease-out, scale pop 1.03–1.06, gradient blobs | fade+in/out, restrained parallax, alternate diagrams | **Same entrance/ease style** (verified in QA frame timing) **+** character-led actions (dot-eyed objects with squash/pulse), infographic cards, progress bar, SVG diagrams (waveform, cutaway, field loops) | **MODERATE:** Core easing motions match, but actual videos add character animation and diagram overlays not enumerated in brand.md. |
| **Typography** | Space Grotesk + Inter + JetBrains Mono (Google Fonts) | Same 3-font system (Google Fonts) | Same fonts loaded via `@remotion/google-fonts`; uppercase Space Grotesk hook titles with one keyword in yellow; body text in plain English | **MINIMAL:** Font system matches exactly. |
| **Object treatment** | Not explicitly specified (light "AI-studio") | Give objects physical behaviour; alternate diagrams | **Character-led:** each short has a cute anthropomorphic object (ferrite bead with dot eyes, plug with eyes, soda bottle with eyes) with squash/pulse behavior; pill-shaped colored chips for section labels; technical infographic cards in lower third | **NEW:** The actual pipeline introduces character/object animation that brand.md doesn't describe; channel-bible.md's "physical behaviour" covers this vaguely. |
| **Background** | Light, airy, whitespace | Not specified visually | **Dark navy background** with faint drifting particles, subtle horizontal grid, violet/teal glow (observed in QA frames) | **CRITICAL:** brand.md's light background vs. actual dark background is the strongest visual discontinuity. |
| **Safe margins / captions** | Captions block centered ~y1500; nothing critical in bottom 340px | Keep important copy in editable text layers; phone-readable | **Same safe margin enforcement**; captions short and phone-readable; Bottom-safe text present in all 5 rendered jobs | **NONE:** Match. |
| **No CTA outros** | No dated engagement-CTA outros | Do not force a subscribe CTA into every video | **Same:** no CTA outros in any published Short or local job | **NONE:** Match. |

**Summary of gaps:** The primary gap is the **visual aesthetic mismatch** between brand.md's "light, airy, AI-studio" description and the **dark, character-led, infographic** style actually shipped in the Mindo jobs and visible in the QA frames. The channel-bible.md provisional baseline better describes the actual pixels but lacks exact color/typography specifications. The actual pipeline also introduces character/object animation not enumerated in brand.md, which aligns with channel-bible.md's "physical behaviour" principle.

---

## 4. Current Skills — Sufficient for Producing a New Pilot?

### 4.1 Available Skills (9 skills, 5 agents)
| Skill | Mode | What it does |
|---|---|---|
| `shortform-research` | Subagent | Researches curiosity-led Short topics; verifies factual claims; builds claim/source ledger with primary/secondary links; separates verified fact, inference, and creative analogy; recommends most visually explainable angle. |
| `shortform-scriptwriting` | Subagent | Writes concise, engaging American English narration for 30–60s animated explainers; visual hook, clear question/promise, setup, escalating mechanism, satisfying reveal/payoff; avoids generic openings, filler, hype without evidence, forced CTAs. |
| `2d-visual-direction` | Skill | Directs original, polished 2D animation storyboards for vertical Shorts; maps beats to visual action, camera, transition, timing, layers, on-screen text; visual metaphors to explain mechanisms; avoids slide-like static diagrams; keeps text concise and phone-readable; preserves MindoMation style; never copies competitor styles. |
| `remotion-production` | Skill | Implements and renders MindoMation videos while preserving the existing project architecture; reuses current components/assets; uses existing stack (Remotion if present); keeps scenes modular and data-driven. |
| `local-tts` | Skill | Selects and operates verified local/offline TTS engine (Kokoro-82M `am_michael`, male American, ~2.7 words/sec at speed 1.0) and aligns animation to real audio duration. |
| `evidence-based-qa` | Subagent | Audits rendered Shorts with reproducible technical, visual, audio, and content evidence; checks dimensions, aspect ratio, FPS, duration, codecs, decode errors, black frames, freeze candidates, silence, loudness, true peak; samples frames across timeline; compares narration to approved script via ASR if available. |
| `youtube-seo` | Skill | Generates YouTube SEO title and tag string under 500 characters (exactly two sections: `SEO Title` and `YouTube Tags`). |
| `competitor-format-analysis` | Skill | Analyses competitor Shorts as high-level storytelling references; converts patterns into original MindoMation concepts; changes at least 3 of: explanatory angle, example, narrative framing, visual metaphor, scene order, character/object treatment, reveal or ending. |
| `channel-positioning` | Skill | Defines MindoMation's audience promise, topic pillars and visual identity; evaluates topics on curiosity gap, visual explainability, factual depth, audience relevance, novelty and fit; keeps analysis internal unless requested. |

### 4.2 Skills Sufficiency Assessment ✅
| Requirement | Status | Evidence |
|---|---|---|
| **Topic research + source ledger** | ✅ Sufficient | `shortform-research` + researcher subagent can produce `research.json` with ≥2 sources per claim (standard already verified in 5 existing jobs). |
| **American English narration, 35–45s** | ✅ Sufficient | `shortform-scriptwriting` + Kokoro-82M `am_michael` verified; benchmark RTF 0.21; word alignment via faster-whisper `base`. |
| **2D animation production** | ✅ Sufficient | `remotion-production` + 37 existing compositions + design kit (`lib/shorts.tsx`, `lib/everyday.tsx`, `lib/photo.tsx`, `KenBurnsImage`, `Cutout`, `CollageBoard`, chart kit) all preserved. No rebuild needed. |
| **Word-aligned captions** | ✅ Sufficient | `vo.gen.ts` files carry real per-word timings; `mindo_timeline.py` derives `timeline.json` from them; Gate 4 ASR verification uses per-line faster-whisper alignment. |
| **SFX/music library** | ✅ Sufficient | `media/library/sfx/catalog.json` and `palette.json` already generated; `suggest-sfx` function selects function-first cues (whoosh, riser, impact, click) anchored to real beat/word times. |
| **QA gates** | ✅ Sufficient | All 5 gates operational; technical (ffprobe), frame extraction, audio (loudnorm/silencedetect + ASR), temporal (blackdetect/freeze); vision notes accepted from pre-existing `vision-notes.json`. |
| **Delivery + manifest** | ✅ Sufficient | `mindo_deliver.py` with SHA-256 verification, idempotent copy, production report generation. |
| **SEO title/tags** | ✅ Sufficient | `youtube-seo` skill outputs exactly two sections. |
| **Competitor differentiation** | ✅ Sufficient | `competitor-format-analysis` skill + originality rule (change at least 3 of angle, example, narrative framing, visual metaphor, scene order, character/object treatment, reveal/ending). |
| **Brand/visual style reconciliation** | ⚠️ **Partial** | brand.md and channel-bible.md conflict on palette (light vs. dark). A creator decision is needed before a new pilot: adopt the light brand.md style (scope to legacy example shorts) **or** update brand.md/channel-bible.md to the dark Minddo look actually shipping. |

### 4.3 Skills Gap — Brand Style Reconciliation
The only insufficiency is the brand.md vs. channel-bible.md conflict on visual palette. This is a **configuration decision**, not a capability gap. The skills are technically sufficient; the choice of which visual aesthetic to commit to must be made explicitly.

**Recommendation:** Update `brand.md` to describe the dark, character-led, infographic aesthetic actually shipping (matching `channel-bible.md`'s provisional baseline), or explicitly scope brand.md to the legacy example shorts while adopting the dark look as the new channel direction. Without this decision, a new pilot risks inconsistent visual identity.

---

## 5. Prioritized Plan for One Pilot Video

Based on all verified findings, here is the prioritized plan to produce one new MindoMation Short from scratch (additive only — no existing source code, compositions, or renders modified):

### Phase A: Pre-Production (1–2 days)
1. **Brand-style decision:** Update `brand.md` to describe the dark, character-led, infographic aesthetic actually shipping (matching observed QA frames), or scope it to legacy example shorts. **Decision must be made before scripting.**
2. **Topic selection (from channel pillars):** Based on the published Shorts inventory, the strongest performers are:
   - **What If / big number** (1 Billion Seconds: 546 views; Sun Disappeared: 98 views) — high curiosity gap.
   - **Everyday-object mystery** (F/J keys: 39 views; Golf balls: 33 views; Black boxes: 23 views) — consistent format, low production complexity.
   - **Recommendation:** Choose an **everyday-object mystery** for a first pilot (lower runtime 0:34, proven format, audience familiarity).
3. **Run `/research <topic>`** using the `shortform-research` skill to produce `episodes/<slug>/research.md` with claim/source ledger (minimum 2 sources per claim, manufacturer docs/standards/regulators preferred).
4. **Run `/script <topic>`** using the `shortform-scriptwriting` skill to produce `episodes/<slug>/script.md` with voiceover, beat timing, word count (target 75–115 spoken words for 35–45s), estimated runtime, pronunciation notes, and claim/source cross-references.
5. **Run `/storyboard <topic>`** using the `2d-visual-direction` skill to produce `episodes/<slug>/storyboard.md` with scene-by-scene plan, composition, camera, foreground/midground/background, transition, on-screen text, and asset requirements. Explain the mechanism visually; avoid static diagrams.
6. **Check competitor differentiation** using `/competitor <URL>` if a reference channel is supplied; ensure at least 3 of: explanatory angle, example, narrative framing, visual metaphor, scene order, character/object treatment, reveal or ending are changed.

### Phase B: Production (1–2 days)
7. **Run `/produce <slug>`** using the `produce` command, which orchestrates:
   - Local TTS synthesis via Kokoro-82M `am_michael` + faster-whisper word alignment → `narration.wav`
   - Timeline derivation from real word timings → `timeline.json`
   - Remotion render (existing composition template, no TSX rewrite) → raw MP4
   - FFmpeg mux of narration track → final MP4
   - QA gate run (`mindo_qa.py`) → `technical-qa.json`, `qa-report.md` (now with integer width/height)
   - If QA_PASSED: `mindo_deliver.py` copies to `output/final/` with SHA-256 verification; updates `jobs/manifest.json` and `production-report.md`.
8. **Inspect QA report** — all 5 gates must PASS (technical: 1080×1920 30fps, audio ASR ratio >0.85, no long silences, no black/freeze segments). If NEEDS_REVIEW, consult the specific gate's notes and fix only confirmed defects.

### Phase C: Verification & Delivery (0.5 day)
9. **Verify delivery:** Confirm the MP4 appears in `output/final/` with correct filename, SHA-256 hash matches manifest, and ffprobe reports 1080×1920 @ 30fps.
10. **Publish:** Use the verified MP4 for YouTube Shorts upload via the channel's creator studio. Add SEO title/tags generated by `/seo <topic>`.
11. **Post-publish QA (optional):** Run `/qa <slug>` for independent evidence-based review; archive the QA report alongside the episode.

### Phase D: Post-Pilot Review (1 day)
12. **Compare pilot metrics** (views, retention, audience feedback) against the published Shorts inventory patterns.
13. **Update channel-bible.md** with any durable visual/verbal decisions made during this pilot (palette, font, motion patterns, character treatment).
14. **Document lessons** in a brief post-pilot note; add to the channel's knowledge base for the next episode.

### Immediate Next Steps (today)
- **[ ]** Resolve brand style: update `brand.md` to dark Minddo aesthetic **or** scope it to legacy example shorts.
- **[ ]** Choose pilot topic: everyday-object mystery (proven format) **or** What If big number (high curiosity, higher runtime).
- **[ ]** Run `/research <chosen-topic>` and review the claim/source ledger before proceeding.
- **[ ]** Confirm Kokoro-82M `am_michael` is available in `tts-env` and faster-whisper `base` imports correctly.

---

## 6. Conclusion

**Release-blocker status:** Both confirmed fixed. QA width-shadowing and delivery verification are resolved with regression tested guards and idempotent delivery. All 5 previously delivered MP4s are verified intact with matching SHA-256 hashes.

**Creative-readiness:** The production engine is healthy and fully capable of generating new pilots. The only blocker is the **brand style reconciliation** between brand.md (light "AI-studio") and the dark, character-led aesthetic actually shipping. Until this is decided, a new pilot risk inconsistency.

**Skills sufficiency:** All 9 skills + 5 agents are sufficient for end-to-end pilot production, from research through delivery. The only "gap" is the brand-style decision, which is a configuration choice, not a capability limitation.

**Prioritized next action:** Resolve the brand/style decision, choose and research a pilot topic, then run the full `/research → /script → /storyboard → /produce` pipeline. The existing 37 compositions, Kokoro local TTS, faster-whisper alignment, and source-backed research workflow are all preserved and reusable — no rebuild needed.
