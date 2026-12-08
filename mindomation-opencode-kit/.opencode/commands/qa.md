---
description: Run evidence-based QA on a rendered video or project.
agent: mindomation
---

Run a full evidence-based QA for: $ARGUMENTS

Read `evidence-based-qa` skill and use qa-reviewer subagent. Verify dimensions, aspect ratio, frame rate, duration, codecs, decode integrity, black frames, freeze candidates, unintended silence, loudness and true peak. Sample frames across the timeline and inspect moving playback, audio and narration when tools permit. Compare narration to approved script if ASR is available; otherwise mark transcript verification pending. Check factual claims, timing, text legibility, visual quality and similarity risks. Write `episodes/<slug>/qa-report.md` with evidence, timestamps, PASS/FAIL/NEEDS_REVIEW and exact fixes. Never claim checks that were not performed.
