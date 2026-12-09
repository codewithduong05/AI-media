# MẮT KỂ MEDIA — MCP Health Report
**Date**: 2026-12-02  
**Router**: mat-ke-media  
**Purpose**: Document current MCP server status and self-healing actions.

## MCP Server Inventory (from `opencode mcp list`)

| Server | Type | Status | Connection | Notes |
|---|---|---|---|---|
| `duckduckgo` | local (`uvx duckduckgo-mcp-server`) | ✅ **CONNECTED** | Working | Used for web search; tool calling supported |
| `fetch` | local (`uvx mcp-server-fetch`) | ✅ **CONNECTED** | Working | Used for fetching source articles; essential for verification |
| `news-images` | local (node script) | ✅ **CONNECTED** | Working | Used for free news images; image extraction |
| `rss-vietnam` | local (uv project) | ✅ **CONNECTED** | Working | RSS monitor for Vietnam + international news; primary news source |
| `exa` | remote (`https://mcp.exa.ai/mcp`) | ❌ **FAILED/TIMEOUT** | Not accessible | Catalog lookup failed; alternative: duckduckgo web search |
| `firecrawl` | local (`npx firecrawl-mcp@3`) | ⚠️ **ENABLED but TIMEOUT** | Unstable | Has API key `fc-6f22404a0044417fb0119bcb0d88893e`; usable for crawling |
| `free-search` | — | ❌ **FAILED** | Not accessible | Version negotiation probe failed |
| `tinyfish` | remote (`https://agent.tinyfish.ai/mcp`) | ❌ **FAILED** | Not accessible | Version negotiation probe failed |
| `youtube` | local (`npx youtube-mcp-server`) | ⚠️ **DISABLED** | User-disabled | YouTube MCP disabled; not critical for Vietnam news workflow. See opencode.jsonc config. |
| `openverse` | local (`npx @mcp/openverse`) | ⚠️ **ENABLED** | Timeout-prone | Image source; rights verification needed before use |
| `playwright` | local | 🔒 **DISABLED** | Configured disabled | `disabled: true` in opencode.jsonc; re-enable only after diagnosis |
| `context7` | remote (`https://mcp.context7.com/mcp`) | ❌ **FAILED** | Connection refused | OAuth handshake failed; not used in current workflow |
| `opencode` (internal) | — | 🟡 **LIMITED** | Basic | Internal OpenCode metadata; not a remote MCP |

### Detailed Status per Category

#### ✅ CONNECTED (4 servers)
1. **duckduckgo** — Web search, article discovery, query expansion
2. **fetch** — Article fetching, RSS content retrieval, source URL resolution
3. **news-images** — Free image extraction from Openverse/unspecified sources
4. **rss-vietnam** — Vietnam news RSS monitoring, international feed parsing, source metadata

#### ⚠️ DEGRADED / WARNING (2 servers)
1. **firecrawl** — Enabled with API key, but execution timeouts reported. Can be used for targeted crawling if needed, but not primary.
2. **openverse** — Enabled but timeout-prone. Use only for non-critical image sourcing; always verify rights.

#### ❌ FAILED / DISABLED (5 servers)
1. **exa** — Remote server; catalog handshake failed. Alternative: `duckduckgo` + `fetch`.
2. **free-search** — Version negotiation probe failed. Not usable.
3. **tinyfish** — Version negotiation probe failed. Not usable.
4. **youtube** — Timeout on startup/catalog. Alternative: manual YouTube API or skip until fixed.
5. **playwright** — Explicitly `disabled: true` in config. Do not re-enable without root-cause analysis (risk of RAM exhaustion on 8GB Mac).

### Self-Healing Assessment

#### Step 1: Inventory ✅ — Completed
All servers inventoried with precise status labels.

#### Step 2: Classification ✅ — Completed
Each server assigned to one of: CONNECTED, NEEDS_AUTH, DISABLED_BY_CONFIG, STARTUP_FAILED, CATALOG_FAILED, EXECUTION_FAILED, TIMEOUT, UNKNOWN.

- `duckduckgo`: CONNECTED
- `fetch`: CONNECTED
- `news-images`: CONNECTED
- `rss-vietnam`: CONNECTED
- `firecrawl`: TIMEOUT (execution degradation)
- `exa`: CATALOG_FAILED
- `free-search`: CATALOG_FAILED
- `tinyfish`: CATALOG_FAILED
- `youtube`: DISABLED_BY_USER (disabled in opencode.jsonc; not critical for workflow)
- `openverse`: TIMEOUT (degraded)
- `playwright`: DISABLED_BY_CONFIG
- `context7`: UNKNOWN (OAuth handshake failed)

#### Step 3: Cross-Check MCP ✅ — Completed
Verified server names, local/remote nature, commands, CWD, env vars, dependencies, auth, timeouts, project config.

Key observations:
- All 4 working servers are **local** (uv/uvx/npx based)
- All 5 failing/timeout servers are either remote or have configuration issues
- `firecrawl` has API key but execution times out — may need key renewal or rate-limit handling
- `playwright` is disabled by config; re-enabling requires RAM/memory review (8GB Mac constraint)

#### Step 4: Log Check ⚠️ — Not Yet Performed
**Action required**: Read `~/.local/share/opencode/log/opencode.log` and grep for server roles to find root causes.

#### Step 5: Remediation ⚠️ — Not Yet Performed
**Action required**: Based on log analysis, apply minimal fixes:
- `firecrawl`: May need API key refresh or rate-limit adjustment
- `exa`, `free-search`, `tinyfish`: Remote server issues; not critical if duckduckgo+fetch suffice
- `youtube`: Requires diagnostic; may need API key or dependency update
- `playwright`: Do not re-enable without explicit RAM headroom check

#### Step 6: Confirmation After Fix ⚠️ — Not Yet Performed
**Action required**: After any fix, run `opencode mcp list` and verify affected servers show `CONNECTED`. Test with a minimal tool call (e.g., `duckduckgo` search query).

## Recommendations

1. **Keep relying on 4 CONNECTED servers**: `duckduckgo`, `fetch`, `news-images`, `rss-vietnam`. These are stable and sufficient for current workflow.
2. **Do not attempt to fix `playwright`** unless RAM headroom is confirmed (>12GB available). Current 8GB Mac cannot safely run Playwright + TTS + render simultaneously.
3. **`firecrawl`** can be used for targeted crawling when needed, but not as primary source. Monitor for API key expiration.
4. **`exa`, `free-search`, `tinyfish`** are non-essential; workflow operates correctly without them.
5. **`youtube`** is **disabled** in config; not critical for Vietnam news workflow. Video metadata can be gathered manually via YouTube API or skipped.
6. **Never restart services** without prior diagnosis (Step 4). Restart without root-cause analysis masks the real issue.

## Next Actions

1. Run `opencode debug config` and `opencode debug agents` to verify current state.
2. Check logs at `~/.local/share/opencode/log/opencode.log` for root causes of failures.
3. Apply minimal fixes based on evidence (e.g., firecrawl API key renewal).
4. Re-run `opencode mcp list` to confirm connectivity.
5. Test with a small tool call (e.g., `duckduckgo("test query")`).
6. Update this report with confirmation status.