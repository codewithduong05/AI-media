import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, AudioLines, Check, CircleAlert, FileCheck2, FileText, Film, ListChecks, Plus, Save, SearchCheck, Sparkles, Trash2, Video, WandSparkles } from "lucide-react";
import { api, fileUrl, formatDate } from "../api";
import type { JobRecord, ProjectDetail, Scene } from "../types";
import { Badge, Card, EmptyState, Field, PageHeader } from "./ui";

type Tab = "brief" | "research" | "script" | "storyboard" | "voice" | "render" | "qa" | "seo";
const tabs: Array<{ key: Tab; label: string; icon: typeof FileText }> = [
  { key: "brief", label: "Brief", icon: FileText }, { key: "research", label: "Nghiên cứu", icon: SearchCheck }, { key: "script", label: "Kịch bản", icon: FileText }, { key: "storyboard", label: "Storyboard", icon: Film }, { key: "voice", label: "Giọng đọc", icon: AudioLines }, { key: "render", label: "Render", icon: Video }, { key: "qa", label: "Kiểm tra QA", icon: ListChecks }, { key: "seo", label: "SEO & đóng gói", icon: WandSparkles },
];
const visualTypes: Array<{ value: Scene["visualType"]; label: string }> = [
  { value: "diagram", label: "Sơ đồ / Remotion 2D" }, { value: "character", label: "Nhân vật hoạt hình" }, { value: "map", label: "Bản đồ" }, { value: "chart", label: "Biểu đồ" }, { value: "typography", label: "Typography" }, { value: "photo", label: "Ảnh tư liệu" }, { value: "generated-still", label: "Ảnh tạo sinh" }, { value: "generated-clip", label: "Clip tạo sinh" },
];
const sceneStatuses: Array<{ value: Scene["status"]; label: string }> = [{ value: "draft", label: "Bản nháp" }, { value: "needs_review", label: "Cần xem lại" }, { value: "ready", label: "Sẵn sàng" }, { value: "approved", label: "Đã duyệt" }];

