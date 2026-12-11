"use client";

import { useEffect, useState } from "react";

interface Candidate {
  candidate_id: string;
  event_title: string;
  verification_status: string;
  publication_status: string;
  independent_origin_count: number | string;
  unresolved_questions?: string[];
  factual_conflicts?: unknown[];
  status_history?: unknown[];
  category?: string;
  priority_score?: number;
}

interface ResearchFile {
  date: string;
  path: string;
  count: number;
  updated: string;
}

export default function ResearchDeskPage() {
  const [files, setFiles] = useState<ResearchFile[]>([]);
  const [date, setDate] = useState("");
  const [record, setRecord] = useState<{ candidates: Candidate[] } | null>(null);
  const [csrf, setCsrf] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      const [n, s] = await Promise.all([fetch("/api/news").then((r) => r.json()), fetch("/api/session").then((r) => r.json())]);
      setFiles(n.researchFiles ?? []);
      setCsrf(s.csrf ?? "");
      if (n.researchFiles?.[0]?.date) setDate(n.researchFiles[0].date);
    })();
  }, []);

  useEffect(() => {
    if (!date) return;
    fetch(`/api/library?date=${encodeURIComponent(date)}`)
      .then((r) => r.json())
      .then((d) => setRecord(d.research ?? null))
      .catch((e) => setError(String(e)));
  }, [date]);

  async function statusAction(candidateId: string, action: "verify" | "hold" | "approve" | "reject", humanConfirmed: boolean) {
    setError("");
    if (action === "approve" && !humanConfirmed) {
      setError("Approve cần xác nhận rõ ràng: tick vào ô xác nhận trước khi bấm.");
      return;
    }
    const args = action === "approve" ? `${candidateId} human-confirmed` : candidateId;
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workflow: `${action}-candidate`, args, channel: "youtube", workDate: date || undefined, csrf, candidateIds: [candidateId] }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? "Lỗi");
  }

  async function approveMany(targets: string[]) {
    if (!csrf || !targets.length || busy) return;
    const ok=window.confirm(`Xác nhận gửi ${targets.length} lệnh /approve-candidate cho hồ sơ ngày ${date}? Mỗi ứng viên sẽ được ghi riêng vào status_history. Không tạo kịch bản hay render.`);
    if(!ok)return;
    setBusy(true);setError("");
    try { const active=JSON.parse(localStorage.getItem("mk-workspace-session-context")||"null") as {id?:string;channel?:"youtube"|"tiktok"}|null;const res=await fetch("/api/approvals",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"candidate",targets,date,note:note||"Human approved via batch selection",channel:active?.channel??"youtube",sessionId:active?.id,csrf,confirmAll:true})});const data=await res.json();if(!res.ok)throw Error(data.error??"Batch không chạy được");setError(`Đã xếp hàng ${data.accepted} lệnh approve cho ngày ${data.date??date}. Theo dõi trạng thái ở Overview.`);setSelected([]); }
    catch(e){setError(e instanceof Error?e.message:"Lỗi batch approve")}finally{setBusy(false)}
  }
  const candidates=record?.candidates??[];
  const selectable=candidates.filter(c=>c.publication_status!=="approved");

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">Investigation Desk</span>
          <h1>Research Desk</h1>
          <p>Dữ liệu theo ngày, không ghi đè. Mâu thuẫn giữ cả hai phiên bản.</p>
        </div>
        <select value={date} onChange={(e) => setDate(e.target.value)} aria-label="Ngày nghiên cứu">
          {files.map((f) => <option key={f.date} value={f.date}>{f.date} ({f.count})</option>)}
        </select>
      </div>

      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="card" style={{ marginBottom: 14 }}>
        <div className="row">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú duyệt (audit trail)" style={{ flex: 1, minWidth: 240 }} />
          <span className="muted small">Ghi chú sẽ được lưu vào audit log</span>
        </div>
      </div>
      {candidates.length>0&&<div className="card" style={{marginBottom:14}}><div className="row"><label><input type="checkbox" checked={selectable.length>0&&selectable.every(c=>selected.includes(c.candidate_id))} onChange={e=>setSelected(e.target.checked?selectable.map(c=>c.candidate_id):[])} /> Chọn tất cả hồ sơ chưa duyệt ({selectable.length})</label><span className="muted small">Đã chọn {selected.length}</span><div className="spacer"/><button className="btn primary" disabled={!selected.length||busy} onClick={()=>void approveMany(selected)}>{busy?"Đang gửi tuần tự…":`Duyệt ${selected.length} đã chọn`}</button></div></div>}

      {(record?.candidates ?? []).length === 0 ? (
        <div className="empty">Chưa có ứng viên cho ngày này. Chạy /research-candidates từ Overview.</div>
      ) : (
        <div className="grid cols-2">
          {(record?.candidates ?? []).map((c) => (
            <div className="card" key={c.candidate_id}>
              <div className="row">
                <input type="checkbox" aria-label={`Chọn ${c.candidate_id}`} checked={selected.includes(c.candidate_id)} disabled={c.publication_status==="approved"} onChange={e=>setSelected(prev=>e.target.checked?[...prev,c.candidate_id]:prev.filter(id=>id!==c.candidate_id))}/>
                <strong>{c.event_title}</strong>
                <div className="spacer" />
                <span className="pill mono">{c.candidate_id}</span>
              </div>
              <div className="row" style={{ marginTop: 8 }}>
                <span className={`pill ${c.verification_status === "confirmed" ? "green" : c.verification_status === "disputed" ? "red" : "amber"}`}>{c.verification_status}</span>
                <span className="pill">{c.publication_status}</span>
                <span className="pill blue">nguồn gốc độc lập: {c.independent_origin_count}</span>
                {typeof c.priority_score === "number" && <span className="pill">priority {c.priority_score}</span>}
              </div>
              {Boolean(c.unresolved_questions?.length) && (
                <div className="small" style={{ marginTop: 10 }}>
                  <div className="muted">Câu hỏi còn mở:</div>
                  {c.unresolved_questions?.slice(0, 4).map((q, i) => <div key={i}>• {q}</div>)}
                </div>
              )}
              {Boolean(c.factual_conflicts?.length) && (
                <div className="small" style={{ marginTop: 8 }}>
                  <span className="pill amber">Có xung đột số liệu — giữ cả hai phiên bản</span>
                </div>
              )}
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn small" onClick={() => void statusAction(c.candidate_id, "verify", false)}>Verify</button>
                <button className="btn small" onClick={() => void statusAction(c.candidate_id, "hold", false)}>Hold</button>
                <button className="btn small danger" onClick={() => void statusAction(c.candidate_id, "reject", false)}>Reject</button>
                <button
                  className="btn small primary"
                  disabled={busy}
                  onClick={() => {
                    const ok = window.confirm(`Bạn xác nhận duyệt ${c.candidate_id}? Ghi chú: ${note || "(trống)"}`);
                    if (ok) void statusAction(c.candidate_id, "approve", true);
                  }}
                >Approve</button>
              </div>
              <div className="muted small" style={{ marginTop: 8 }}>
                status_history: {Array.isArray(c.status_history) ? c.status_history.length : 0} lần đổi · {date}/candidates.json
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
