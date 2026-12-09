"use client";

import { useCallback, useEffect, useState } from "react";
import type { SystemSnapshot, AuditEntry } from "@/lib/types";

export default function SystemPage() {
  const [data, setData] = useState<{ snapshot: SystemSnapshot; audit: AuditEntry[] } | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(() => {
    fetch("/api/system")
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setData(d)))
      .catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 10_000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const groups = Array.from(new Set((data?.snapshot.mcp ?? []).map((m) => m.group)));

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Operations</span>
          <h1>MCP &amp; System Health</h1>
          <p>Trạng thái người cung cấp là snapshot, không phải realtime. Không tự đoán health endpoint.</p>
        </div>
        <button className="btn small" onClick={refresh}>Làm mới</button>
      </div>
      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="grid cols-4">
        <div className="card"><div className="muted small">Local Runner</div><div className="stat green" style={{ fontSize: 18 }}>{data?.snapshot.runner ?? "—"}</div></div>
        <div className="card"><div className="muted small">OpenCode Server</div><div className={`stat ${data?.snapshot.opencode.status === "online" ? "green" : "red"}`} style={{ fontSize: 18 }}>{data?.snapshot.opencode.status ?? "—"}</div><div className="muted small">{data?.snapshot.opencode.auth_required ? "auth required" : "no auth"}</div></div>
        <div className="card"><div className="muted small">Render</div><div className="stat" style={{ fontSize: 18 }}>concurrency {data?.snapshot.flags.render_concurrency ?? 1}</div></div>
        <div className="card"><div className="muted small">YouTube flag</div><div className="stat amber" style={{ fontSize: 18 }}>{data?.snapshot.flags.youtube_enabled ? "enabled" : "disabled"}</div></div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>MCP servers</h3>
        <p className="muted small">
          Đọc từ opencode.jsonc: tên, transport, enabled. Không đọc/ghi giá trị credential. Snapshot của bạn được hiển thị riêng.
        </p>
        {groups.map((group) => (
          <div key={group} style={{ marginTop: 14 }}>
            <div className="muted small" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>{group}</div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Tên</th><th>Transport</th><th>Cấu hình</th><th>Trạng thái hệ thống</th><th>Snapshot bạn cung cấp</th><th>Health check</th></tr></thead>
                <tbody>
                  {(data?.snapshot.mcp ?? []).filter((m) => m.group === group).map((m) => (
                    <tr key={m.name}>
                      <td className="mono small">{m.name}</td>
                      <td><span className="pill">{m.transport}</span></td>
                      <td className="small">{m.configured ? (m.enabled ? "có / bật" : "có / tắt") : "không có trong config dự án"}</td>
                      <td><span className={`pill ${m.status === "error" ? "red" : m.status === "disabled" ? "" : m.status === "connected" ? "green" : "amber"}`}>{m.status}</span></td>
                      <td><span className="pill blue">{m.user_snapshot_status}</span></td>
                      <td className="small muted">{m.health_endpoint ? "có" : "Unknown / Not checked"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>Tài nguyên máy</h3>
        <p className="muted small">{data?.snapshot.resources.note ?? "Chưa có dữ liệu."}</p>
        <p className="muted small">Không tự kill process, không đóng Brave, không tắt Chrome Remote Desktop, không purge RAM.</p>
      </div>
    </>
  );
}
