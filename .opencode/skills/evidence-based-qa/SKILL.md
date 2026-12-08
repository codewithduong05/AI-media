---
name: evidence-based-qa
description: Audits rendered videos with reproducible technical, visual, audio and content evidence.
---

# Evidence-based QA

Separate machine measurements, direct visual inspection, direct listening, model-assisted review and unverified items.

## Technical
Use tools such as ffprobe/ffmpeg to verify existence, dimensions, aspect ratio, frame rate, duration, codecs, decode errors, black frames, freeze candidates, silence, integrated loudness and true peak. A typical target is 1080x1920, 30 FPS and the brief's duration. For spoken Shorts, around -16 LUFS integrated and <= -1 dBTP can be a starting mix target; inspect the mix and never amplify blindly.

## Visual
Sample frames across the entire timeline, including transitions and ending. Check composition, legibility, safe margins, continuity, repetition, artefacts and story clarity. Still frames do not prove motion quality. Inspect actual playback or adjacent-frame sequences for freezes, stutter, easing, timing and object continuity.

## Audio and content
Listen to the final mix. Check intelligibility, pronunciation, unnatural pauses, clipping, music/SFX balance and tail silence. Compare narration with approved script; use local ASR if genuinely available, otherwise mark transcript verification pending. Verify scientific statements against the source ledger.

## Verdict
- PASS only when all required checks have direct evidence.
- FAIL when a verified defect blocks release.
- NEEDS_REVIEW when evidence or inspection is missing.

List issues with exact timestamp, measurement, severity and proposed fix. Never say you watched/listened to the full file if you only sampled frames or measured metadata.
