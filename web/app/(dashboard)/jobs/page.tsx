"use client";

import { useCallback, useEffect, useState } from "react";
import type { Job, AuditEntry } from "@/lib/types";

interface LogLine { id: number; timestamp: string; level: string; message: string }

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [selected, setSelected] = useState("");
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [csrf, setCsrf] = useState("");
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const [j, s] = await Promise.allSettled([
      fetch("/api/jobs").then((r) => r.json()),
      fetch("/api/system").then((r) => r.json()),
    ]);
    if (j.status === "fulfilled") setJobs(j.value.jobs ?? []);
    if (s.status === "fulfilled") setAudit(s.value.audit ?? []);
  }, []);

  useEffect(() => {
    void refresh();
    fetch("/api/session").then((r) => r.json()).then((d) => setCsrf(d.csrf ?? "")).catch(() => undefined);
    const timer = window.setInterval(() => void refresh(), 3000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!selected) return;
    fetch(`/api/jobs/${encodeURIComponent(selected)}/logs`)
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
      .catch(() => setLogs([]));
  }, [selected, jobs]);

  async function cancel(id: string) {
    const res = await fetch(`/api/jobs/${encodeURIComponent(id)}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csrf }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) setError(d.error ?? "Lỗi");
    else { setError(""); void refresh(); }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Operations</span>
          <h1>Jobs, Logs &amp; History</h1>
          <p>Trạng thái queued/running/succeeded/failed/cancelled/blocked · log có timestamp · secret đã bị redact.</p>
        </div>
        <div className="row">
          <button className="btn small" onClick={() => void refresh()}>Làm mới</button>
          <button className="btn small" onClick={async () => {
            const res = await fetch("/api/jobs/recover", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ csrf }),
            });
            const d = await res.json().catch(() => ({}));
            setError(res.ok ? `Đã đánh dấu ${d.recovered} job mất process là failed.` : (d.error ?? "Lỗi"));
            void refresh();
          }}>Recover job mất process</button>
        </div>
      </div>
      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}
      <div className="grid cols-2">
        <div className="card">
          <h3>Job queue</h3>
          <div className="table-wrap" style={{ maxHeight: 420, overflow: "auto" }}>
            <table>
              <thead><tr><th>Workflow</th><th>Trạng thái</th><th>Bắt đầu</th><th>Kết thúc</th><th></th></tr></thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} onClick={() => setSelected(job.id)} style={{ cursor: "pointer" }}>
                    <td className="small">
                      <div>/{job.workflow} {job.args}</div>
                      <div className="muted mono">{job.id}</div>
                      <div className="muted">kênh: {job.channel} · bởi {job.requested_by}</div>
                    </td>
                    <td><span className={`pill ${job.status === "succeeded" ? "green" : job.status === "failed" || job.status === "blocked" ? "red" : "amber"}`}>{job.status}</span></td>
                    <td className="small muted">{job.started_at ?? "—"}</td>
                    <td className="small muted">{job.finished_at ?? "—"}</td>
                    <td>
                      {(job.status === "queued" || job.status === "running") && (
                        <button className="btn small danger" onClick={(e) => { e.stopPropagation(); void cancel(job.id); }}>Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {jobs.length === 0 && <div className="empty">Chưa có job nào.</div>}
          </div>
        </div>
        <div className="card">
          <h3>Log — {selected || "chọn một job"}</h3>
          <div className="logs">
            {logs.map((line) => (
              <div key={line.id} className={`log-line ${line.level}`}>
                <span className="log-time">{line.timestamp}</span>{line.message}
              </div>
            ))}
            {logs.length === 0 && <div className="muted small">Không có log.</div>}
          </div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>Audit trail</h3>
        <div className="table-wrap" style={{ maxHeight: 320, overflow: "auto" }}>
          <table>
            <thead><tr><th>Thời gian</th><th>Người</th><th>Hành động</th><th>Đối tượng</th><th>Chi tiết</th></tr></thead>
            <tbody>
              {audit.map((a) => (
                <tr key={a.id}>
                  <td className="small mono">{a.timestamp}</td><td className="small">{a.actor}</td>
                  <td className="small">{a.action}</td><td className="small">{a.target}</td>
                  <td className="small muted">{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
