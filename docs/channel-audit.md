# MindoMation — Channel & Project Audit

**Date:** 2026-12-01
**Scope:** Public channel `https://www.youtube.com/@mindomation6/shorts` (channel ID `UCIqPVT4L4icBWAnOirY2pNg`) and the current repository at the repo root.
**Method:** YouTube MCP tools (`get_channel_info`, `get_channel_videos`, `get_video_info`, `get_transcript`, `get_comments`, `search_videos`, `search_channel_transcripts`) plus direct filesystem inspection, `ffprobe`, and sampled QA frames. **No video was watched and no audio was listened to in this audit.** Transcripts are auto-caption text returned by the tool, not a verified human transcript.
**Instruction:** Do not change source code during this audit. This document is the only file created.

---

## 0. Confidence legend

| Tag | Meaning |
|---|---|
| **[OBSERVED — TOOL]** | Returned verbatim by a named tool call in this session. |
| **[PROJECT EVIDENCE]** | Read from a file in this repository; not a claim about the live channel. |
| **[INFERENCE]** | A conclusion drawn from observed data; explicitly not a direct observation. |
| **[HYPOTHESIS]** | Speculative; requires creator or further data to confirm. |
| **[UNKNOWN / PENDING]** | Could not be determined; do not assert. |

---

## 1. Tool access status (exact)

YouTube access was **not blocked**. The Shorts tab, per-video metadata, and auto-captions were reachable.

| Call | Status | Notes |
|---|---|---|
| `get_channel_info("@mindomation6/shorts")` and `@mindomation6` | SUCCESS | Returns only `{id, name, url}`. |
| `get_channel_videos(channel="…/shorts", limit=30/100, sort=date/popular)` | SUCCESS | Returns exactly **8** Shorts in both sorts. This may be a tool cap; **do not claim the channel has exactly 8 Shorts**. |
| `get_channel_videos(channel="UCIqPVT4…")` | FAILED | `ERROR: [youtube:tab] @UCIqPVT4…: Unable to download API page: HTTP Error 404`. The tool needs a handle, not a raw ID. |
| `get_video_info` (8 Shorts, sequential) | SUCCESS | Durations, dates, views, some likes/descriptions/tags. A batched `Promise.all` call returned only one result — use sequential calls. |
| `get_transcript` (all 8 Shorts, by bare video ID) | SUCCESS | Timestamped auto-caption text. Note: `video_url="https://…/shorts/<id>"` FAILED with "Could not extract video ID"; bare ID works. |
| `get_comments` (4 Shorts + Shorts-URL form, limit 30) | SUCCESS but EMPTY (`[]`) | A control video (`dQw4w9WgXcQ`) returned 10 comments, so the tool works. **Cause of empty results is unknown** (comments disabled / none / tool limitation). |
| `search_videos("MindoMation")` | SUCCESS | Reveals multiple unrelated channels sharing the name (see §2). |
| `search_channel_transcripts(query="animation")` | SUCCESS | `No matches found` across the 8 videos. |
| Main tab `get_channel_videos("@mindomation6")` | SUCCESS | 1 long video, not a Short. |

**Filesystem/tooling:** `ffprobe`, `ffmpeg`, Node 22.18.0, npm 11.5.1, Python 3.12.11 available. `tts-env` Python has `kokoro` + `faster_whisper` importable (verified). YouTube MCP now connected after the protocol fix (`protocol: "2026-07-28"` in the global OpenCode MCP config).

---

## 2. Verified channel identity

- **[OBSERVED — TOOL]** Name: `MindoMation`. Channel ID: `UCIqPVT4L4icBWAnOirY2pNg`. Canonical URL returned: `https://www.youtube.com/channel/UCIqPVT4L4icBWAnOirY2pNg`. The `/@mindomation6/shorts` URL resolves to the same ID.
- **[UNKNOWN / PENDING]** Subscriber count, total video count, joined date, channel description, banner, avatar, canonical handle field, country: `get_channel_info` exposes only `id`, `name`, `url`.
- **[OBSERVED — TOOL]** Name collision: two other channels appear for the search term "MindoMation"/"Mindomination":
  - `UCYxVB2CUXbe18WB41YAWG7Q` — Hindi long-form (e.g. "Smart Meter कैसे काम करता है?").
  - `UCsd4gJcFaZ-aMHpXz-aRJEQ` — "Mindomination", self-help long-form.
  Only `UCIqPVT4…` is the audited channel. Any future automation must pin by channel ID/handle, not by display name.

