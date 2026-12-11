"use client";

import { useEffect, useState } from "react";
import { renderApprovalTarget } from "@/lib/approvals";

const SLOTS = [
  "YouTube title", "Thumbnail text", "Hook 0–5 giây", "Voice-over", "Subtitle",
  "Text overlay", "Infographic", "Footage", "Description", "Hashtag/tags",
];

interface Report { name: string; path: string; date: string; updated: string }

export default function SafetyPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState("");
  const [text, setText] = useState("");
  const [csrf, setCsrf] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      const [lib, session] = await Promise.all([
        fetch("/api/library").then((r) => r.json()),
        fetch("/api/session").then((r) => r.json()),
      ]);
      setReports(lib.safetyReports ?? []);
      setCsrf(session.csrf ?? "");
      if (lib.safetyReports?.[0]) setSelected(lib.safetyReports[0].path);
    })();
  }, []);

  useEffect(() => {
    if (!selected) return;
    fetch(`/api/file?path=${encodeURIComponent(selected)}`)
      .then((r) => r.json())
      .then((d) => setText(d.text ?? d.error ?? ""))
      .catch((e) => setError(String(e)));
  }, [selected]);

  async function recordApproval(kind: "script" | "render", note: string) {
    // Render approvals must use the same canonical target as /api/jobs (slug),
    // not the safety report path, otherwise production render stays locked (B-30).
    const target = kind === "render" ? renderApprovalTarget(selected) : selected;
    if (!target) {
      setError("Chọn một báo cáo safety trước khi duyệt.");
      return;
    }
    const res = await fetch("/api/approvals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, target, note, csrf }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) setError(d.error ?? "Lỗi");
    else setError("");
  }

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Safety &amp; Copyright Guard</span>
          <h1>Kiểm tra an toàn biên tập</h1>
          <p>10 vị trí riêng biệt · copyright · AI disclosure · originality · không cấm từ khóa máy móc.</p>
        </div>
      </div>
      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}
      <div className="grid cols-2">
        <div className="card">
          <h3>Báo cáo safety hiện có</h3>
          <select value={selected} onChange={(e) => setSelected(e.target.value)} style={{ width: "100%" }}>
            {reports.map((r) => <option key={r.path} value={r.path}>{r.date} — {r.name}</option>)}
          </select>
          <div className="row" style={{ marginTop: 12 }}>
            <input id="safety-topic" placeholder="slug kịch bản cần check" style={{ flex: 1 }} />
            <button className="btn primary" onClick={() => {
              const el = document.getElementById("safety-topic") as HTMLInputElement | null;
              void fetch("/api/jobs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ workflow: "youtube-safe-check", args: el?.value ?? "", channel: "youtube", csrf }),
              });
            }}>Chạy check</button>
          </div>
          <h3 style={{ marginTop: 18 }}>10 vị trí bắt buộc</h3>
          <div className="row">{SLOTS.map((s, i) => <span key={s} className="pill">{i + 1}. {s}</span>)}</div>
        </div>
        <div className="card">
          <h3>Nội dung báo cáo</h3>
          <div className="logs" style={{ maxHeight: 500 }}>
            {text.split("\n").slice(0, 400).map((line, i) => (
              <div className={`log-line ${/RED|BLOCK/i.test(line) ? "error" : /YELLOW|REVIEW ONLY/i.test(line) ? "warn" : ""}`} key={i}>
                {line || "\u00a0"}
              </div>
            ))}
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={() => void recordApproval("script", "editor approved script after safety review")}>Duyệt kịch bản</button>
            <button className="btn" onClick={() => void recordApproval("render", "human confirmed production render")}>Xác nhận render</button>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>
            GREEN → tiếp tục sau duyệt · YELLOW → chỉ preview REVIEW ONLY · RED → chặn production render.
            TikTok dùng platform-specific adapter riêng; check này không tự động bảo đảm tuân thủ TikTok.
          </p>
        </div>
      </div>
    </>
  );
}
