# Production Pipeline

## Episode folder contract
`episodes/<slug>/`
- `brief.md` — audience curiosity, angle, runtime target and creative thesis.
- `research.md` — claims, sources, uncertainties and fact-check notes.
- `script.md` — approved narration, estimated/actual timing and pronunciation notes.
- `storyboard.md` — scene-by-scene plan and on-screen text.
- `production-notes.md` — assets, components, TTS, render and revision notes.
- `qa-report.md` — automated results, visual/audio inspection evidence and final status.

Keep implementation files in existing code locations. Do not re-architect the app merely to match this template.

## Gates
1. Brief: one clear question and one satisfying payoff.
2. Research: every material claim has a source or is marked uncertain.
3. Script: spoken timing fits; no filler; opening is compelling.
4. Storyboard: every sentence has a visual job; text is phone-readable.
5. Production: TTS timing is measured; code builds; assets are licensed/original.
6. Render: output has requested portrait dimensions and frame rate.
7. QA: technical, visual motion, audio and factual review are evidenced.
8. Delivery: final MP4 and QA report exist; temp outputs are safely cleaned.

## Status vocabulary
- `PASS`: evidence satisfies all required checks.
- `FAIL`: a verified defect blocks delivery.
- `NEEDS_REVIEW`: evidence is missing or an important check could not be performed.

Never turn `NEEDS_REVIEW` into `PASS` for presentation purposes.
