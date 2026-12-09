# animation-test-qa.md — proof visual and technical QA

Artifact tested: `animated-studio/animation-test.mp4` (copied from
`remotion/out/AnimationProof.mp4`, composition id `AnimationProof`).
Date: 2026-11-27. Reviewer: primary agent (frame-by-frame visual inspection + FFmpeg/FFprobe
measurements). No paid or external visual model was invoked; VL-model review is therefore
**not claimed**.

## Commands actually run

```bash
cd remotion
npx tsc --noEmit
npm run gen
node scripts/frames.mjs AnimationProof 0,60,100,110,140,170,190,240,300,370,419 --scale=0.5
node scripts/render-all.mjs AnimationProof --scale=1
cd ..
cp remotion/out/AnimationProof.mp4 animated-studio/animation-test.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate \
  -show_entries format=duration,size -of default=noprint_wrappers=1 animated-studio/animation-test.mp4
ffmpeg -i animated-studio/animation-test.mp4 -vf "blackdetect=d=0.5:pix_th=0.10" -an -f null -
ffmpeg -i animated-studio/animation-test.mp4 -af volumedetect -f null -
ffmpeg -i animated-studio/animation-test.mp4 -vf "tblend=all_mode=difference,signalstats,metadata=print:file=-" -an -f null -
python3 tools/gen_voice_vieneu.py --beats animated-studio/proof/beats.json \
  --emit-ts remotion/src/shots/animation-proof/vo.gen.ts
python3 animated-studio/tools/gen_local_foley.py
```

## Technical results

| Check | Result | Verdict |
|---|---|---|
| TypeScript `npx tsc --noEmit` | no errors | PASS |
| Composition registered | `AnimationProof`, 1920×1080 @30, 14 s | PASS |
| FFprobe video | h264, 1920×1080, 30/1, duration 14.000 s | PASS |
| FFprobe audio | AAC, 14.059 s | PASS |
| File size | 5.5 MB | PASS |
| `blackdetect` (0.5 s, pix_th 0.10) | no black_start/black_end lines | PASS |
| Audio `volumedetect` | mean −21.5 dB, max −1.7 dB (no clipping) | PASS |
| Voice | 3 lines, 33 aligned words, last word ends 11.18 s | PASS |
| Voice engine | local VieNeu "Hải Đăng" @1.05 + whisper-vi, status written back to beats.json | PASS (local, no external endpoint) |
| Inter-frame luminance difference | 419 comparisons, mean 2.487, max 23.479, 291 frames >2 | PASS |
| Per-scene motion | S1 mean 2.481 (110/149 active), S2 mean 1.863 (29/90 active, peak 19.26 at box pop), S3 mean 2.805 (152/180 active) | PASS |

The inter-frame measurement is a guard against slideshow output: a still image with a slow
zoom would produce a near-zero mean. These values show continuous part-level changes in all
three scenes, including the close-up scene whose mean is lower by design.

## Visual inspection (rendered frames actually read)

| Frame | Observation | Verdict |
|---|---|---|
| 0 | Frame fully composed: warm lab, Khoai at left, box on table, caption present. No fade-from-black. | PASS |
| 60 | Walk in progress: legs in opposed swing, arms counter-swing with bent elbows, dust at feet. | PASS |
| 100 | Walk ends; body settles before the head move (no instant pose snap). | PASS |
| 110 | Head turn visible: head rotated, pupils toward the box, torso follows slightly. | PASS |
| 140 | Point gesture extends toward the box; eyes track the prop; no static hold. | PASS |
| 170 | Insert cut: box closed, Khoai fully in frame, warm background retained. | PASS |
| 190 | Lid open with visible hinge rotation and glowing object; Khoai recoils, mouth wide, eyes wide. Camera reframed so the reaction is not cropped. | PASS |
| 240 | Cut back to wide; Cô Bút enters from right, Khoai still facing the box. | PASS |
| 300 | Two-character dialogue: Khoai gestures while talking, Cô Bút faces him, mouth shapes change on aligned words, subtitle strip clear of faces. | PASS |
| 370 | Cô Bút reaches into the box with an IK-driven arm and holds the object; Khoai watches. | PASS |
| 419 | Final hold still has breathing/blink and no empty black frame. | PASS |

## Requirement coverage

1. Character walks into a room — S1 frames 0–96. PASS.
2. Character turns its head — S1 frames 96–124. PASS.
3. Character interacts with an object — S1 point 124–150, S2 box spring, S3 IK hold 380–420. PASS.
4. Visible facial reaction — S2 surprise 184–216 (wide eyes, open mouth, brow raise). PASS.
5. Second character enters — S3 frames 240–300. PASS.
6. Short dialogue exchange — S3 270–344, two speakers, word-timed mouths. PASS.
7. Meaningful camera transition — attention cut at 150 to insert, cut at 240 on entrance, with tracking/pan inside scenes. PASS.
8. Sound synchronized to actions — door/steps/latch/pop/hiss/stop/tap anchored to frames; no generic cut whoosh. PASS.

## Honest limitations

- Both characters are voiced by the **same** local TTS voice because the pipeline is
  single-voice by design. Dialogue still reads as an exchange because acting, facing and
  subtitles differ; a multi-voice local solution is a future upgrade, not a claim made here.
- The foley is deterministic locally synthesised (noise/sine recipes), not field recordings.
  It is intentionally quiet under voice.
- Character rigs are stylised and jointed; the walk is a clean 16-frame cycle rather than
  full hand-drawn animation. Frame inspection confirms parts move independently; it does
  not claim studio-quality hand-drawn inbetweens.
- VL-model visual review was not run in this session; the verdict above is from the primary
  agent's frame inspection only.
- This is a 14-second proof. **No full episode was produced**, per the gate in the master
  prompt.

## Verdict

**PASS** — the proof demonstrates animated action, not a slideshow. The pipeline may proceed
to a full episode only after a user explicitly requests it. No existing video, Shorts
project or skill was replaced; no commit or push was made.
