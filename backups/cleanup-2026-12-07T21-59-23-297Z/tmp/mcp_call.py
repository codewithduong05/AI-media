#!/usr/bin/env python3
"""Call rss-vietnam MCP server tools directly (stdio JSON-RPC), one group at a time."""
import json, subprocess, sys, re

SERVER_CMD = ["uv", "run", "--project", "/Users/duongdev/Desktop/yt/vietnam-news-starter/mcp/rss", "python", "/Users/duongdev/Desktop/yt/vietnam-news-starter/mcp/rss/server.py"]

class MCPClient:
    def __init__(self, cmd):
        self.proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1, cwd="/Users/duongdev/Desktop/yt/vietnam-news-starter")
        self.next_id = 1

    def _send(self, method, params=None, is_notification=False):
        if is_notification:
            msg = {"jsonrpc": "2.0", "method": method}
            if params is not None:
                msg["params"] = params
            self.proc.stdin.write(json.dumps(msg) + "\n")
            self.proc.stdin.flush()
            return None
        msg = {"jsonrpc": "2.0", "id": self.next_id, "method": method}
        if params is not None:
            msg["params"] = params
        self.next_id += 1
        self.proc.stdin.write(json.dumps(msg) + "\n")
        self.proc.stdin.flush()
        while True:
            line = self.proc.stdout.readline()
            if not line:
                raise RuntimeError("MCP server closed")
            line = line.strip()
            if not line:
                continue
            try:
                data = json.loads(line)
            except json.JSONDecodeError:
                continue
            if data.get("id") == msg["id"]:
                if "error" in data:
                    raise RuntimeError(f"MCP error: {data['error']}")
                return data

    def initialize(self):
        result = self._send("initialize", {
            "protocolVersion": "2024-11-05",
            "capabilities": {},
            "clientInfo": {"name": "script", "version": "0.1"},
        })
        self._send("notifications/initialized", is_notification=True)
        return result

    def call_tool(self, name, arguments=None):
        data = self._send("tools/call", {"name": name, "arguments": arguments or {}})
        return data.get("result")

    def close(self):
        try:
            self.proc.stdin.close()
            self.proc.wait(timeout=5)
        except Exception:
            pass

def main():
    tool = sys.argv[1]
    args = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    out = sys.argv[3] if len(sys.argv) > 3 else None
    client = MCPClient(SERVER_CMD)
    client.initialize()
    result = client.call_tool(tool, args)
    client.close()
    # extract text content
    texts = []
    if isinstance(result, dict) and "content" in result:
        for c in result["content"]:
            if c.get("type") == "text":
                texts.append(c["text"])
    payload = "\n".join(texts) if texts else json.dumps(result, ensure_ascii=False)
    if out:
        with open(out, "w") as f:
            f.write(payload)
        print(f"Saved {len(payload)} chars to {out}")
        # print first 400 chars as sanity check
        print(payload[:400])
    else:
        print(payload)

if __name__ == "__main__":
    main()
