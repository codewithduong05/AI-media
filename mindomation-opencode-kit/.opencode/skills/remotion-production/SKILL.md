---
name: remotion-production
description: Implements and renders MindoMation videos while preserving the existing project architecture.
---

# Remotion production

Before coding, inspect package manager, scripts, installed Remotion version, entry point, compositions, reusable components, fonts, assets, lint/typecheck and render commands. Follow existing conventions. Do not rebuild from scratch or change frameworks without strong evidence and explicit rationale.

Implement incrementally with reusable, data-driven TSX scene components. Keep timing, copy and scene data separate from rendering logic where reasonable. Use exact timing derived from measured audio and frame counts (30 FPS default). Handle audio start/end, transitions and final frame intentionally. Avoid monolithic components and duplicated hard-coded timing.

Run available typecheck/build checks. Render a low-cost preview when supported, inspect it, then render final MP4. Record exact commands and output paths. Do not claim success unless the command exits successfully and the file exists. Preserve source assets; remove only temporary outputs after QA.

Default output: 1080x1920, 30 FPS, H.264 MP4 with AAC audio, unless project/user specifies otherwise.
