"use client";

import { useEffect, useState } from "react";

interface Target {
  path: string;
  kind: "file" | "directory";
  size: number;
  files: number;
  reason: string;
  scope: string;
}
interface Plan {
  date: string | null;
  scope: string;
  targets: Target[];
  protected: string[];
  totalFiles: number;
  totalBytes: number;
  generatedAt: string;
}

const SCOPES = [
  { value: "temporary", label: "File tạm trong tmp/", hint: "Cache, output trung gian — không đụng dữ liệu nghiên cứu." },
  { value: "day", label: "Dọn theo ngày", hint: "Scan/audio/daily-pack của một ngày cụ thể." },
  { value: "dashboard", label: "State dashboard", hint: "Chỉ SQLite job/log/audit — mất lịch sử job trên web." },
  { value: "all-generated", label: "Tạm + theo ngày", hint: "Gộp 2 nhóm trên; vẫn giữ mọi file được bảo vệ." },
] as const;

function mb(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function CleanupPage() {
  const [scope, setScope] = useState<string>("temporary");
  const [date, setDate] = useState(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()));
  const [csrf, setCsrf] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then((d) => setCsrf(d.csrf ?? "")).catch(() => undefined);
  }, []);

  async function preview() {
    setBusy(true);
    setError("");
    setResult("");
    const params = new URLSearchParams({ scope });
    if (scope === "day" || scope === "all-generated") params.set("date", date);
    try {
      const res = await fetch(`/api/cleanup?${params.toString()}`);
      const d = await res.json();
      if (d.error) throw new Error(d.error);
      setPlan(d.plan);
      setDeletePassword("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi");
      setPlan(null);
    } finally {
      setBusy(false);
    }
  }

  async function execute() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, date: scope === "day" || scope === "all-generated" ? date : undefined, password: deletePassword, confirm: `XOÁ ${scope.toUpperCase()}`, csrf }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Lỗi");
      setResult(`Đã xoá ${d.count} path. Backup: ${d.backedUp}`);
      setPlan(null);
      await preview();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Operations</span>
          <h1>Dọn dẹp dự án</h1>
          <p>Luôn preview trước · xoá có backup · không đụng file được bảo vệ.</p>
        </div>
      </div>

      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}
      {result && <div className="card" style={{ marginBottom: 12, borderColor: "rgba(16,185,129,0.5)" }}>{result}</div>}

      <div className="card">
        <h3>1. Chọn phạm vi</h3>
        <div className="grid cols-2">
          {SCOPES.map((s) => (
            <div
              key={s.value}
              className={`card clickable ${scope === s.value ? "" : "muted"}`}
              style={{ borderColor: scope === s.value ? "var(--accent-red)" : undefined }}
              onClick={() => { setScope(s.value); setPlan(null); }}
            >
              <strong>{s.label}</strong>
              <div className="muted small">{s.hint}</div>
            </div>
          ))}
        </div>
        {(scope === "day" || scope === "all-generated") && (
          <div style={{ marginTop: 12 }}>
            <label>Ngày (YYYY-MM-DD, giờ Việt Nam)</label>
            <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setPlan(null); }} />
          </div>
        )}
        <button className="btn primary" style={{ marginTop: 14 }} disabled={busy} onClick={() => void preview()}>
          {busy ? "Đang kiểm tra…" : "Preview (dry run)"}
        </button>
      </div>

      {plan && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3>2. Danh sách path cần xoá (Preview)</h3>
          <p className="muted small">
            {plan.targets.length} path · {plan.totalFiles} file · {mb(plan.totalBytes)} · tạo lúc {plan.generatedAt}
          </p>
          {plan.targets.length === 0 ? (
            <div className="empty">Không có file nào khớp phạm vi này.</div>
          ) : (
            <div className="table-wrap" style={{ maxHeight: 360, overflow: "auto" }}>
              <table>
                <thead><tr><th>Path</th><th>Loại</th><th>File</th><th>Dung lượng</th><th>Lý do</th></tr></thead>
                <tbody>
                  {plan.targets.map((t) => (
                    <tr key={t.path}>
                      <td className="mono small">{t.path}</td>
                      <td><span className="pill">{t.kind}</span></td>
                      <td className="small">{t.files}</td>
                      <td className="small">{mb(t.size)}</td>
                      <td className="small muted">{t.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {plan.targets.length > 0 && <p className="muted small">Danh sách bên trên là chính xác các path sẽ được backup rồi xóa khi xác nhận.</p>}
          <h3 style={{ marginTop: 16 }}>3. Xác nhận xoá</h3>
          <p className="muted small">
            Mọi path sẽ được copy sang <span className="mono">backups/cleanup-&lt;timestamp&gt;/</span> trước khi xoá.
            Các path bảo vệ (AGENTS.md, cấu hình, research, script, output, HTML safety…) không bao giờ nằm trong plan.
          </p>
          <div className="row" style={{ marginTop: 10 }}>
            <input
              type="password"
              inputMode="numeric"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Mật khẩu xác nhận"
              style={{ minWidth: 220 }}
              autoComplete="current-password"
            />
            <button className="btn danger" disabled={busy || !plan.targets.length || deletePassword !== "123"} onClick={() => void execute()}>
              Xoá có backup
            </button>
          </div>
          <details style={{ marginTop: 14 }}>
            <summary className="muted small">Danh sách path được bảo vệ ({plan.protected.length})</summary>
            <div className="row" style={{ marginTop: 8 }}>
              {plan.protected.map((p) => <span key={p} className="pill">{p}</span>)}
            </div>
          </details>
        </div>
      )}
    </>
  );
}
