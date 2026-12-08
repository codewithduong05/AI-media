# Local TTS Benchmark (Phase 4) — 2026-11-30

Same American English narration sample (~48 words) synthesized on this machine.

| Engine | Voice | Audio | Inference | RTF | Network for synthesis |
|---|---|---|---|---|---|
| **Kokoro-82M** (`hexgrad/Kokoro-82M`, Apache-2.0) | `af_heart` | 17.50s | **3.69s** | 0.21 | **No** (weights cached locally) |
| **Kokoro-82M** | `am_michael` (male) | 18.88s | 6.41s | 0.34 | **No** |
| edge-tts `en-US-AndrewMultilingualNeural` | Microsoft Neural (network) | 9.19s for shorter sample | 17.75s | — | **Yes** (Microsoft endpoint) |

**Result:** Kokoro selected as the production engine — natural American English,
~2.7 words/sec at speed 1.0 (fits the 44s scripts with natural pacing), local-only
inference, Apache-2.0 weights, 4.8× faster than the network path. Voice `am_michael`
(male American) is the series voice; it is consistent across all five videos.

**Honest notes:**
- `en-US-AndrewMultilingualNeural` was correctly identified as network-dependent, not
  offline local. It was only a free reference benchmark, never the production voice.
- Kokoro was installed via pip into `tts-env`; weights fetched once from the verified
  `hexgrad/Kokoro-82M` HuggingFace repo, then cached. No paid TTS API used anywhere.
- Piper was present as a package but had no English voice weights; Kokoro won on quality
  and speed, so no extra models were downloaded. Recorded as the unused fallback.
- Word-level captions are aligned with faster-whisper `base` (local, cached) against the
  generated narration — not fabricated timestamps.
