"use client";

import { useEffect, useState } from "react";

interface LibraryFile { name: string; path: string; updated: string }

export default function ScriptStudioPage() {
  const [scripts, setScripts] = useState<LibraryFile[]>([]);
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
      setScripts(lib.scripts ?? []);
      setCsrf(session.csrf ?? "");
      if (lib.scripts?.[0]) setSelected(lib.scripts[0].name);
    })();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const active = scripts.find((s) => s.name === selected);
    if (!active) return;
    fetch(`/api/file?path=${encodeURIComponent(active.path)}`)
      .then((r) => r.json())
      .then((d) => (d.text !== undefined ? setText(d.text) : setError(d.error ?? "Không đọc được file")))
      .catch((e) => setError(String(e)));
  }, [selected, scripts]);

  async function run(workflow: "write-news" | "youtube-safe-check", args: string) {
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workflow, args, channel: "youtube", csrf }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? "Lỗi");
    else setError("");
  }

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Script Studio</span>
          <h1>Biên tập kịch bản</h1>
          <p>Cấu trúc: chuyện gì xảy ra → bằng chứng → vì sao quan trọng → ảnh hưởng → điều cần theo dõi.</p>
        </div>
      </div>
      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}
      <div className="grid cols-2">
        <div className="card">
          <h3>Kịch bản hiện có</h3>
          <div className="table-wrap" style={{ maxHeight: 480, overflow: "auto" }}>
            <table>
              <thead><tr><th>File</th><th>Cập nhật</th></tr></thead>
              <tbody>
                {scripts.map((s) => (
                  <tr key={s.name} onClick={() => setSelected(s.name)} style={{ cursor: "pointer" }}>
                    <td className={selected === s.name ? "link" : ""}>{s.name}</td>
                    <td className="small muted">{s.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <input placeholder="Đề tài / candidate ID" id="script-topic" style={{ flex: 1 }} />
            <button className="btn primary" onClick={() => {
              const el = document.getElementById("script-topic") as HTMLInputElement | null;
              void run("write-news", el?.value ?? "");
            }}>Viết kịch bản</button>
          </div>
        </div>
        <div className="card">
          <h3>Editor — {selected || "chưa chọn"}</h3>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={16} style={{ width: "100%" }} aria-label="Nội dung kịch bản (read-only trên web)" readOnly />
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn" onClick={() => void run("youtube-safe-check", selected)}>Chạy safety check</button>
            <span className="muted small">Bản chỉnh lưu riêng, không ghi đè bản gốc.</span>
          </div>
          <div className="muted small" style={{ marginTop: 10 }}>
            FACTS · VOICEOVER · ON-SCREEN · VISUALS · SOURCES · OPEN QUESTIONS
          </div>
        </div>
      </div>
    </>
  );
}
