#!/bin/zsh
# Restart RSS MCP so the 9 new international tools are loaded.
# Chạy sau khi sửa mcp/rss/server.py hoặc international.py.
# Lưu ý: không chạy đồng thời với Playwright/TTS/render trên máy 8GB.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "1) Dọn bytecode cũ (tránh import nhầm bản Python 3.12)"
rm -f mcp/rss/__pycache__/server.cpython-312.pyc mcp/rss/__pycache__/international.cpython-312.pyc

echo "2) Kiểm tra cú pháp và danh sách tool"
cd mcp/rss
./.venv/bin/python -m py_compile server.py international.py
./.venv/bin/python - <<'PY'
import asyncio, server
async def main():
    tools = await server.mcp.list_tools()
    names = sorted(t.name for t in tools)
    print("Registered tools:", ", ".join(names))
    expected = {
        "get_world_news", "get_international_politics", "get_international_technology",
        "get_international_society", "get_global_trending", "search_international_news",
        "compare_international_sources", "get_source_metadata", "validate_feed_health",
    }
    missing = expected - set(names)
    if missing:
        raise SystemExit("MISSING TOOLS: " + ", ".join(sorted(missing)))
    print("OK: all 9 international tools registered.")
asyncio.run(main())
PY

echo "3) Restart OpenCode để nạp lại MCP:"
echo "   - Đóng OpenCode hiện tại (Ctrl+C hoặc /exit)."
echo "   - Chạy lại: cd '$ROOT' && opencode"
echo "   - Kiểm tra: /mcps  (phải thấy rss-vietnam với 13 tool)"
echo "   - Hoặc thử: /scan-news  (phải có 3 nhóm quốc tế + verification_status)"
