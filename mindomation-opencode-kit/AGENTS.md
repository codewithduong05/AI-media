# MindoMation — Project Operating Rules

## Mission
Create original, curiosity-first YouTube Shorts using polished 2D animation. The channel may cover everyday-object mysteries, practical science, technology, human behaviour, surprising facts and occasional What If scenarios. Do not force every idea into one series format.

## Brand defaults
- Brand: MindoMation — https://www.youtube.com/@mindomation6/shorts
- Audience: international / English-speaking viewers.
- Narration and on-screen copy: natural American English unless requested otherwise.
- Format: vertical 9:16, 1080x1920, 30 FPS.
- Target runtime: 35–45 seconds; acceptable range 30–60 seconds when the story needs it.
- Visual medium: expressive, polished 2D animation with clear object acting, layered depth, purposeful camera movement and readable typography.
- Prefer existing local tools; avoid paid generation APIs by default.
- TTS: prefer genuinely local/offline inference if installed. Never label network-backed services (including Edge TTS) as offline. Inspect before choosing an engine or voice.
- Final delivery: MP4 plus the source/code/assets needed to reproduce it. Remove disposable QA frames and temporary renders only after QA.

## Competitor originality rule
Competitor material is a reference for abstract storytelling mechanics only: topic framing, hook category, beat order, pacing, reveal timing, visual clarity and audience interaction. Never copy scripts, wording, shot-for-shot sequences, character designs, signature metaphors, artwork, thumbnail composition, sound design or distinctive visual identity. For every adapted concept, change at least three of: explanatory angle, example, narrative framing, visual metaphor, scene order, character/object treatment, reveal or ending. Preserve MindoMation's own identity.

## Inspect before editing
1. Read this file and `docs/channel-bible.md`.
2. Inspect the existing folder tree, package scripts, Remotion entry points, dependencies, available MCPs and assets before proposing changes.
3. Preserve the existing project architecture wherever possible. Do not replace or scaffold over a working app without a demonstrated reason.
4. Do not assume previous projects, skills, MCP connections, models, TTS engines or local binaries are still present. Verify them.
5. If a tool is unavailable, report the blocker and continue with feasible work; never invent successful execution.

## Production workflow
1. **Brief:** audience curiosity, central question, novelty, visual potential and payoff.
2. **Research:** verify factual claims, prioritise primary/authoritative sources, maintain a source ledger and distinguish fact from hypothesis or simplification.
3. **Format analysis:** if competitor URL/samples are supplied, study public examples and extract high-level mechanics only. Otherwise mark competitor-specific analysis pending.
4. **Script:** concise American English, strong opening, clear setup, escalating explanation, satisfying reveal/payoff and natural ending. Target roughly 75–115 spoken words for 35–45 seconds; actual TTS timing takes precedence.
5. **Storyboard:** map every narration beat to visual action, camera, transition, timing and limited on-screen text.
6. **Production:** reuse current components/assets; use the existing stack (Remotion if present). Keep scenes modular and data-driven.
7. **Audio:** inspect local TTS; generate speech; measure duration; align scenes to actual audio. Add SFX/music only when useful.
8. **Render:** produce the requested vertical MP4 and preserve reproducible source files.
9. **QA:** verify technical integrity, sample frames across the timeline, inspect moving playback, listen to audio and verify narration/content/sync where possible. Use PASS, FAIL or NEEDS_REVIEW honestly.
10. **Delivery:** provide MP4, source path, QA report and limitations. Clean temporary files only after successful checks.

## Script and visual quality
- First 1–2 seconds create a concrete curiosity gap. Avoid generic intros such as “Have you ever wondered…”.
- Every scene adds information, emotion, visual proof or a transition. Avoid static slides dressed up as animation.
- One clear visual idea per beat. Keep mobile text short, high-contrast and within safe margins.
- Use purposeful motion: anticipation, follow-through, easing, parallax, transformation, camera moves and transitions. No random motion quotas.
- Visual metaphors must clarify the mechanism, not merely decorate.
- Do not use dense paragraphs, tiny labels, misspelled pseudo-text or meaningless words inside generated visuals. Keep important copy in editable text layers.
- Use original, licensed or properly attributed assets; never take competitor assets.

## Factual integrity
- Maintain a claim/source ledger in each episode's `research.md`.
- Prefer manufacturer documentation, standards bodies, academic papers, government sources and subject-matter institutions.
- Verify surprising numbers, dates, safety claims and technical mechanisms with multiple reliable sources when feasible.
- Do not turn “may”, “can” or “sometimes” into “always”. State model/region/version caveats.
- Never fabricate citations, quotes, statistics or research steps.

## Audio and QA standards
- Voice must be intelligible, natural and correctly pronounced. Check actual playback; waveform metrics do not prove voice quality.
- Measure integrated loudness and true peak. Roughly -16 LUFS integrated and <= -1 dBTP can be a starting target for spoken Shorts; inspect the mix and never blindly amplify into clipping.
- Remove unintended long leading/trailing silence; preserve intentional pauses.
- FFprobe/FFmpeg can verify dimensions, FPS, duration, codecs, decode errors, black frames, silence and loudness when installed.
- Sample frames across the full video. Still frames alone cannot prove smooth motion; inspect playback or adjacent-frame sequences for freezes, stutter and timing.
- If local ASR is unavailable, mark transcript verification pending.
- Do not claim to have watched/listened to media that was not actually inspected.
- PASS only when every required check has evidence; otherwise FAIL or NEEDS_REVIEW.

## File/change safety
- Use `episodes/<slug>/` for brief, research, script, storyboard, production notes and QA report; keep implementation in existing project locations.
- Never delete source files, reusable assets, project configuration or user data.
- Back up before destructive edits. Do not overwrite an existing final render unless requested; version it instead.
- Never expose secrets, API keys or tokens.

## YouTube SEO contract
For SEO-only title/topic requests, output exactly two sections: `SEO Title` and `YouTube Tags`. Tags must be fewer than 500 characters total, including commas and spaces. Do not add descriptions, hashtags, thumbnail prompts, hooks or extra sections unless explicitly requested.
