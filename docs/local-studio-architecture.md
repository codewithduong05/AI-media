# MindoMation Local Studio — Architecture

## Overview
MindoMation Local Studio is a local-first web application located in `studio/` inside the MindoMation repository, bound strictly to `127.0.0.1` (default port `3099`).

## Stack
- **Backend**: Node.js (`v22.18.0`) HTTP/REST + Server-Sent Events (SSE) server using `express` (or native `http` + `express`) with `better-sqlite3` (or JSON-backed SQLite/state store in `studio/data/studio.db`) for jobs, logs, render history, and app settings.
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + `lucide-react` dark-first studio UI.
- **Persistence**:
  - **Source of truth for episodes**: `episodes/<slug>/` (`episode.json`, `research.md`, `script.md`, `storyboard.md`, `beats.json`, `qa-report.md`, `seo.md`, `*-narration.wav`).
  - **Application state**: `studio/data/studio.json` (atomic file-backed store for jobs, logs, pipeline runs, render history, and settings) so it requires zero native C++ compilation issues and survives restarts cleanly.

## Security
- Binds to `127.0.0.1` only.
- Strict slug validation (`^[a-z0-9-]+$`) and path-traversal guards (`path.resolve` containment check within repo root).
- Allowlisted child_process execution (`opencode`, `edge-tts`, `node`, `ffmpeg`, `ffprobe`) with argument arrays (no shell injection).
- Secret redaction on all log streams.