---

## 3. Published Shorts — verified inventory

All rows: **[OBSERVED — TOOL]** via `get_channel_videos` + `get_video_info` + `get_transcript`. Order is newest first.

| # | Video ID | Title | Dur. | Views | Uploaded | Likes | Local script match (by narration) |
|---|---|---|---:|---:|---|---:|---|
| 1 | `V8yWfZJBa-8` | Why Do Keyboard F and J Keys Have Bumps? The Secret of Touch Typing | 0:34 | 39 | 2026-11-29 | — | `short-29` (verbatim opening + lines) |
| 2 | `_sDFv1_BH-4` | Why Do Golf Balls Have Tiny Holes? | 0:34 | 33 | 2026-11-29 | — | `short-28` |
| 3 | `IYEoEtV70vw` | Why Are Airplane Black Boxes Orange? The Secret Behind Flight Recorders | 0:34 | 23 | 2026-11-28 | — | `short-27` |
| 4 | `r6kTWXwTqdA` | How Much Information Can Your Brain Store? #didyouknow #animatedfacts | 0:55 | 122 | 2026-11-25 | 1 | `short-20` / `short-26` |
| 5 | `-Q9HRzKCeFQ` | The birthday paradox | 0:40 | 28 | 2026-11-23 | — | `short-22` |
| 6 | `YAFGvpOfJro` | What If You Lived for 1 Billion Seconds? | 0:57 | 546 | 2026-11-21 | 3 | `short-14` |
| 7 | `zc1sFaLun4U` | What If the Sun Disappeared? 🌞 \| 8 Minutes Before Earth Goes Dark! | 0:30 | 98 | 2026-11-19 | 2 | `short-15` |
| 8 | `IKOYV5Ls4S0` | 117 Billion Humans Have Ever Lived — Only 8 Billion Are Alive | 0:30 | 62 | 2026-11-17 | 1 | `short-13` |

Additional **[OBSERVED — TOOL]**: the main tab has one long video, `YLus_BzvsVA` "How Do Seeds Know Which Way Is Up?" (5:29, 1 view, uploaded 2026-11-25-ish). No other long videos were returned.

- **[OBSERVED — TOOL]** Most-viewed Short is `YAFGvpOfJro` (546 views), roughly 4–20× the others (23–122). Single-point observation; not a trend.
- **[INFERENCE]** All 8 published Shorts have narration that matches local `short-N` compositions in this repo — the live channel is being fed from this repository's older TSX track. The five newer `minddo-*` everyday-mystery jobs (plug holes, cable bead, soda base, car mirrors, toothpaste square) have **not** appeared in the sampled 8 uploads as of 2026-12-01.
- **[UNKNOWN / PENDING]** Whether more Shorts exist beyond the 8 returned; thumbnails; exact title-upload mapping beyond the tool output.

---

## 4. Narration / content patterns (from auto-captions only — no audio listened to)

**[OBSERVED — TOOL]** All 8 transcripts open with a concrete number, anomaly, or contradiction in the first ~0.5s:

- "1 billion seconds." / "That's 31.7 years."
- "The sun you see is eight minutes in the past."
- "117 billion humans have ever been born. Only 8 billion of them are alive right now."
- "One golf ball beats the other by hundreds of feet, and the winner has 300 holes."
- "Your hands do the same tiny thing every time you type."
- "In a room of just 23 people…"
- "Your brain is more incredible than you think."

**[OBSERVED — TOOL]** Mid-roll explicit audience pause: "Pause. What is your intuition?" (birthday paradox, ~0:11); "Think." (1 billion seconds, ~0:14).

**[OBSERVED — TOOL]** Closing moves: "Next time you…" (F/J keys, golf balls, black boxes) or perspective shifts ("And you didn't even notice." / "And you are right now." / "Math always wins.").

**[OBSERVED — TOOL]** `[music]` appears in at least 6 of 8 transcripts. `[clears throat]` appears once (golf balls, ~0:23) — likely an auto-caption artifact, **not** verified intentional sound design.

