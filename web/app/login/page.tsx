"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [csrf, setCsrf] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    fetch("/api/session")
      .then((r) => r.json())
      .then((d) => {
        setCsrf(d.csrf ?? "");
        setNeedsSetup(Boolean(d.needsSetup));
        if (d.authenticated) router.replace("/");
      })
      .catch(() => setError("Không kết nối được backend"));
  }, [router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, csrf }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Đăng nhập thất bại");
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <Image src="/brand/logo.png" alt="MẮT KỂ" width={54} height={54} priority />
        <h1>MẮT KỂ MEDIA</h1>
        <span className="tagline">Nhìn sự kiện – Hiểu bản chất – Kể sự thật</span>
        <form onSubmit={submit}>
          <div>
            <label>{needsSetup ? "Mật khẩu khởi tạo (tối thiểu 12 ký tự)" : "Mật khẩu quản trị"}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              minLength={needsSetup ? 12 : 1}
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button className="btn primary" disabled={busy || !csrf} type="submit">
            {busy ? "Đang xác thực…" : needsSetup ? "Khởi tạo và đăng nhập" : "Đăng nhập"}
          </button>
        </form>
        <div className="hint">Single-admin · phiên 8 giờ · cookie HttpOnly + CSRF</div>
      </div>
    </div>
  );
}
