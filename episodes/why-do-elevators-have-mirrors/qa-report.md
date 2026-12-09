# QA Report — why-do-elevators-have-mirrors

## Verdict: FAIL

## Render inspected
- File: `remotion/out/why-do-elevators-have-mirrors-1796787536636-4c8456de.mp4`
- Composition: `why-do-elevators-have-mirrors`
- Date of QA: 2026-12-09

## Technical checks (FFprobe/FFmpeg)
- Dimensions: 1080x1920 (9:16) — PASS
- FPS: 30/1 — PASS
- Duration: 28.394667 s — FAIL (below AGENTS.md acceptable 30–60 s and target 35–45 s)
- Video codec: H.264 High, pix_fmt yuvj420p — PASS
- Audio codec: AAC LC, 48000 Hz, stereo — present but silent
- Integrated loudness: -70.0 LUFS — FAIL (target ~-16 LUFS)
- True peak: -inf dBFS — FAIL (no audio signal; target <= -1 dBTP)
- Black frames: none detected (blackdetect d=0.1 pix_th=0.10) — PASS
- Silence: entire 28.394667 s detected as silence (silencedetect -30dB, 0.5s) — FAIL

## Audio / narration
- The render's audio track is fully silent for the entire duration. No narration, SFX, or music is audible/measurable. Voice quality, pronunciation and sync could not be verified; transcript verification against `script.md` could not be performed (no audio to transcribe). FAIL.

## Visual
- 850 video frames present, no black frames. Sampled frames were extracted to /tmp/scratchpad/qa_frames (150-frame intervals) but this environment's model cannot view images, so visual content, text legibility, continuity, pacing and motion smoothness were NOT verified. Marked NEEDS_REVIEW for human visual inspection.

## Checks not performed
- Visual frame content review (image viewing unavailable in this session).
- ASR transcript verification (no audio signal).
- Loudness normalization (not applied; audio absent).

## Required fixes before PASS
1. Re-render with the narration audio (`episodes/why-do-elevators-have-mirrors/why-do-elevators-have-mirrors-narration.mp3`) mixed into the composition.
2. Extend duration to at least 30 s (target 35–45 s) or justify shorter runtime.
3. Re-run loudness to ~-16 LUFS integrated, true peak <= -1 dBTP.
4. Human visual QA of sampled frames for text legibility, continuity and motion.
