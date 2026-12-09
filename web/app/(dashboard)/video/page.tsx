"use client";

import { useEffect, useState } from "react";

interface Storyboard { name: string; path: string; updated: string }
interface Video { name: string; path: string; size: number; updated: string }

export default function VideoStudioPage() {
  const [storyboards, setStoryboards] = useState<Storyboard[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedBoard, setSelectedBoard] = useState("");
  const [boardText, setBoardText] = useState("");
  const [csrf, setCsrf] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      const [lib, session] = await Promise.all([
        fetch("/api/library").then((r) => r.json()),
        fetch("/api/session").then((r) => r.json()),
      ]);
      setStoryboards(lib.storyboards ?? []);
      setVideos(lib.videos ?? []);
      setCsrf(session.csrf ?? "");
      if (lib.storyboards?.[0]) setSelectedBoard(lib.storyboards[0].path);
    })();
  }, []);

  useEffect(() => {
    if (!selectedBoard) return;
    fetch(`/api/file?path=${encodeURIComponent(selectedBoard)}`)
      .then((r) => r.json())
      .then((d) => setBoardText(d.text ?? d.error ?? ""))
      .catch((e) => setError(String(e)));
  }, [selectedBoard]);

  async function render(mode: "preview" | "production") {
    setError("");
    const slug = (document.getElementById("render-slug") as HTMLInputElement | null)?.value?.trim() ?? "";
    if (!slug) { setError("Nhập slug/storyboard id"); return; }
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workflow: "render-video",
        args: mode === "production" ? `${slug} production` : `${slug} preview`,
        channel: "youtube",
        csrf,
      }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) setError(d.error ?? "Lỗi");
  }

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Creator Studio</span>
          <h1>Video Studio</h1>
          <p>Tái dùng Remotion hiện hữu · preview và production là hai hành động riêng · concurrency 1.</p>
        </div>
      </div>
      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}
      <div className="grid cols-2">
        <div className="card">
          <h3>Storyboard</h3>
          <select value={selectedBoard} onChange={(e) => setSelectedBoard(e.target.value)} style={{ width: "100%" }}>
            {storyboards.map((s) => <option key={s.path} value={s.path}>{s.name}</option>)}
          </select>
          <pre className="logs" style={{ maxHeight: 420, overflow: "auto", whiteSpace: "pre-wrap" }}>{boardText.slice(0, 12000)}</pre>
        </div>
        <div className="card">
          <h3>Render</h3>
          <label>Slug / composition id</label>
          <input id="render-slug" placeholder="ban-tin-5-tin-2026-12-08" style={{ width: "100%" }} />
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn" onClick={() => void render("preview")}>Render preview</button>
            <button className="btn primary" onClick={() => void render("production")}>Render production</button>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>
            Production cần approval từ Safety Desk. RED chặn; YELLOW chỉ preview có watermark REVIEW ONLY.
            Không tự upload/publish.
          </p>
          <h3 style={{ marginTop: 18 }}>Video trong output/</h3>
          <div className="table-wrap" style={{ maxHeight: 300, overflow: "auto" }}>
            <table>
              <thead><tr><th>File</th><th>Dung lượng</th><th>Ngày</th></tr></thead>
              <tbody>
                {videos.map((v) => (
                  <tr key={v.path}>
                    <td className="small"><a className="link" href={`/api/media?path=${encodeURIComponent(v.path)}`} target="_blank" rel="noreferrer">{v.name}</a></td>
                    <td className="small">{(v.size / 1024 / 1024).toFixed(1)} MB</td>
                    <td className="small muted">{v.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