**[OBSERVED — TOOL]** Title formulas: "Why Do/Are …?" ×3; "What If …?" ×2; big-number declarative with em-dash ×1; bare concept label ×1; "The Secret …" reveal suffix ×2; emoji + `|` cliffhanger ×1; hashtags in title ×1.

**[OBSERVED — TOOL]** Durations: 0:30–0:34 for 5 of 8; 0:40, 0:55, 0:57 for the rest. The two longest are the "big number" What-If/human-scale topics.

**[UNKNOWN / PENDING]** Voice timbre/accent/gender, TTS vs human, pronunciation quality, music character, SFX design, loudness/LUFS, true peak, whether captions are burned in, and the accuracy of the factual numbers spoken. `[music]` confirms an audio element exists but nothing about its character or level.

---

## 5. Topic clusters (from titles + captions, not from watching)

**[INFERENCE from OBSERVED titles/captions]**

| Pillar (from `docs/channel-bible.md`) | Published Shorts | Count |
|---|---|---:|
| Everyday-object mysteries | F/J bumps, golf dimples, black boxes orange | 3 |
| Practical science | Birthday paradox (probability) | 1 |
| Technology around us | 0 verified in this batch | 0 |
| Human-scale facts | Brain storage, 117B humans ever lived | 2 |
| What If | 1 billion seconds, Sun disappeared | 2 |
| Other (long-form) | How Do Seeds Know Which Way Is Up? (5:29) | 1 |

**[HYPOTHESIS]** The three newest uploads (Nov 28–29) are all everyday-object mysteries at 0:34, whereas Nov 17–25 mixes What If / human-scale at 0:30–0:57. This could indicate a format pivot toward everyday-object mysteries — but 8 videos over 13 days is insufficient to claim a strategy change. The five new `minddo-*` jobs in this repo (all everyday-object mysteries, 44–45s) are consistent with that hypothesis but not yet evidence of it on the channel.

---

## 6. Prior project evidence — current production architecture

All items in this section are **[PROJECT EVIDENCE]**, not claims about the live channel.

### 6.1 Stack (verified by file reads and `ffprobe`)
- **Remotion 4.0.486**, React 18.3.1, `@remotion/{bundler,cli,renderer,google-fonts,paths,shapes}`, `chroma-js`, `lucide-react`. One `package.json`, at `remotion/`. Scripts: `gen`, `studio`, `render`, `still`. `node_modules` present.
- `remotion.config.ts`: public dir `../media`; JPEG stills; overwrite on; concurrency auto.
- `src/Root.tsx` maps every entry in generated `registry.gen.tsx` to a `<Composition>`; `shots.manifest.json` lists **37 shots**, all 1080×1920 @ 30fps. Duration range 30–60s; the five newest `minddo-*` jobs are 44–45s.
- Public media root `media/` with `library/{sfx,music}/` catalogs and per-video `projects/`.

### 6.2 House style actually shipped in this repo (sampled QA frames)
Direct visual inspection of `remotion/out/qa/MinddoCableBead-f0000.png`, `-f0600.png`, `MinddoPlugHoles-f0000.png`, `MinddoSodaBase-f0360.png`:
- **Dark navy/near-black gradient background** with faint drifting particles, subtle horizontal grid lines, and a violet/teal glow — **not** the "paper/cream light" surface described in `brand.md` §2 for the older example shorts.
- **Big centered hook title** at top: uppercase Space Grotesk, white with one keyword in warm yellow (`#f5d76e`); a small uppercase violet kicker above ("A TINY NOISE TRAP").
- **A cute object character with two dot eyes** ("Eyes" from `lib/everyday.tsx`): the ferrite bead, the plug, the soda bottle all get anthropomorphic eyes and squash/pulse behavior.
- **Pill-shaped colored chips** for section labels ("NOISE TRAP", "CERAMIC NOISE TRAP", "CARBONATION PRESSURE") in violet / yellow / red.
- **Technical infographic cards** in the lower third: dark rounded panels with a mono label + plain-English caption ("THE FILTER / Ferrite bead / choke", "INSIDE PRESSURE / Pushes on every square inch"), plus SVG diagrams — waveform, cutaway, field loops, arrows.
- **Progress bar** along the very top edge (thin yellow segment).
- All critical text sits within safe margins; captions are short and phone-readable.
- **[INFERENCE]** This dark, character-led, infographic-card look is the current MindoMation visual language **as implemented in the repo**. It differs from both `brand.md` (light "AI-studio" aesthetic) and the provisional baseline in `docs/channel-bible.md` ("dark/gradient environments, centrally staged objects, bold captions" — closer to what is actually rendered). The channel-bible baseline is the better match to shipped pixels; `brand.md` is stale for this track.

