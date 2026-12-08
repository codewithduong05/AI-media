---
name: local-tts
description: Selects and operates a verified local/offline text-to-speech engine and aligns animation to real audio duration.
---

# Local TTS

Inspect machine/repository for installed engines, model files, voices, dependencies and hardware before choosing. Prefer a genuinely local/offline engine already available; do not assume Kokoro, Piper or any model is installed. Evaluate quality, latency, pronunciation, licence, language/accent and hardware needs.

Do not use paid APIs by default. Distinguish offline local inference from network-backed services. Microsoft Edge neural voices (including `en-US-AndrewMultilingualNeural` when called through Edge TTS) are network-backed, not fully offline; label accurately. Never claim offline if a remote endpoint is used.

Render narration to an episode-local audio file, listen to the actual result, inspect pronunciation/artefacts, measure duration, and align scenes to the real audio. Use pronunciation dictionaries or SSML if supported. Preserve source text and voice configuration; temporary standalone exports can be cleaned after final render and QA.