function emptyScene(startSec: number): Scene {
  return { id: crypto.randomUUID(), title: "Cảnh mới", startSec, durationSec: 5, narration: "", onScreen: "", objective: "", visualDescription: "", visualType: "diagram", motion: "", assetPath: "", status: "draft" };
}
function parseList(value: string) { return value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean); }
/** Pipeline QA có thể trả checklist dạng object — luôn chuẩn hóa về mảng cho UI. */
function normalizeQa(qa: ProjectDetail["qa"] | undefined) {
  const raw = qa ?? { status: "NOT_STARTED", checklist: [], notes: "" };
  const checklist = Array.isArray(raw.checklist)
    ? raw.checklist
    : Object.entries(raw.checklist ?? {}).map(([label, checked]) => ({ label, checked: Boolean(checked) }));
  return { ...raw, checklist } as ProjectDetail["qa"];
}
export function ProjectWorkspace({ project, initialTab, allRenders, onRefresh, onBack, notify }: { project: ProjectDetail | null; initialTab?: string; allRenders: Array<{ name: string; path: string; bytes: number; updatedAt: string }>; onRefresh: () => Promise<void>; onBack: () => void; notify: (message: string, error?: boolean) => void }) {
  const [tab, setTab] = useState<Tab>("brief");
  const [detail, setDetail] = useState<ProjectDetail | null>(project);
  const [scriptDraft, setScriptDraft] = useState(project?.script ?? "");
  const [researchDraft, setResearchDraft] = useState(project?.research ?? { summary: "", confidence: "unverified" as const, sources: [], verificationNotes: "" });
  const [storyboardDraft, setStoryboardDraft] = useState<Scene[]>(project?.storyboard.scenes ?? []);
  const [qaDraft, setQaDraft] = useState(normalizeQa(project?.qa));
  const [seoDraft, setSeoDraft] = useState(project?.seo ?? { titleOptions: [], description: "", hashtags: [], tags: [], thumbnailText: "", thumbnailPrompt: "" });
  const [busy, setBusy] = useState(false);
  const [jobs, setJobs] = useState<JobRecord[]>(project?.jobs ?? []);
  const pollFailed = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    setDetail(project);
    // Không đè các bản nháp đang chỉnh dù server vừa cập nhật (H3).
    if (!dirty.current && !busy) {
      setScriptDraft(project?.script ?? "");
      setResearchDraft(project?.research ?? { summary: "", confidence: "unverified", sources: [], verificationNotes: "" });
      setStoryboardDraft(project?.storyboard.scenes ?? []);
      setQaDraft(normalizeQa(project?.qa));
      setSeoDraft(project?.seo ?? { titleOptions: [], description: "", hashtags: [], tags: [], thumbnailText: "", thumbnailPrompt: "" });
    }
    setJobs(project?.jobs ?? []);
    setTab((tabs.some((item) => item.key === initialTab) ? initialTab : "brief") as Tab);
  }, [project?.track, project?.slug, project?.updatedAt, initialTab, busy]);

  useEffect(() => {
    if (!project) return;
    let live = true;
    const load = async () => {
      try {
        const result = await api<{ project: ProjectDetail }>(`/api/projects/${project.track}/${project.slug}`);
        if (live) { setDetail({ ...result.project, qa: normalizeQa(result.project.qa) }); setJobs(result.project.jobs); pollFailed.current = false; }
      } catch (error) { if (live && !pollFailed.current) { pollFailed.current = true; notify((error as Error).message, true); } }
    };
    void load();
    const timer = window.setInterval(() => { void load(); }, 4000);
    return () => { live = false; window.clearInterval(timer); };
  }, [project?.track, project?.slug, notify]);

  const task = async (url: string, body: unknown, success: string, method: "PUT" | "POST" = "PUT") => {
    if (!detail) return;
    setBusy(true);
    try {
      await api(url, { method, body: JSON.stringify(body) });
      dirty.current = false;
      await onRefresh();
      const refreshed = await api<{ project: ProjectDetail }>(`/api/projects/${detail.track}/${detail.slug}`);
      setDetail(refreshed.project); setJobs(refreshed.project.jobs); notify(success);
    } catch (error) { notify((error as Error).message, true); }
    finally { setBusy(false); }
  };
  const saveScript = () => task(`/api/projects/${detail!.track}/${detail!.slug}/script`, { content: scriptDraft }, "Đã lưu kịch bản.");
  const saveResearch = () => task(`/api/projects/${detail!.track}/${detail!.slug}/research`, researchDraft, "Đã lưu tài liệu nghiên cứu.");
  const saveStoryboard = () => task(`/api/projects/${detail!.track}/${detail!.slug}/storyboard`, { scenes: storyboardDraft }, "Đã lưu storyboard và cập nhật beats.json.");
  const saveQa = () => task(`/api/projects/${detail!.track}/${detail!.slug}/qa`, qaDraft, "Đã lưu checklist QA.");
  const saveSeo = () => task(`/api/projects/${detail!.track}/${detail!.slug}/seo`, seoDraft, "Đã lưu metadata SEO.");
  if (!detail) return <EmptyState icon={Film} title="Đang tải không gian video" detail="Đọc tài liệu cục bộ của tập…" />;

  const sourceCount = Array.isArray(researchDraft.sources) ? researchDraft.sources.length : 0;
  const voiceLines = Array.isArray(detail.beats.vo) ? detail.beats.vo as Array<Record<string, any>> : [];
  const hasAudio = (detail.track === "shorts" && Boolean(detail.beats.voiceStatus?.startsWith("local:vieneu"))) || jobs.some((job) => job.type === "vietnamese-tts" && job.status === "completed");
  const endTime = storyboardDraft.reduce((max, scene) => Math.max(max, scene.startSec + scene.durationSec), 0);
  const warnings = storyboardDraft.flatMap((scene) => [
    !scene.visualDescription.trim() ? `${scene.title}: thiếu mô tả hình ảnh` : "",
    scene.visualType === "photo" && !scene.assetPath.trim() ? `${scene.title}: thiếu đường dẫn ảnh tư liệu` : "",
    !scene.narration.trim() ? `${scene.title}: chưa có narration` : "",
  ]).filter(Boolean);
  const matchingRenders = detail.renders.length ? detail.renders : allRenders.filter((render) => render.name.toLowerCase().includes(detail.slug.toLowerCase()) || (detail.compositionId && render.name.toLowerCase().includes(detail.compositionId.toLowerCase())));
  const scriptApproved = Boolean(detail.project.scriptApprovedAt);
  const addScene = () => { const start = Math.max(0, endTime); setStoryboardDraft((current) => [...current, emptyScene(start)]); };
  const changeScene = (id: string, patch: Partial<Scene>) => setStoryboardDraft((current) => current.map((scene) => scene.id === id ? { ...scene, ...patch } : scene));
  const moveScene = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= storyboardDraft.length) return;
    const next = [...storyboardDraft]; [next[index], next[target]] = [next[target], next[index]];
    let cursor = 0;
    for (const scene of next) { scene.startSec = Number(cursor.toFixed(2)); cursor += scene.durationSec; }
    setStoryboardDraft(next);
  };
  const startVoice = async () => {
    if (!window.confirm("Tạo voice.wav bằng VieNeu local (Hải Đăng · 1.05) cho các dòng narration trong beats.json?")) return;
    setBusy(true);
    try {
      const result = await api<{ job: JobRecord }>(`/api/projects/${detail.track}/${detail.slug}/voice`, { method: "POST", body: "{}" });
      setJobs((current) => [result.job, ...current]); notify("Đã bắt đầu tác vụ TTS cục bộ.");
    } catch (error) { notify((error as Error).message, true); }
    finally { setBusy(false); }
  };
  const approveScript = async () => {
    setBusy(true);
    try {
      const result = await api<{ approvedAt: string }>(`/api/projects/${detail.track}/${detail.slug}/approve-script`, { method: "POST", body: "{}" });
      const refreshed = await api<{ project: ProjectDetail }>(`/api/projects/${detail.track}/${detail.slug}`); setDetail(refreshed.project); notify(`Đã duyệt kịch bản · ${formatDate(result.approvedAt)}`);
    } catch (error) { notify((error as Error).message, true); }
    finally { setBusy(false); }
  };

  return <>
    <PageHeader eyebrow={`${detail.track.toUpperCase()} · ${detail.slug}`} title={detail.title} description={`${detail.topic} · ${detail.targetRuntimeSec} giây · cập nhật ${formatDate(detail.updatedAt)}`}
      actions={<><button className="button button-quiet" onClick={onBack}><ArrowLeft size={15} /> Danh sách</button><Badge value={detail.stages.qa === "ready" ? "PASS" : detail.status === "draft" ? "pending" : "needs_review"} /></>} />
    <Card className="workspace-shell">
      <div className="workspace-tabs" role="tablist">{tabs.map(({ key, label, icon: Icon }) => <button data-tab={key} className={tab === key ? "active" : ""} role="tab" aria-selected={tab === key} key={key} onClick={() => setTab(key)}><Icon size={15} />{label}{key === "storyboard" && storyboardDraft.length > 0 && <span className="tab-count">{storyboardDraft.length}</span>}</button>)}</div>
      <div className="workspace-content">
        {tab === "brief" && <div className="brief-view"><div className="brief-main"><span className="eyebrow">BRIEF · SHORTS 9:16</span><h2>{detail.title}</h2><p className="brief-question">{String(detail.project.centralQuestion ?? detail.research.centralQuestion ?? "Câu hỏi trung tâm chưa được điền.")}</p><div className="brief-description">{String(detail.project.summary ?? detail.research.summary ?? "Từ ý tưởng đã chọn, hoàn thiện mục tiêu và đối tượng xem trong phần ghi chú.")}</div><div className="brief-meta"><div><small>Ngôn ngữ</small><strong>Tiếng Việt</strong></div><div><small>Thời lượng</small><strong>{detail.targetRuntimeSec} giây</strong></div><div><small>Định dạng</small><strong>9:16 · 1080×1920</strong></div><div><small>Visual mặc định</small><strong>Remotion 2D</strong></div></div></div><div className="brief-side"><div className="side-note"><Sparkles size={17} /><div><strong>Quy tắc nội dung</strong><p>Kiểm chứng nguồn trước khi duyệt kịch bản. Mỗi cảnh cần nêu rõ người xem phải nhìn thấy gì để hiểu ý.</p></div></div><h3>Các chặng</h3>{Object.entries(detail.stages).map(([name, status]) => <div className="mini-stage" key={name}><span>{name}</span><Badge value={status} /></div>)}</div></div>}

        {tab === "research" && <div className="editor-page"><div className="editor-intro"><span className="eyebrow">NGHIÊN CỨU · LƯU NGUỒN</span><h2>Ghi lại điều đã tìm thấy và điều còn phải kiểm tra.</h2><p>Studio không tự tra cứu và không biến câu chưa kiểm chứng thành sự thật. Mỗi nguồn cần URL và ngày truy xuất.</p></div>
          <div className="field-pair"><Field label="Mức độ kiểm chứng"><select className="input" value={researchDraft.confidence ?? "unverified"} onChange={(e) => setResearchDraft((current) => ({ ...current, confidence: e.target.value as typeof researchDraft.confidence }))}><option value="unverified">Chưa xác minh</option><option value="unreviewed">Có nguồn, chưa đối chiếu</option><option value="reviewed">Đã xem lại</option><option value="verified">Đã kiểm chứng</option></select><small>Trạng thái do bạn xác nhận; Studio không kiểm chứng nội dung thay bạn.</small></Field><div className="research-stat"><strong>{sourceCount}</strong><span>nguồn đã lưu</span></div></div>
          <Field label="Tóm tắt nghiên cứu"><textarea className="input textarea" value={researchDraft.summary ?? ""} onChange={(e) => setResearchDraft((current) => ({ ...current, summary: e.target.value }))} placeholder="Ghi chú các phát hiện, bối cảnh và phần chưa chắc chắn." /></Field>
          <div className="card-head-inline"><div><h3>Nguồn / luận điểm</h3><p>Lưu URL gốc, nhận định được hỗ trợ và ngày truy cập.</p></div><button className="button button-small button-quiet" onClick={() => setResearchDraft((current) => ({ ...current, sources: [...(current.sources ?? []), { claim: "", url: "", accessedAt: new Date().toISOString().slice(0, 10) }] }))}><Plus size={14} /> Thêm nguồn</button></div>
          {(researchDraft.sources ?? []).map((source, index) => <div className="research-source-card" key={`${index}-${source.url}`}><span className="source-number">{String(index + 1).padStart(2, "0")}</span><div className="research-source-fields"><input className="input" value={source.claim} onChange={(e) => setResearchDraft((current) => ({ ...current, sources: (current.sources ?? []).map((item, i) => i === index ? { ...item, claim: e.target.value } : item) }))} placeholder="Luận điểm được nguồn hỗ trợ" /><div className="source-url-row"><input className="input" value={source.url} onChange={(e) => setResearchDraft((current) => ({ ...current, sources: (current.sources ?? []).map((item, i) => i === index ? { ...item, url: e.target.value } : item) }))} placeholder="https://..." /><input className="input date-input" type="date" value={(source.accessedAt ?? "").slice(0, 10)} onChange={(e) => setResearchDraft((current) => ({ ...current, sources: (current.sources ?? []).map((item, i) => i === index ? { ...item, accessedAt: e.target.value } : item) }))} /></div></div><button className="icon-button danger" onClick={() => setResearchDraft((current) => ({ ...current, sources: (current.sources ?? []).filter((_, i) => i !== index) }))} aria-label="Xóa nguồn"><Trash2 size={14} /></button></div>)}
          <Field label="Điểm còn cần xác minh"><textarea className="input textarea compact" value={researchDraft.verificationNotes ?? ""} onChange={(e) => setResearchDraft((current) => ({ ...current, verificationNotes: e.target.value }))} placeholder="Số liệu, tên riêng, ngày tháng, giả thuyết hoặc nguồn còn thiếu." /></Field>
          <div className="save-row"><span>{researchDraft.confidence === "verified" && sourceCount > 0 ? <><Check size={14} /> Đủ điều kiện để gửi kịch bản duyệt.</> : <><CircleAlert size={14} /> Cần nguồn và trạng thái đã kiểm chứng để duyệt kịch bản.</>}</span><button className="button button-primary" disabled={busy} onClick={() => void saveResearch()}><Save size={15} /> Lưu nghiên cứu</button></div>
        </div>}

        {tab === "script" && <div className="editor-page script-page"><div className="editor-intro"><span className="eyebrow">KỊCH BẢN · DUYỆT TRƯỚC KHI TẠO VOICE</span><h2>Khóa nội dung sau khi fact-check.</h2><p>Đừng để câu placeholder hoặc số liệu chưa có nguồn đi vào giọng đọc.</p></div><textarea className="input script-editor" value={scriptDraft} onChange={(e) => setScriptDraft(e.target.value)} spellCheck lang="vi" aria-label="Nội dung kịch bản" /><div className="script-actions"><div className={`approval-state ${scriptApproved ? "approved" : ""}`}><span className="status-light" />{scriptApproved ? `Đã duyệt · ${formatDate(String(detail.project.scriptApprovedAt))}` : "Chưa duyệt"}</div><div><button className="button button-quiet" disabled={busy} onClick={() => void saveScript()}><Save size={15} /> Lưu kịch bản</button><button className="button button-primary" disabled={busy || scriptApproved} onClick={() => void approveScript()}><Check size={15} /> Duyệt kịch bản</button></div></div>{!scriptApproved && <div className="notice-bar"><CircleAlert size={15} /> Điều kiện duyệt: có nguồn, nghiên cứu được đánh dấu đã kiểm chứng, và không còn placeholder trong script.</div>}</div>}

        {tab === "storyboard" && <div className="storyboard-page"><div className="storyboard-toolbar"><div><span className="eyebrow">SCENE CONTRACT · TIMELINE</span><h2>Storyboard</h2><p>{storyboardDraft.length} cảnh · tổng timeline đến {endTime.toFixed(1)}s / {detail.targetRuntimeSec}s</p></div><div><button className="button button-quiet" disabled={busy || endTime >= detail.targetRuntimeSec} onClick={addScene}><Plus size={15} /> Thêm cảnh</button><button className="button button-primary" disabled={busy} onClick={() => void saveStoryboard()}><Save size={15} /> Lưu storyboard</button></div></div>
          <div className="timeline"><div className="timeline-ruler"><span>0s</span><span>{Math.round(detail.targetRuntimeSec * .25)}s</span><span>{Math.round(detail.targetRuntimeSec * .5)}s</span><span>{Math.round(detail.targetRuntimeSec * .75)}s</span><span>{detail.targetRuntimeSec}s</span></div><div className="timeline-track">{storyboardDraft.map((scene, index) => <div key={scene.id} className={`timeline-block timeline-${scene.status}`} style={{ left: `${scene.startSec / detail.targetRuntimeSec * 100}%`, width: `${Math.max(1, scene.durationSec / detail.targetRuntimeSec * 100)}%` }} title={`${index + 1}. ${scene.title} · ${scene.startSec}s`}><span>{index + 1}. {scene.title}</span></div>)}</div></div>
          {warnings.length > 0 && storyboardDraft.length > 0 && <div className="notice-bar warning"><CircleAlert size={15} /> {warnings.length} mục cần hoàn thiện: {warnings.slice(0, 3).join(" · ")}{warnings.length > 3 ? " …" : ""}</div>}
          {storyboardDraft.length ? <div className="scene-list">{storyboardDraft.map((scene, index) => <Card className="scene-card" key={scene.id}><div className="scene-card-head"><div className="scene-index">{String(index + 1).padStart(2, "0")}</div><div className="scene-heading"><input className="scene-title-input" value={scene.title} onChange={(e) => changeScene(scene.id, { title: e.target.value })} aria-label={`Tên cảnh ${index + 1}`} /><span>{scene.startSec.toFixed(1)}–{(scene.startSec + scene.durationSec).toFixed(1)}s · {scene.visualType}</span></div><select className="input scene-status" value={scene.status} onChange={(e) => changeScene(scene.id, { status: e.target.value as Scene["status"] })} aria-label="Trạng thái cảnh">{sceneStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select><div className="scene-controls"><button className="icon-button" title="Chuyển lên" disabled={index === 0} onClick={() => moveScene(index, -1)}><ArrowUp size={14} /></button><button className="icon-button" title="Chuyển xuống" disabled={index === storyboardDraft.length - 1} onClick={() => moveScene(index, 1)}><ArrowDown size={14} /></button><button className="icon-button danger" title="Xóa cảnh" onClick={() => setStoryboardDraft((current) => current.filter((item) => item.id !== scene.id))}><Trash2 size={14} /></button></div></div>
            <div className="scene-fields"><Field label="Bắt đầu (giây)"><input className="input" type="number" min="0" max={detail.targetRuntimeSec} step="0.1" value={scene.startSec} onChange={(e) => changeScene(scene.id, { startSec: Number(e.target.value) })} /></Field><Field label="Thời lượng (giây)"><input className="input" type="number" min="0.25" max="120" step="0.25" value={scene.durationSec} onChange={(e) => changeScene(scene.id, { durationSec: Number(e.target.value) })} /></Field><Field label="Loại hình ảnh"><select className="input" value={scene.visualType} onChange={(e) => changeScene(scene.id, { visualType: e.target.value as Scene["visualType"] })}>{visualTypes.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}</select></Field><Field label="Text trên màn hình"><input className="input" value={scene.onScreen} onChange={(e) => changeScene(scene.id, { onScreen: e.target.value })} placeholder="Từ khóa ngắn, dễ đọc" /></Field><Field label="Lời narration"><textarea className="input textarea compact" value={scene.narration} onChange={(e) => changeScene(scene.id, { narration: e.target.value })} placeholder="Lời đọc của cảnh; dùng để tạo beats.json." /></Field><Field label="Mục tiêu giải thích"><textarea className="input textarea compact" value={scene.objective} onChange={(e) => changeScene(scene.id, { objective: e.target.value })} placeholder="Người xem cần hiểu điều gì?" /></Field><Field label="Mô tả hình ảnh"><textarea className="input textarea compact" value={scene.visualDescription} onChange={(e) => changeScene(scene.id, { visualDescription: e.target.value })} placeholder="Người xem cần nhìn thấy gì? Tránh chỉ lặp lại narration." /></Field><Field label="Chuyển động / camera"><input className="input" value={scene.motion} onChange={(e) => changeScene(scene.id, { motion: e.target.value })} placeholder="Pan, reveal, zoom hoặc cut có mục đích" /></Field><Field label="Asset path (nếu có)"><input className="input" value={scene.assetPath} onChange={(e) => changeScene(scene.id, { assetPath: e.target.value })} placeholder="media/projects/..." /></Field></div>
          </Card>)}</div> : <EmptyState icon={Film} title="Storyboard chưa có cảnh" detail="Thêm scene đầu tiên, gắn lời narration và mô tả hình ảnh giải thích." action={<button className="button button-primary" onClick={addScene}><Plus size={14} /> Thêm cảnh đầu tiên</button>} />}
          <div className="micro-note storyboard-note"><CircleAlert size={13} /> Lời đọc trong beats.json được đánh dấu thời điểm ước tính. TTS sẽ ghi thời lượng và word alignment thật; hãy nghe và kiểm tra trước khi render.</div>
        </div>}

        {tab === "voice" && <div className="editor-page"><div className="editor-intro"><span className="eyebrow">VOICE · WORD ALIGNMENT</span><h2>Giọng đọc tiếng Việt</h2><p>Studio đọc preset trực tiếp từ <code>tools/voice_config.py</code> và không đổi engine hay tốc độ mặc định.</p></div><Card className="voice-config-card"><div className="voice-avatar"><AudioLines size={22} /></div><div><span className="eyebrow">VOICE PRESET</span><h3>Hải Đăng</h3><p>VieNeu-TTS local · tốc độ 1.05 · faster-whisper language=vi</p></div><Badge value={detail.track === "shorts" ? "ready" : "blocked"} /></Card>
          <div className="voice-gate"><div><strong>{voiceLines.length} dòng narration trong beats.json</strong><small>{scriptApproved ? "Kịch bản đã được duyệt." : "Cần duyệt kịch bản trước khi tạo giọng đọc."}</small></div>{detail.track === "shorts" ? <button className="button button-primary" disabled={busy || !scriptApproved || voiceLines.length === 0 || jobs.some((job) => job.status === "running")} onClick={() => void startVoice()}><AudioLines size={15} /> Tạo giọng đọc cục bộ</button> : <Badge value="blocked" />}</div>
          {!scriptApproved && <div className="notice-bar warning"><CircleAlert size={15} /> TTS bị khóa cho tới khi script được duyệt sau khi kiểm chứng nguồn.</div>}
          {hasAudio && <audio className="audio-player" controls src={fileUrl(`${detail.track}/${detail.slug}/voice/voice.wav`)} />}
          {jobs.length > 0 && <div className="job-list">{jobs.slice(0, 5).map((job) => <Card className="job-card" key={job.id}><div className="job-card-head"><div><strong>{job.title}</strong><small>{formatDate(job.startedAt)}</small></div><Badge value={job.status} />{job.status === "running" && <button className="button button-small button-danger" onClick={() => void api(`/api/jobs/${job.id}/cancel`, { method: "POST", body: "{}" }).then(() => notify("Đã gửi yêu cầu hủy.")).catch((error) => notify((error as Error).message, true))}>Hủy</button>}</div>{job.error && <p className="job-error">{job.error}</p>}<pre className="log-box">{job.logs.slice(-40).join("\n") || "Đang chờ log từ tiến trình…"}</pre></Card>)}</div>}
          <div className="micro-note"><CircleAlert size={13} /> Tác vụ chỉ chạy sau khi bạn bấm nút. Nếu dừng giữa chừng, cache âm thanh đã tạo có thể được giữ lại.</div>
        </div>}

        {tab === "render" && <div className="editor-page"><div className="editor-intro"><span className="eyebrow">REMOTION · RENDER HISTORY</span><h2>Render và preview</h2><p>Render trực tiếp composition Remotion thành file MP4 versioned, không ghi đè bản cũ.</p><div style={{ display: "flex", gap: "0.5rem", marginTop: "0.6rem", flexWrap: "wrap" }}><button className="button button-quiet" disabled={busy || !detail.compositionId} onClick={() => void task(`/api/projects/${detail.track}/${detail.slug}/render`, { mode: "preview", compositionId: detail.compositionId }, "Đã khởi chạy Render Preview (0.5x).", "POST")}>Render Preview (0.5x)</button><button className="button button-primary" disabled={busy || !detail.compositionId} onClick={() => void task(`/api/projects/${detail.track}/${detail.slug}/render`, { mode: "final", compositionId: detail.compositionId }, "Đã khởi chạy Render Final MP4 (1x).", "POST")}>Render Final MP4 (1x)</button></div></div>{matchingRenders.length ? <div className="render-grid">{matchingRenders.map((render) => <Card className="render-card" key={render.path}><video controls preload="metadata" src={fileUrl(render.path)} /><div><strong>{render.name}</strong><small>{render.path} · {Math.round(render.bytes / 1024 / 1024)} MB</small></div><Badge value="needs_review" /></Card>)}</div> : <EmptyState icon={Video} title="Chưa tìm thấy render được liên kết" detail={detail.compositionId ? `Composition ${detail.compositionId} chưa có file tương ứng. Bấm Render Preview hoặc Final ở trên để xuất MP4.` : "Tập chưa có compositionId trong project.json hoặc beats.json."} />}{detail.compositionId && <div className="inline-callout"><Film size={16} /><span><strong>Composition: {detail.compositionId}</strong><small>Sử dụng remotion/scripts/render-one.mjs + FFprobe verify.</small></span></div>}</div>}

        {tab === "qa" && <div className="editor-page"><div className="editor-intro"><span className="eyebrow">QUALITY GATE · PHONE SCALE</span><h2>Kiểm tra trước khi đóng gói</h2><p>Đọc frame ở kích thước điện thoại. Studio chỉ ghi QA PASS khi đủ toàn bộ mục bắt buộc.</p></div><div className="qa-checklist">{qaDraft.checklist.map((item, index) => <label className={`qa-row ${item.checked ? "checked" : ""}`} key={item.label}><span className="qa-number">{String(index + 1).padStart(2, "0")}</span><input type="checkbox" checked={item.checked} onChange={(e) => setQaDraft((current) => ({ ...current, checklist: current.checklist.map((entry, i) => i === index ? { ...entry, checked: e.target.checked } : entry) }))} /><span>{item.label}</span>{item.checked && <Check size={15} />}</label>)}</div><Field label="Ghi chú QA"><textarea className="input textarea compact" value={qaDraft.notes ?? ""} onChange={(e) => setQaDraft((current) => ({ ...current, notes: e.target.value }))} placeholder="Ghi lỗi, frame cần sửa hoặc lý do duyệt." /></Field><div className="save-row"><span><Badge value={qaDraft.status || "NOT_STARTED"} /> {matchingRenders.length ? "Có file render để kiểm tra." : "Cần có file render liên kết để chốt QA PASS."}</span><div style={{ display: "flex", gap: "0.5rem" }}><button className="button button-quiet" disabled={busy || !matchingRenders.length} onClick={() => void task(`/api/projects/${detail!.track}/${detail!.slug}/qa/run`, {}, "Đã chạy FFprobe QA tự động.", "POST")}>Chạy QA FFprobe</button><button className="button button-primary" disabled={busy} onClick={() => void saveQa()}><FileCheck2 size={15} /> Lưu QA</button></div></div></div>}

        {tab === "seo" && <div className="editor-page"><div className="editor-intro"><span className="eyebrow">SEO · EXPORT PACK</span><h2>Đóng gói cho YouTube Shorts</h2><p>Thông tin do bạn biên tập. Chưa có công cụ AI SEO miễn phí được xác minh trong workspace.</p></div><Field label="Các phương án tiêu đề" hint="Mỗi dòng một phương án."><textarea className="input textarea compact" value={seoDraft.titleOptions.join("\n")} onChange={(e) => setSeoDraft((current) => ({ ...current, titleOptions: parseList(e.target.value) }))} placeholder="Tiêu đề tiếng Việt, ngắn và rõ ý" /></Field><Field label="Mô tả"><textarea className="input textarea compact" value={seoDraft.description} onChange={(e) => setSeoDraft((current) => ({ ...current, description: e.target.value }))} placeholder="Mô tả video, ngữ cảnh và nguồn cần ghi nhận." /></Field><div className="field-pair"><Field label="Hashtag" hint="Mỗi dòng một hashtag."><textarea className="input textarea compact" value={seoDraft.hashtags.join("\n")} onChange={(e) => setSeoDraft((current) => ({ ...current, hashtags: parseList(e.target.value) }))} placeholder="#kienthuc" /></Field><Field label="Tag" hint="Mỗi dòng một tag."><textarea className="input textarea compact" value={seoDraft.tags.join("\n")} onChange={(e) => setSeoDraft((current) => ({ ...current, tags: parseList(e.target.value) }))} placeholder="kiến thức, khoa học" /></Field></div><Field label="Chữ thumbnail"><input className="input" value={seoDraft.thumbnailText} onChange={(e) => setSeoDraft((current) => ({ ...current, thumbnailText: e.target.value }))} placeholder="Ngắn, tương phản rõ, không nhồi chữ" /></Field><Field label="Ý tưởng / prompt thumbnail"><textarea className="input textarea compact" value={seoDraft.thumbnailPrompt} onChange={(e) => setSeoDraft((current) => ({ ...current, thumbnailPrompt: e.target.value }))} placeholder="Mô tả khung dọc 9:16" /></Field><div className="save-row"><span><Badge value="pending" /> Chưa kết nối xuất video hoặc upload.</span><button className="button button-primary" disabled={busy} onClick={() => void saveSeo()}><Save size={15} /> Lưu SEO</button></div></div>}
      </div>
    </Card>
  </>;
}