### 6.3 Fonts (verified in `remotion/src/fonts.ts`)
Space Grotesk (display), Inter (body, includes Vietnamese subset), JetBrains Mono (code/stats), Spectral + SourceSerif4 (vox), BeVietnamPro (Vietnamese display). All via `@remotion/google-fonts`. No local font files to install.

### 6.4 TTS (verified)
- `tools/gen_voice_mindo.py`: **Kokoro-82M** (`hexgrad/Kokoro-82M`, Apache-2.0), local/inference-offline after one-time weight cache, faster-whisper `base` word alignment. Verified importable in `tts-env`.
- `jobs/TTS-BENCHMARK.md`: Kokoro `am_michael` (male American) chosen as the series voice; ~2.7 words/sec at speed 1.0; RTF 0.21; no paid API. Edge TTS `en-US-AndrewMultilingualNeural` benchmarked as a **network-dependent reference only**, explicitly not offline.
- `tools/voice_config.py`: separate Vietnamese preset "Hải Đăng" / VieNeu-TTS / speed 1.05 for VI shorts (not used by the English Minddo jobs).
- **[PROJECT EVIDENCE]** `vo.gen.ts` files carry real per-word timings; `mindo_timeline.py` derives `timeline.json` from them. Do not fabricate new timings.

### 6.5 Production pipeline (verified in `tools/` and `jobs/`)
`mindo_scripts.py` → `gen_voice_mindo.py` → `mindo_timeline.py` → `mindo_render.py` (Remotion render + FFmpeg mux AAC 192k) → `mindo_qa.py` (ffprobe, frame extraction/contact sheet, loudnorm/silencedetect, local ASR vs script, blackdetect/freeze) → `mindo_deliver.py`. `jobs/manifest.json` marks all five `minddo-*` jobs `completed` / `research: verified` / `QA_PASSED`.

### 6.6 Verified technical properties of a rendered job
`ffprobe jobs/charging-cable-bead/06-render/MinddoCableBead.mp4`:
`h264 1080x1920 30/1 fps` + `aac` audio, duration `45.000000s`, size `6,426,430` bytes. Matches the 1080×1920 @ 30fps brief.

---

## 7. Gaps and defects found

### 7.1 Delivery gap — **[PROJECT EVIDENCE — VERIFIED DEFECT]**
`jobs/manifest.json` and `output/final/production-report.md` both state five final MP4s were "Delivered: Yes" under `output/final/`. Actual contents of `output/final/`: only `.DS_Store` and `production-report.md` — **all five MP4s are missing**. The playable renders do exist at `jobs/<job>/06-render/*.mp4` and `remotion/out/*.mp4`. Either run `mindo_deliver.py` / copy them, or correct the manifest and report. No source was modified during this audit.

### 7.2 QA artifact defect — **[PROJECT EVIDENCE — VERIFIED DEFECT]**
In `jobs/charging-cable-bead/07-qa/technical-qa.json`, the `width` field contains an array of word-timing objects (`{"w":"No","start":0.0,…}`) instead of the integer `1080`; `height` is correctly `1920`. The same word array is spliced into `qa-report.md` Gate 1 as `[{...}x1920, 30.0fps …]`. This appears to be a variable-shadowing bug in `tools/mindo_qa.py` (a whisper `words` list assigned to `width`). Other jobs likely share it. The underlying video is fine (§6.6), but the documented evidence is corrupted and should be regenerated after fixing the tool. This audit did **not** change the tool.

