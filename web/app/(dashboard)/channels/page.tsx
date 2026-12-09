"use client";

import { useEffect, useState } from "react";

export default function ChannelsPage() {
  const [csrf, setCsrf] = useState("");
  const [youtube, setYoutube] = useState(false);
  const [packStatus, setPackStatus] = useState("");

  useEffect(() => {
    void (async () => {
      const s = await fetch("/api/session").then((r) => r.json());
      setCsrf(s.csrf ?? "");
    })();
    void fetch("/api/system")
      .then((r) => r.json())
      .then((d) => setYoutube(Boolean(d.snapshot?.flags?.youtube_enabled)))
      .catch(() => undefined);
  }, []);

  async function preparePack(channel: "youtube" | "tiktok") {
    setPackStatus(`Đang đóng gói ${channel}…`);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workflow: "daily-pack", args: `${channel}-pack`, channel, csrf }),
    });
    const d = await res.json().catch(() => ({}));
    setPackStatus(
      res.ok
        ? `Đã tạo job ${d.jobId} — file nằm trong output/ chờ tải thủ công.`
        : (d.error ?? "Lỗi"),
    );
  }

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Channel Manager</span>
          <h1>Quản lý kênh</h1>
          <p>YouTube triển khai trước · TikTok active song song · không tự động đăng.</p>
        </div>
      </div>
      <div className="grid cols-2">
        <div className="card" style={{ borderColor: "rgba(239,68,68,0.55)" }}>
          <div className="row">
            <h2 style={{ margin: 0 }}>YouTube</h2>
            <span className="pill red">ƯU TIÊN / ĐANG CHẠY</span>
          </div>
          <p className="muted small">
            Kênh mặc định mới · Composition 9:16 cho Shorts; renderer ngang 16:9 mới ở mức experimental, chưa QA production. Editorial safety đầy đủ 10 vị trí. Feature flag{" "}
            <span className="mono">YOUTUBE_ENABLED={String(youtube)}</span>.
          </p>
          <div className="row" style={{ marginTop: 12 }}>
            <span className="pill">Title</span><span className="pill">Thumbnail</span>
            <span className="pill">Description</span><span className="pill">Hashtags</span>
            <span className="pill">End card</span>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn primary" onClick={() => void preparePack("youtube")}>
              Đóng gói nội dung YouTube
            </button>
          </div>
          <p className="small" style={{ marginTop: 10 }}>{packStatus}</p>
          <p className="muted small">
            Không gọi YouTube API. Không tự upload. MCP <span className="mono">youtube</span> vẫn giữ nguyên trạng thái disabled.
          </p>
        </div>

        <div className="card">
          <div className="row"><h2 style={{ margin: 0 }}>TikTok</h2><span className="pill red">ACTIVE</span></div>
          <p className="muted small">Giữ nguyên · video dọc 9:16 · tái dùng preset render hiện có.</p>
          <div className="row" style={{ marginTop: 12 }}>
            <span className="pill">Hook</span><span className="pill">Caption</span><span className="pill">Hashtag</span>
            <span className="pill">Cover</span><span className="pill">Mô tả</span>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={() => void preparePack("tiktok")}>
              Đóng gói nội dung TikTok
            </button>
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>
            Chạy song song, không bị ẩn. Safety chung áp dụng; adapter riêng của TikTok sẽ làm ở giai đoạn sau.
          </p>
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>Nội dung chờ đăng</h3>
        <p className="muted small">Chưa có auto-publish. Mọi đầu ra ở output/ chờ người duyệt.</p>
      </div>
    </>
  );
}
