"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Job, SystemSnapshot } from "@/lib/types";

interface NewsResponse {
  total: number;
  items: Array<{ verification: string; category: string }>;
  researchFiles: Array<{ count: number }>;
}

interface LogLine {
  id: number;
  timestamp: string;
  level: "info" | "warn" | "error";
  message: string;
}

const SCAN_MODES = [
  { value: "tiktok", label: "TikTok — trend radar" },
  { value: "youtube", label: "YouTube — news radar" },
  { value: "rss", label: "RSS — news radar (legacy)" },
] as const;

export default function OverviewPage() {
  const [csrf, setCsrf] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [system, setSystem] = useState<SystemSnapshot | null>(null);
  const [news, setNews] = useState<NewsResponse | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState("");
  const [scanMode, setScanMode] = useState<string>("youtube");
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [detail, setDetail] = useState<Job | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);

  const refresh = useCallback(async () => {
    const [s, j, n] = await Promise.allSettled([
      fetch("/api/system").then((r) => r.json()),
      fetch("/api/jobs").then((r) => r.json()),
      fetch("/api/news").then((r) => r.json()),
    ]);
    if (s.status === "fulfilled") setSystem(s.value.snapshot ?? null);
    if (j.status === "fulfilled") setJobs(j.value.jobs ?? []);
    if (n.status === "fulfilled") setNews(n.value ?? null);
    const session = await fetch("/api/session").then((r) => r.json()).catch(() => ({ csrf: "" }));
    setCsrf(session.csrf ?? "");
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!selectedJob) {
      setDetail(null);
      setLogs([]);
      return;
    }
    const load = async () => {
      const [j, l] = await Promise.allSettled([
        fetch(`/api/jobs/${encodeURIComponent(selectedJob)}`).then((r) => r.json()),
        fetch(`/api/jobs/${encodeURIComponent(selectedJob)}/logs`).then((r) => r.json()),
      ]);
      if (j.status === "fulfilled") setDetail(j.value.job ?? null);
      if (l.status === "fulfilled") setLogs(l.value.logs ?? []);
    };
    void load();
    const timer = window.setInterval(() => void load(), 2000);
    return () => window.clearInterval(timer);
  }, [selectedJob]);

  async function launch(workflow: string, args: string, channel = "youtube") {
    if (!csrf) return;
    setRunning(workflow);
    setError("");
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflow, args, channel, csrf }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Không khởi động được workflow");
      await refresh();
      if (data.jobId) setSelectedJob(data.jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setRunning("");
    }
  }

  const active = jobs.filter((j) => j.status === "running" || j.status === "queued");
  const failed = jobs.filter((j) => j.status === "failed" || j.status === "blocked").length;
  const verified = news?.items.filter((i) => i.verification === "confirmed").length ?? 0;
  const candidates = news?.researchFiles.reduce((sum, f) => sum + f.count, 0) ?? 0;

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Trung tâm điều hành</span>
          <h1>Overview</h1>
          <p>Newsroom &amp; Creator Studio · YouTube triển khai trước · TikTok active song song</p>
        </div>
        <div className="row">
          <Link className="btn small" href="/cleanup">Dọn dẹp dự án</Link>
          <button className="btn small" onClick={() => void refresh()}>Làm mới</button>
        </div>
      </div>

      {error && <div className="card error" style={{ marginBottom: 14 }}>{error}</div>}

      <div className="grid cols-4">
        <div className="card"><div className="muted small">Tin đã gom</div><div className="stat">{news?.total ?? "—"}</div><div className="muted small">{verified} đã xác nhận</div></div>
        <div className="card"><div className="muted small">Ứng viên nghiên cứu</div><div className="stat amber">{candidates || "—"}</div><div className="muted small">Không tính wire_derived trùng</div></div>
        <div
          className="card clickable"
          onClick={() => active[0] && setSelectedJob(active[0].id)}
          title={active.length ? "Nhấn để xem tiến trình job đang chạy" : "Không có job đang chạy"}
        >
          <div className="muted small">Job đang chạy</div>
          <div className="stat red">{active.length}</div>
          <div className="muted small">{failed} lỗi/blocked · nhấn để xem tiến trình</div>
        </div>
        <div className="card"><div className="muted small">OpenCode Server</div><div className={`stat ${system?.opencode.status === "online" ? "green" : "red"}`} style={{ fontSize: 18 }}>{system?.opencode.status ?? "—"}</div><div className="muted small">{system?.opencode.port ? `127.0.0.1:${system.opencode.port}` : "Không public"}</div></div>
      </div>

      <div className="grid cols-2" style={{ marginTop: 14 }}>
        <div className="card">
          <h2>Hành động điều khiển</h2>
          <p className="muted small">Chỉ chạy khi bạn bấm. Không tự chạy lúc mở trang.</p>
          <div className="row" style={{ marginTop: 12 }}>
            <select
              value={scanMode}
              onChange={(e) => setScanMode(e.target.value)}
              aria-label="Chế độ quét tin"
              disabled={Boolean(running)}
            >
              {SCAN_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <button
              className="btn primary"
              disabled={Boolean(running)}
              onClick={() => void launch("scan-news", scanMode, scanMode === "tiktok" ? "tiktok" : "youtube")}
            >
              {running === "scan-news" ? "Đang quét…" : "Quét tin"}
            </button>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn" disabled={Boolean(running)} onClick={() => void launch("daily-pack", "")}>Tạo daily pack</button>
            <button className="btn" disabled={Boolean(running)} onClick={() => void launch("research-candidates", "")}>Nghiên cứu</button>
            <button className="btn" disabled={Boolean(running)} onClick={() => void launch("write-news", "")}>Viết kịch bản</button>
            <button className="btn" disabled={Boolean(running)} onClick={() => void launch("render-video", "preview")}>Render preview</button>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>Render production cần approval riêng + xác nhận tại Safety Desk.</p>
        </div>

        <div className="card">
          <h2>Trạng thái hệ thống</h2>
          <div className="row">
            <span className="pill green">Runner {system?.runner ?? "—"}</span>
            <span className={`pill ${system?.opencode.status === "online" ? "green" : "red"}`}>OpenCode {system?.opencode.status ?? "—"}</span>
            <span className="pill">MCP: {(system?.mcp ?? []).filter((m) => m.status === "unknown").length} chưa kiểm tra</span>
            <span className="pill amber">YouTube {system?.flags.youtube_enabled ? "ON" : "OFF"}</span>
            <span className="pill">render concurrency {system?.flags.render_concurrency ?? 1}</span>
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>
            {system?.resources.note ?? "Chưa có snapshot tài nguyên."}
          </p>
          <Link className="link small" href="/system">Xem chi tiết MCP &amp; hệ thống →</Link>
        </div>
      </div>

      {selectedJob && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="row">
            <h2 style={{ margin: 0 }}>Tiến trình job — {detail?.workflow ? `/${detail.workflow}` : selectedJob}</h2>
            <div className="spacer" />
            {detail && (
              <span className={`pill ${detail.status === "succeeded" ? "green" : detail.status === "failed" || detail.status === "blocked" ? "red" : "amber"}`}>
                {detail.status}
              </span>
            )}
            <button className="btn small" onClick={() => setSelectedJob(null)}>Đóng</button>
          </div>
          {detail && (
            <div className="row" style={{ marginTop: 10 }}>
              <span className="small mono">{detail.id}</span>
              <span className="pill">{detail.channel}</span>
              <span className="small muted">args: {detail.args || "(trống)"}</span>
              <span className="small muted">bắt đầu: {detail.started_at ?? "—"}</span>
              <span className="small muted">kết thúc: {detail.finished_at ?? "—"}</span>
            </div>
          )}
          <div className="stepper" style={{ marginTop: 12 }}>
            {["queued", "running", "succeeded"].map((step, i) => {
              const order = ["queued", "running", "succeeded"];
              const current = detail ? order.indexOf(detail.status) : 0;
              const done = detail
                ? detail.status === "failed" || detail.status === "blocked" || detail.status === "cancelled"
                  ? i <= 1
                  : i <= current
                : i === 0;
              return <span key={step} className={`step ${done ? "done" : ""}`}>{i + 1}. {step}</span>;
            })}
            {detail && (detail.status === "failed" || detail.status === "blocked" || detail.status === "cancelled") && (
              <span className="step" style={{ color: "var(--accent-red)" }}>⚠ {detail.status}</span>
            )}
          </div>
          <div className="logs" style={{ marginTop: 12, maxHeight: 300 }}>
            {logs.map((line) => (
              <div key={line.id} className={`log-line ${line.level}`}>
                <span className="log-time">{line.timestamp}</span>{line.message}
              </div>
            ))}
            {logs.length === 0 && <div className="muted small">Đang chờ log…</div>}
          </div>
          <Link className="link small" href="/jobs">Mở Job Center đầy đủ →</Link>
        </div>
      )}

      <div className="card" style={{ marginTop: 14 }}>
        <h2>Job gần đây</h2>
        {jobs.length === 0 ? (
          <div className="empty">Chưa có job. Chọn một hành động ở trên để bắt đầu.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Workflow</th><th>Kênh</th><th>Trạng thái</th><th>Thời gian</th><th>Output / lỗi</th></tr></thead>
              <tbody>
                {jobs.slice(0, 8).map((job) => (
                  <tr
                    key={job.id}
                    className="clickable"
                    onClick={() => setSelectedJob(job.id)}
                    title="Nhấn để xem tiến trình chi tiết"
                  >
                    <td className="mono small">{job.id}</td>
                    <td>/{job.workflow} {job.args}</td>
                    <td>{job.channel}</td>
                    <td><span className={`pill ${job.status === "succeeded" ? "green" : job.status === "failed" || job.status === "blocked" ? "red" : "amber"}`}>{job.status}</span></td>
                    <td className="small muted">{job.created_at}</td>
                    <td className="small">{job.output_path ?? <span className="muted">{job.error ?? "—"}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Link className="link small" href="/jobs">Mở Job Center →</Link>
      </div>
    </>
  );
}