### 7.3 Brand-contract conflict — **[PROJECT EVIDENCE / INFERENCE]**
`brand.md` describes a light, airy, paper/cream "Linear/Vercel/Anthropic" aesthetic; the shipped Minddo QA frames are dark, character-led, and infographic-heavy. `docs/channel-bible.md`'s provisional baseline matches the pixels better. Recommend reconciling: either scope `brand.md` to the older example shorts or update it to the dark Minddo look, and record which track owns which style. Do not silently let two style contracts contradict each other.

### 7.4 Live channel unknowns — **[UNKNOWN / PENDING]**
Exact current palette, font family, recurring motion motifs, mascot policy, burned-in caption styling, voice identity, music/SFX mix, retention/CTR, audience demographics, comments, and whether the everyday-object pivot is deliberate. Also pending: a creator-supplied competitor channel URL (no competitor study was requested here; `/competitor <URL>` remains available).

### 7.5 Factual verification — **[UNKNOWN / PENDING]**
The numbers spoken in published Shorts (3,400 G, 12.5 TB, 2.5 PB, 13:1, 31.7 years, etc.) were returned as transcript text only and were **not** independently fact-checked here. The five `minddo-*` jobs do have source-backed `research.json` ledgers (manufacturer papers, eCFR, etc.) — that standard should be applied to future episodes.

---

## 8. Recommendations (no code changed)

1. **Resolve delivery mismatch first.** Run the existing delivery step to place the five rendered MP4s in `output/final/`, or update `jobs/manifest.json` + `production-report.md` to point at `jobs/*/06-render/`. This is the only release-blocking defect found.
2. **Fix and regenerate QA artifacts.** Correct the `width` variable in `tools/mindo_qa.py`, then re-run `mindo_qa.py` for all five jobs so `technical-qa.json` and `qa-report.md` carry truthful measurements. Add a gate that asserts `width == 1080` before `PASS`.
3. **Reconcile the style contract.** Update `brand.md` and/or `docs/channel-bible.md` so one authoritative visual spec describes the dark, character-led Minddo look actually shipping; keep the light style explicitly scoped to the legacy example shorts if it is still wanted.
4. **Validate the live visual identity.** The channel-audit cannot see frames. Supply 3–5 recent exported MP4s (or screenshots) from the channel, or re-run this audit with a tool that exposes thumbnails/frames, before declaring the palette/typography/motion "verified."
5. **Pin the channel identity** in any future automation to `UCIqPVT4L4icBWAnOirY2pNg` / `@mindomation6` — display-name search returns unrelated channels.
6. **Confirm the format pivot with the creator.** If everyday-object mysteries at ~44s are the new direction, make it a durable channel-bible decision; keep What If / human-scale as secondary pillars rather than dropping them.
7. **Keep the research-ledger standard** from `jobs/*/01-research/research.json` for every new episode; never promote a transcript number to a verified fact without a source.
8. **Do not rebuild the stack.** The repo is a mature working factory (§6). Preserve Remotion, the design kit, Kokoro local TTS, and the `jobs/` orchestration; all fixes above are additive or corrective.

---

## 9. Audit verdict

| Area | Status | Evidence |
|---|---|---|
| Channel reachability | **PASS** | YouTube MCP returned channel info, 8 Shorts, metadata, transcripts. |
| Channel visual identity | **NEEDS_REVIEW** | No frames/thumbnails accessible; live palette/fonts/motion unverified. |
| Local visual identity | **PASS (sampled)** | Four QA frames directly inspected; consistent dark character-led system. |
| Technical render integrity (sample) | **PASS** | ffprobe on `MinddoCableBead.mp4`: 1080×1920, 30fps, h264/aac, 45s. |
| Delivery completeness | **FAIL** | Five MP4s claimed delivered but absent from `output/final/`. |
| QA artifact integrity | **FAIL** | `width` field corrupted with word-timing data in at least one QA report. |
| Factual integrity of published claims | **NEEDS_REVIEW** | Transcript numbers not independently checked in this audit. |
| Audience response data | **NEEDS_REVIEW** | `get_comments` empty for sampled videos; cause unknown. |

**Overall: NEEDS_REVIEW** — the production engine is healthy, but delivery and QA-documentation defects must be fixed before this project can be called release-ready. No source code was changed during this audit; only `docs/channel-audit.md` was created.
