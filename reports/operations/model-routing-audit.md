# MẮT KỂ MEDIA — Model Routing Audit
**Date**: 2026-12-02  
**Router**: mat-ke-media  
**Purpose**: Verify model assignments for all specialist agents and document routing decisions.

## Model Inventory (from `opencode models`)

### Available Models (selected relevant subsets)

| Model ID | Provider | Capabilities | Context Window | Output Limit | Notes |
|---|---|---|---|---|---|
| `302ai/glm-5.3` | Z.ai | Tool calling, reasoning, multilingual (incl. Vietnamese) | ~128K | ~4K | Main reasoning model; good for verification, writing |
| `302ai/glm-5.3-flash` | Z.ai | Tool calling, faster, multilingual | ~128K | ~4K | Lightweight variant; good for scouting/discovery |
| `opencode/glm-5.3` | OpenCode | Tool calling, reasoning | Varies | Varies | OpenCode-variant; verified in catalog |
| `huggingface/tencent/Hy4-flash` | Tencent | Vision, coding, tool calling | ~8K | ~2K | Preferred for video-editor if available |
| `opencode/hy4-flash-free` | OpenCode | Vision, coding, tool calling | Varies | Varies | Free Hy4 Flash variant |
| `gemini-3.5-flash-lite` | Google | Multimodal, fast, tool calling | ~1M | ~1K | Disabled in current config; alternative |
| `gpt-5-mini` | OpenAI | Tool calling, reasoning, multimodal | ~128K | ~8K | High-capability alternative |
| `claude-sonnet-4-5-20250929` | Anthropic | Tool calling, reasoning, vision | ~200K | ~8K | Strong reasoning/verification |

### Current Model Configuration

| Agent | Current Model | Status | Recommended Model |
|---|---|---|---|
| `mat-ke-media` | `ollama/qwen-news`**`(not found in catalog)`** | ⚠️ Invalid | `302ai/glm-5.3` |
| `news-researcher` | Not specified | ⚠️ Using MCP directly | `302ai/glm-5.3-flash` |
| `scriptwriter` (news-writer) | Not specified | ⚠️ Invalid | `302ai/glm-5.3` (Vietnamese-capable) |
| `fact-checker` (news-verifier) | Not specified | ⚠️ Invalid | `302ai/glm-5.3` (reasoning) |
| `motion-director` (video-editor) | Not specified | ⚠️ Invalid | `opencode/hy4-flash-free` or `huggingface/tencent/Hy4-flash` |
| `mcp-doctor` | Not specified | ⚠️ Invalid | `302ai/glm-5.3` (tool calling) |
| `qa-reviewer` | Not specified | ⚠️ Invalid | `302ai/glm-5.3` (reasoning + vision) |

### Model Capability Summary

- **Tool Calling**: `302ai/glm-5.3`, `302ai/glm-5.3-flash`, `opencode/glm-5.3`, most Claude/Sonnet models, most GPT-5 models
- **Vision**: `huggingface/tencent/Hy4-flash`, `opencode/hy4-flash-free`, Gemini 2.0+/3.5 flash variants, Claude 4.0 with vision
- **Vietnamese Writing**: `302ai/glm-5.3` (multilingual), Gemini models, Sonnet 4.0
- **Reasoning/Verification**: `302ai/glm-5.3`, Claude Sonnet 4.0, GPT-5 series
- **Coding/Programming**: `302ai/glm-5.3`, Sonnet 4.0, GPT-5, Hy4 Flash

## Agent Routing Table

| Task Type | Primary Agent | Secondary/MCP | Routing Order |
|---|---|---|---|
| Tìm tin, RSS, candidate | `news-scout` | `rss-vietman` MCP, `duckduckgo` | 1 → 2 |
| Kiểm chứng tin | `news-verifier` | `fetch` for source reads | 1 → 2 |
| Viết kịch bản | `news-writer` (scriptwriter) | `news-verifier` output | 1 → 2 |
| Storyboard, Remotion, FFmpeg | `video-editor` | `ffmpeg` CLI, Remotion API | 1 → 2 |
| MCP/OpenCode lỗi | `mcp-doctor` | `opencode debug`, logs | 1 → 2 |
| QA độc lập | `qa-reviewer` | `news-verifier` report | 1 → 2 |
| Điều phối và tổng hợp | `mat-ke-media` | All above (sequential) | Fan-out |

### Sequential Task Example: Sản xuất video

```
news-writer → video-editor → qa-reviewer → mat-ke-media tổng hợp
```

### Sequential Task Example: Tìm tin và xác minh

```
news-scout → news-verifier → mat-ke-media tổng hợp
```

## Files Created/Modified

- `reports/operations/model-routing-audit.md` (this file)
- `reports/operations/mcp-health.md` — to be generated in next step
- `.opencode/agents/*.md` — agent configs will be updated in next step

## Next Actions

1. Update all agent `.md` files with verified model IDs
2. Generate `mcp-health.md` report
3. Validate MCP connectivity and restart failing servers if needed
4. Test agent routing with a small task