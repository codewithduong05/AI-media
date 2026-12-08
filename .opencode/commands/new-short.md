---
description: Create a complete MindoMation Short from a topic or question.
agent: mindomation
---

Create an original MindoMation Short from this topic: $ARGUMENTS

1. Read `AGENTS.md`, `docs/channel-bible.md` and relevant skills. Inspect the current repository and Remotion/app structure before editing.
2. Create `episodes/<slug>/brief.md`, `research.md`, `script.md`, `storyboard.md` and `production-notes.md`.
3. Research important claims and cite reliable sources in `research.md`.
4. If a competitor URL/reference is present, analyse abstract mechanics only and create a differentiated MindoMation treatment. If none is supplied, do not block the episode; mark competitor study pending.
5. Write American English narration, default 35–45 seconds. Actual TTS duration is the timing source.
6. Produce a detailed 2D storyboard and implement using the current project's stack and reusable components. Do not scaffold over or replace the existing app.
7. Inspect installed local TTS tools and available MCPs before choosing. Do not use paid APIs by default and do not call network TTS “offline”.
8. Render the MP4, run evidence-based QA and save `qa-report.md`.
9. Do not report completion until the final file exists and QA status is explicit. If a capability is unavailable, list the blockers.
