"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

const NAV = [
  { href: "/", label: "Overview", icon: "◇" },
  { href: "/news", label: "News Desk", icon: "▤" },
  { href: "/research", label: "Research Desk", icon: "⌕" },
  { href: "/script", label: "Script Studio", icon: "✎" },
  { href: "/safety", label: "Safety & Copyright", icon: "⛨" },
  { href: "/video", label: "Video Studio", icon: "▶" },
  { href: "/channels", label: "Channel Manager", icon: "▣" },
  { href: "/jobs", label: "Jobs & Logs", icon: "≡" },
  { href: "/system", label: "MCP & System", icon: "◉" },
  { href: "/cleanup", label: "Dọn dẹp dự án", icon: "⌫" },
];

export function Shell({ children, user }: { children: React.ReactNode; user: string }) {
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Image src="/brand/logo.png" alt="MẮT KỂ" width={38} height={38} priority />
          <div className="brand-text">
            <strong>MẮT KỂ</strong>
            <span>NEWSROOM & STUDIO</span>
          </div>
        </div>
        <div className="nav-section">Điều hành</div>
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`nav-link ${active ? "active" : ""}`}>
              <span>{item.icon} {item.label}</span>
            </Link>
          );
        })}
        <div className="nav-section">Kênh</div>
        <div className="nav-link active"><span>▶ YouTube</span><span className="badge">LIVE</span></div>
        <div className="nav-link active"><span>▣ TikTok</span><span className="badge">LIVE</span></div>
        <div className="spacer" />
        <div className="nav-section">Phiên</div>
        <div className="nav-link"><span className="muted small">Admin: {user}</span></div>
        <button className="btn small" onClick={logout}>Đăng xuất</button>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
