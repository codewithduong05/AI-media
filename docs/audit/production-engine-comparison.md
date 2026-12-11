# Production Engine Comparison — `claude-faceless-shorts-creator-main` vs `AI-media` (`yt-duthuhay`)

Generated during Phase 0 Audit (read-only inspection of reference project).

## 1. Cấu trúc hai dự án
- **Reference Production Engine** (`/Users/duongdev/Desktop/yt/claude-faceless-shorts-creator-main`):
  - OpenCode agents (`.opencode/agents/`): `mindomation.md`, `researcher.md`, `script-editor.md`, `visual-director.md`, `qa-reviewer.md`.
  - Reference Studio (`studio/server/`): `episodes.ts`, `index.ts`, `integrations.ts`, `jobs.ts`, `model-routing.ts`, `pipeline.ts`, `store.ts`, `usage.ts` (`parseOpenCodeUsageEvent`), `workflow.ts`.
  - Reference episodes & jobs: `episodes/why-do-elevators-have-mirrors/`, `episodes/why-do-escalator-steps-have-grooves/`, `jobs/manifest.json`.
- **Control Center** (`/Users/duongdev/Desktop/yt/claude-faceless-shorts-creator-vietnam`, branch `yt-duthuhay`):
  - Chứa `studio/` (React + Vite + Express/TypeScript), `remotion/`, `tools/`, `shorts/`, `vox-shorts/`, `projects/`, `opencode.json`.

## 2. Local Inference & CLI đã xác minh trên máy
- **Ollama**: Đã cài đặt tại `/usr/local/bin/ollama`. Các model local hiện có:
  - `qwen3.5:9b-q4_K_M` (6.6 GB)
  - `qwen-coder-lite:latest` (986 MB)
  - `qwen2.5-coder:1.5b` (986 MB)
- **OpenCode CLI**: Đã cài đặt tại `/opt/homebrew/bin/opencode` (`opencode v2.4.5`), `opencode models` trả về **1,375 models**, `opencode stats` ghi nhận 252 sessions / 4.8b tokens.

## 3. MCP Servers (`opencode.json`)
- `deepwiki`: `https://mcp.deepwiki.com/mcp`
- `wikipedia`: `https://wikipedia.caseyjhand.com/mcp`

## 4. TTS & Remotion
- **TTS**: `tools/voice_config.py` (`VOICE_NAME = "Hải Đăng"`, `DEFAULT_SPEED = 1.05`, `TTS_BACKEND = "vieneu"`).
- **Remotion**: `remotion/` (`@remotion/bundler`, `@remotion/renderer`, `remotion/src/shots/`).

## 5. Các lỗ hổng cần khắc phục trong Control Center (`studio/`)
1. **ZERO_COST_MODE**: Cần thực thi chính sách không mất phí ở backend (chặn `PAID` và `UNKNOWN` khi `zeroCostMode = true`, không fallback sang model trả phí).
2. **Ollama Local Discovery**: `ModelsCenter` cần tự động phát hiện các model Ollama local (`qwen3.5:9b-q4_K_M`, v.v.) mà không bắt buộc nhập API Key.
3. **Process Supervisor & Retry Classifier**:
   - Bug A: Tránh đánh dấu `failed` khi wrapper timeout nhưng artifact đầu ra hợp lệ (cần checkpoint reconciliation).
   - Bug B: Phân loại lỗi Transient vs Permanent, giới hạn tối đa 3 lần retry với exponential backoff, không retry vô hạn lỗi auth/billing.

## 6. Kế hoạch tích hợp
1. Bổ sung adapter `ollama` vào `studio/server/models.ts` + thực thi `ZERO_COST_MODE` policy.
2. Tạo `studio/server/supervisor.ts` cho Process Supervisor, Retry Classifier (Transient vs Permanent, max 3 retries) và Checkpoint Reconciliation.
3. Kiểm thử bằng unit/integration tests và xác nhận `npm test` + `npm run build` pass.
