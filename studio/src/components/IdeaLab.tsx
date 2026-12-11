import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, CircleHelp, Copy, FlaskConical, Lightbulb, Plus, RotateCcw, Save, Search, Sparkles, Trash2 } from "lucide-react";
import { api } from "../api";
import type { Idea, ProjectSummary, ScoreKey } from "../types";
import { Badge, Card, EmptyState, Field, PageHeader } from "./ui";

const categories = ["Khoa học", "Tự nhiên", "Động vật", "Lịch sử", "Công nghệ", "Tâm lý", "Địa lý", "Khác"];
const statuses: Array<{ value: Idea["status"]; label: string }> = [
  { value: "inbox", label: "Hộp thư" }, { value: "research", label: "Đang nghiên cứu" }, { value: "approved", label: "Đã duyệt" }, { value: "converted", label: "Đã tạo tập" }, { value: "paused", label: "Tạm hoãn" }, { value: "rejected", label: "Đã loại" },
];
const criteria: Array<{ key: ScoreKey; label: string; weight: string; help: string }> = [
  { key: "curiosity", label: "Sức hút của câu hỏi", weight: "20%", help: "Người xem có lý do để muốn biết câu trả lời không?" },
  { key: "distinctiveness", label: "Khác biệt trong kho đã lưu", weight: "15%", help: "Ước tính dựa trên ý tưởng trong Studio; không so sánh với toàn YouTube." },
  { key: "evidence", label: "Khả năng kiểm chứng", weight: "20%", help: "Có nguồn tốt để xác minh các luận điểm chính không?" },
  { key: "visualPotential", label: "Tiềm năng trực quan", weight: "15%", help: "Cơ chế hoặc câu chuyện có thể biểu đạt bằng hình ảnh không?" },
  { key: "remotionFit", label: "Độ phù hợp với Remotion 2D", weight: "15%", help: "Có thể giải thích bằng animation, sơ đồ hoặc typography không?" },
  { key: "channelFit", label: "Hợp định hướng kênh", weight: "15%", help: "Có hợp nội dung kiến thức tổng hợp của ĐỦ THỨ HAY không?" },
];
const defaults = (): Omit<Idea, "id" | "createdAt" | "updatedAt" | "projectSlug"> => ({
  title: "", hook: "", summary: "", centralQuestion: "", category: "Khoa học", status: "inbox", targetRuntimeSec: 45,
  scores: { curiosity: 3, distinctiveness: 3, evidence: 3, visualPotential: 3, remotionFit: 3, channelFit: 3 },
  remotionEasy: false, diagramPossible: false, timely: false, evergreen: true, sources: [], verificationNotes: "", notes: "",
});
type Draft = ReturnType<typeof defaults> & { id?: string; projectSlug?: string | null; createdAt?: string; updatedAt?: string };

function scoreIdea(idea: Draft) {
  const weights: Record<ScoreKey, number> = { curiosity: .2, distinctiveness: .15, evidence: .2, visualPotential: .15, remotionFit: .15, channelFit: .15 };
  return Math.round(Object.entries(weights).reduce((sum, [key, weight]) => sum + (idea.scores[key as ScoreKey] || 3) * weight, 0) * 20);
}
function normalizeWords(value: string) {
  return new Set(value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2));
}
function localSimilarity(idea: Draft, others: Idea[]) {
  const words = normalizeWords(`${idea.title} ${idea.summary} ${idea.centralQuestion}`);
  let best: { title: string; score: number } | null = null;
  for (const item of others) {
    const other = normalizeWords(`${item.title} ${item.summary} ${item.centralQuestion}`);
    const union = new Set([...words, ...other]);
    const intersection = [...words].filter((word) => other.has(word)).length;
    const similarity = union.size ? Math.round(intersection / union.size * 100) : 0;
    if (!best || similarity > best.score) best = { title: item.title, score: similarity };
  }
  return best;
}

export function IdeaLab({ ideas, onRefresh, onOpenProject, notify, canAiResearch = false }: { ideas: Idea[]; onRefresh: () => Promise<void>; onOpenProject: (project: ProjectSummary) => void; notify: (message: string, error?: boolean) => void; canAiResearch?: boolean }) {
  const [selectedId, setSelectedId] = useState<string | null>(ideas[0]?.id ?? null);
  const [draft, setDraft] = useState<Draft | null>(ideas[0] ? { ...ideas[0], score: undefined } : null);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [easyOnly, setEasyOnly] = useState(false);
  const [diagramOnly, setDiagramOnly] = useState(false);
  const [evergreenOnly, setEvergreenOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [researchBusy, setResearchBusy] = useState(false);
  const [researchSuggestion, setResearchSuggestion] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [parsing, setParsing] = useState(false);

  const visible = useMemo(() => ideas.filter((idea) => {
    const matchText = !query || `${idea.title} ${idea.hook} ${idea.summary}`.toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi"));
    return matchText && (statusFilter === "all" || idea.status === statusFilter) && (categoryFilter === "all" || idea.category === categoryFilter) && (!easyOnly || idea.remotionEasy) && (!diagramOnly || idea.diagramPossible) && (!evergreenOnly || idea.evergreen);
  }), [ideas, query, statusFilter, categoryFilter, easyOnly, diagramOnly, evergreenOnly]);

  useEffect(() => {
    if (dirty) return;
    if (selectedId === "new") return;
    const chosen = selectedId ? ideas.find((idea) => idea.id === selectedId) : undefined;
    setDraft(chosen ? { ...chosen } : selectedId === null ? null : ideas[0] ? { ...ideas[0] } : null);
    if (!chosen && selectedId && ideas.length) setSelectedId(ideas[0].id);
  }, [ideas, selectedId, dirty]);

  const update = (key: keyof Draft, value: unknown) => {
    setDraft((current) => current ? { ...current, [key]: value } : current);
    setDirty(true);
  };
  const updateScore = (key: ScoreKey, value: number) => {
    setDraft((current) => current ? { ...current, scores: { ...current.scores, [key]: value } } : current);
    setDirty(true);
  };
  const sourceErrorAt = (source: Draft["sources"][number]): string => {
    const c = source.claim.trim();
    const u = source.url.trim();
    if (!c && !u) return "";
    if (!u) return "Đã nhập luận điểm nhưng thiếu URL tham khảo (http:// hoặc https://).";
    try {
      const parsed = new URL(u);
      if (!["http:", "https:"].includes(parsed.protocol)) return "URL chỉ chấp nhận http:// hoặc https://.";
    } catch {
      return "URL không đúng định dạng.";
    }
    return "";
  };
  const save = async () => {
    if (!draft || saving) return;
    setSaveError("");
    if (!draft.title.trim()) {
      const msg = "Nhập tiêu đề ý tưởng trước khi lưu.";
      setSaveError(msg);
      return notify(msg, true);
    }
    const inlineErrors = draft.sources.map((s, idx) => ({ idx, err: sourceErrorAt(s) })).filter((x) => x.err);
    if (inlineErrors.length > 0) {
      const msg = `Nguồn ${inlineErrors[0].idx + 1}: ${inlineErrors[0].err}`;
      setSaveError(msg);
      return notify(msg, true);
    }
    const cleanSources = draft.sources.filter((s) => s.claim.trim() || s.url.trim());
    const payload = { ...draft, sources: cleanSources };
    setSaving(true);
    try {
      if (draft.id) {
        const result = await api<{ idea: Idea }>(`/api/ideas/${draft.id}`, { method: "PATCH", body: JSON.stringify(payload) });
        setSelectedId(result.idea.id); setDraft(result.idea);
      } else {
        const result = await api<{ idea: Idea }>("/api/ideas", { method: "POST", body: JSON.stringify(payload) });
        setSelectedId(result.idea.id); setDraft(result.idea);
      }
      setDirty(false); setSaveError(""); await onRefresh(); notify("Đã lưu ý tưởng.");
    } catch (error) {
      const msg = (error as Error).message || "Không thể lưu ý tưởng.";
      setSaveError(msg);
      notify(msg, true);
    }
    finally { setSaving(false); }
  };
  const createNew = () => {
    if (dirty && !window.confirm("Bạn có thay đổi chưa lưu. Bỏ qua thay đổi này để tạo ý tưởng mới?")) return;
    setSelectedId("new"); setDraft(defaults()); setDirty(false); setSaveError(""); setResearchSuggestion("");
  };
  const resetDraft = () => {
    const original = draft?.id ? ideas.find((idea) => idea.id === draft.id) : undefined;
    setDraft(original ? { ...original } : ideas[0] ? { ...ideas[0] } : null);
    setSelectedId(original?.id ?? ideas[0]?.id ?? null);
    setDirty(false); setSaveError("");
  };
  const changeIdea = (id: string) => {
    if (id === selectedId) return;
    if (dirty && !window.confirm("Bạn có thay đổi chưa lưu. Chuyển ý tưởng sẽ bỏ qua bản nháp hiện tại?")) return;
    setSelectedId(id); setDirty(false); setSaveError(""); setResearchSuggestion("");
  };
  const approveIdea = async () => {
    if (!draft?.id || saving) return;
    setSaving(true); setSaveError("");
    try {
      const result = await api<{ idea: Idea }>(`/api/ideas/${draft.id}/approve`, { method: "POST", body: "{}" });
      setDraft(result.idea); setDirty(false); await onRefresh(); notify("Đã duyệt ý tưởng.");
    } catch (error) {
      const msg = (error as Error).message;
      setSaveError(msg); notify(msg, true);
    } finally { setSaving(false); }
  };
  const runAiResearch = async () => {
    if (!draft?.id || researchBusy) return;
    setResearchBusy(true);
    try {
      const res = await api<{ model: string; draftSummary: string }>(`/api/ideas/${draft.id}/research`, { method: "POST", body: "{}" });
      setResearchSuggestion(`[${res.model} · Chưa xác minh]\n${res.draftSummary}`);
      notify(`Đã tạo gợi ý nghiên cứu bằng ${res.model}.`);
    } catch (error) { notify((error as Error).message, true); }
    finally { setResearchBusy(false); }
  };
  const duplicate = () => {
    if (!draft) return;
    setSelectedId("new"); setDraft({ ...draft, id: undefined, title: `${draft.title} (bản sao)`, projectSlug: null, status: "inbox", sources: [...draft.sources] }); setDirty(false);
  };
  const remove = async () => {
    if (!draft?.id || !window.confirm(`Xóa ý tưởng “${draft.title}”? Các tập đã tạo vẫn được giữ lại.`)) return;
    try { await api<void>(`/api/ideas/${draft.id}`, { method: "DELETE" }); setSelectedId(null); setDraft(null); setDirty(false); await onRefresh(); notify("Đã xóa ý tưởng."); }
    catch (error) { notify((error as Error).message, true); }
  };
  const convert = async () => {
    if (!draft?.id || draft.status !== "approved") return;
    try {
      const { project } = await api<{ project: ProjectSummary }>(`/api/ideas/${draft.id}/create-project`, { method: "POST", body: "{}" });
      await onRefresh(); notify(`Đã tạo brief ${project.slug}; chưa tạo composition hay render.`); onOpenProject(project);
    } catch (error) { notify((error as Error).message, true); }
  };
  const addSource = () => update("sources", [...(draft?.sources ?? []), { claim: "", url: "", accessedAt: new Date().toISOString().slice(0, 10) }]);
  const importPastedIdea = async (autoSave = false) => {
    if (!pasteText.trim() || parsing) return;
    setParsing(true);
    try {
      const { parsed } = await api<{ parsed: Partial<Draft> & { warnings?: string[] } }>("/api/ideas/parse", {
        method: "POST",
        body: JSON.stringify({ text: pasteText }),
      });
      const nextDraft: Draft = {
        ...defaults(),
        title: parsed.title ?? "",
        category: parsed.category ?? "Khoa học",
        hook: parsed.hook ?? "",
        centralQuestion: parsed.centralQuestion ?? "",
        summary: parsed.summary ?? "",
        targetRuntimeSec: parsed.targetRuntimeSec ?? 45,
        remotionEasy: Boolean(parsed.remotionEasy),
        diagramPossible: Boolean(parsed.diagramPossible),
        evergreen: parsed.evergreen ?? true,
        sources: Array.isArray(parsed.sources) ? parsed.sources : [],
        verificationNotes: parsed.verificationNotes ?? "",
        notes: parsed.notes ?? "",
      };
      setSelectedId("new");
      setDraft(nextDraft);
      setDirty(true);
      setSaveError("");
      setShowPaste(false);
      setPasteText("");
      if (autoSave && nextDraft.title.trim()) {
        const res = await api<{ idea: Idea }>("/api/ideas", { method: "POST", body: JSON.stringify(nextDraft) });
        setSelectedId(res.idea.id);
        setDraft(res.idea);
        setDirty(false);
        await onRefresh();
        notify("Đã phân tích và lưu ý tưởng từ ChatGPT.");
      } else {
        notify(parsed.warnings?.length ? `Đã điền form (${parsed.warnings[0]})` : "Đã tự động điền toàn bộ form từ nội dung dán.");
      }
    } catch (error) {
      notify((error as Error).message, true);
    } finally {
      setParsing(false);
    }
  };
  const similarity = draft ? localSimilarity(draft, ideas.filter((idea) => idea.id !== draft.id)) : null;

  return <>
    <PageHeader eyebrow="Ý TƯỞNG · NGHIÊN CỨU · DUYỆT" title="Kho ý tưởng" description="Ghi lại câu hỏi, dán trực tiếp từ ChatGPT và đánh giá trước khi chuyển sang sản xuất."
      actions={<div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}><button className="button button-quiet" onClick={() => setShowPaste((v) => !v)}>Dán từ ChatGPT</button><button className="button button-primary" onClick={createNew}><Plus size={16} /> Ý tưởng mới</button></div>} />
    {showPaste && <div style={{ marginBottom: "1rem" }}><Card><div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}><strong>Paste-to-Idea — Dán Markdown / ghi chú từ ChatGPT</strong><small style={{ color: "var(--muted)" }}>Hỗ trợ nhiều format tiêu đề (Tiêu đề, Danh mục, Hook, Câu hỏi trung tâm, Tóm tắt, Thời lượng, Remotion 2D, Sơ đồ, Nguồn URL, Điểm cần xác minh).</small><textarea className="input textarea" rows={6} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="Dán toàn bộ ý tưởng từ ChatGPT vào đây..." /><div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}><button className="button button-quiet" onClick={() => setShowPaste(false)}>Đóng</button><button className="button button-quiet" disabled={parsing || !pasteText.trim()} onClick={() => void importPastedIdea(false)}>Phân tích & Điền form</button><button className="button button-primary" disabled={parsing || !pasteText.trim()} onClick={() => void importPastedIdea(true)}>{parsing ? "Đang xử lý..." : "Phân tích & Lưu ngay"}</button></div></div></Card></div>}
    <div className="idea-layout">
      <Card className="idea-list-card">
        <div className="search-wrap"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm ý tưởng..." aria-label="Tìm ý tưởng" /></div>
        <div className="filter-row"><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Lọc trạng thái"><option value="all">Mọi trạng thái</option>{statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Lọc danh mục"><option value="all">Mọi danh mục</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
        <div className="filter-toggles"><label><input type="checkbox" checked={easyOnly} onChange={(event) => setEasyOnly(event.target.checked)} /> Dễ làm Remotion</label><label><input type="checkbox" checked={diagramOnly} onChange={(event) => setDiagramOnly(event.target.checked)} /> Có thể vẽ sơ đồ</label><label><input type="checkbox" checked={evergreenOnly} onChange={(event) => setEvergreenOnly(event.target.checked)} /> Evergreen</label></div>
        <div className="idea-list-heading"><span>{visible.length} ý tưởng</span><span>Điểm / 100</span></div>
        <div className="idea-list">{visible.map((idea) => <button key={idea.id} className={`idea-list-item ${selectedId === idea.id ? "active" : ""}`} onClick={() => changeIdea(idea.id)}>
          <span className="idea-list-top"><strong>{idea.title}</strong><span className="score-mini">{idea.score ?? scoreIdea(idea)}</span></span><span className="idea-list-meta"><span>{idea.category}</span><Badge value={idea.status} /></span><span className="idea-list-hook">{idea.hook || idea.summary || "Chưa có hook hoặc tóm tắt"}</span>
        </button>)}
          {visible.length === 0 && <div className="small-empty">{ideas.length ? "Không có ý tưởng khớp bộ lọc." : "Kho đang trống. Thêm một câu hỏi để bắt đầu."}</div>}
        </div>
      </Card>
      {draft ? <div className="idea-editor">
        <Card className="idea-editor-card">
          <div className="editor-heading"><div><span className="eyebrow">{draft.id ? "CHỈNH SỬA Ý TƯỞNG" : "Ý TƯỞNG MỚI"}</span><h2>{draft.title || "Ý tưởng chưa đặt tên"}</h2></div><div className="editor-icon-actions"><button className="icon-button" title="Nhân bản ý tưởng" onClick={duplicate}><Copy size={15} /></button>{draft.id && <button className="icon-button danger" title="Xóa ý tưởng" onClick={remove}><Trash2 size={15} /></button>}</div></div>
          <div className="idea-form-grid">
            <Field label="Tiêu đề / chủ đề"><input className="input" value={draft.title} onChange={(e) => update("title", e.target.value)} placeholder="Ví dụ: Vì sao sét có thể đánh trúng cùng một nơi?" /></Field>
            <div className="field-pair"><Field label="Danh mục"><select className="input" value={draft.category} onChange={(e) => update("category", e.target.value)}>{categories.map((value) => <option key={value}>{value}</option>)}</select></Field><Field label="Trạng thái"><select className="input" value={draft.status} onChange={(e) => update("status", e.target.value)}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field></div>
            <Field label="Hook mở đầu"><textarea className="input textarea compact" value={draft.hook} onChange={(e) => update("hook", e.target.value)} placeholder="Câu mở đầu khiến người xem muốn biết đáp án" /></Field>
            <Field label="Câu hỏi trung tâm"><input className="input" value={draft.centralQuestion} onChange={(e) => update("centralQuestion", e.target.value)} placeholder="Video sẽ giải đáp câu hỏi nào?" /></Field>
            <Field label="Tóm tắt / luận điểm cần tìm hiểu"><textarea className="input textarea compact" value={draft.summary} onChange={(e) => update("summary", e.target.value)} placeholder="Ghi ý tưởng ban đầu; chưa coi là sự thật đã xác minh." /></Field>
            <div className="field-pair"><Field label="Thời lượng mục tiêu"><select className="input" value={draft.targetRuntimeSec} onChange={(e) => update("targetRuntimeSec", Number(e.target.value))}><option value={30}>30 giây</option><option value={45}>45 giây</option><option value={60}>60 giây</option><option value={75}>75 giây</option></select></Field><Field label="Ghi chú"><input className="input" value={draft.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Ghi chú nội bộ" /></Field></div>
            <div className="switch-row"><label><input type="checkbox" checked={draft.remotionEasy} onChange={(e) => update("remotionEasy", e.target.checked)} /> Dễ làm bằng Remotion 2D</label><label><input type="checkbox" checked={draft.diagramPossible} onChange={(e) => update("diagramPossible", e.target.checked)} /> Có thể giải thích bằng sơ đồ</label><label><input type="checkbox" checked={draft.timely} onChange={(e) => update("timely", e.target.checked)} /> Có tính thời sự</label><label><input type="checkbox" checked={draft.evergreen} onChange={(e) => update("evergreen", e.target.checked)} /> Evergreen</label></div>
          </div>
        </Card>

        <Card className="score-card"><div className="score-overview"><div><span className="eyebrow">ĐIỂM THAM KHẢO</span><strong>{scoreIdea(draft)}<small>/100</small></strong></div><div className="similarity-card"><span>Khác biệt ước tính</span><strong>{similarity ? `${Math.max(0, 100 - similarity.score)}%` : "—"}</strong><small>{similarity ? `Đối chiếu với “${similarity.title}” trong kho đã lưu.` : "Cần ít nhất hai ý tưởng để so sánh."}</small></div></div>
          <p className="micro-note"><CircleHelp size={13} /> Điểm là hướng dẫn biên tập, không phải dự đoán lượt xem. Khác biệt không được so với toàn YouTube.</p>
          <div className="criteria-list">{criteria.map((item) => <label className="score-control" key={item.key} title={item.help}><span><strong>{item.label}</strong><small>{item.help}</small></span><span className="score-range"><input type="range" min="1" max="5" value={draft.scores[item.key]} onChange={(e) => updateScore(item.key, Number(e.target.value))} aria-label={item.label} /><b>{draft.scores[item.key]}/5</b><small>{item.weight}</small></span></label>)}</div>
        </Card>

        <Card className="sources-card"><div className="card-head-inline"><div><span className="eyebrow">NGHIÊN CỨU</span><h3>Nguồn tham khảo</h3><p>Studio lưu URL và ngày bạn truy xuất; không tự đánh dấu nội dung đã kiểm chứng.</p></div><button className="button button-small button-quiet" onClick={addSource}><Plus size={14} /> Thêm nguồn</button></div>
          {draft.sources.length ? <div className="source-list">{draft.sources.map((source, index) => {
            const rowErr = sourceErrorAt(source);
            return <div className="source-edit" key={index}><div className="source-number">{String(index + 1).padStart(2, "0")}</div><div className="source-fields"><input className="input" value={source.claim} onChange={(e) => update("sources", draft.sources.map((item, i) => i === index ? { ...item, claim: e.target.value } : item))} placeholder="Luận điểm nguồn hỗ trợ" /><div className="source-url-row"><input className="input" value={source.url} onChange={(e) => update("sources", draft.sources.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} placeholder="https://..." /><input className="input date-input" type="date" value={source.accessedAt.slice(0, 10)} onChange={(e) => update("sources", draft.sources.map((item, i) => i === index ? { ...item, accessedAt: e.target.value } : item))} aria-label="Ngày truy cập" /></div>{rowErr && <small style={{ color: "#f87171", display: "block", marginTop: "0.25rem" }}>{rowErr}</small>}</div><button className="icon-button danger" onClick={() => update("sources", draft.sources.filter((_, i) => i !== index))} title="Xóa nguồn"><Trash2 size={14} /></button></div>;
          })}</div> : <div className="source-empty"><FlaskConical size={17} /> Chưa lưu nguồn. Ý tưởng vẫn lưu bình thường và đang ở trạng thái chưa xác minh.</div>}
          <Field label="Điểm cần xác minh"><textarea className="input textarea compact" value={draft.verificationNotes} onChange={(e) => update("verificationNotes", e.target.value)} placeholder="Số liệu, mốc thời gian, tên riêng hoặc giả thuyết cần kiểm tra" /></Field>
          <div className="research-unavailable"><Sparkles size={15} /><span><strong>{canAiResearch ? "Nghiên cứu AI (ZERO COST)" : "Nghiên cứu AI chưa bật"}</strong><small>{canAiResearch ? (draft.id ? "Dùng Ollama local gợi ý điểm cần kiểm chứng (không tự đánh dấu nguồn đã xác minh)." : "Hãy Lưu ý tưởng trước khi chạy nghiên cứu AI.") : "Cần Ollama local hoặc OpenCode Free đã xác minh."}</small></span><button disabled={!canAiResearch || !draft.id || researchBusy} onClick={() => void runAiResearch()} title={canAiResearch ? "Tìm gợi ý với AI" : "Chưa có model miễn phí được xác minh"}>{researchBusy ? "Đang tìm…" : "Tìm với AI"} <ChevronDown size={13} /></button></div>
          {researchSuggestion && <pre className="log-box" style={{ marginTop: "0.6rem", whiteSpace: "pre-wrap" }}>{researchSuggestion}</pre>}
        </Card>
        {saveError && <div className="job-error" role="alert" style={{ marginBottom: "0.5rem" }}>{saveError}</div>}
        <div className="idea-savebar"><span>{draft.id ? `Cập nhật ${new Date(draft.updatedAt ?? Date.now()).toLocaleDateString("vi-VN")}` : "Ý tưởng mới chưa lưu"}{dirty && <em> · Có thay đổi chưa lưu</em>}</span><div><button className="button button-quiet" onClick={resetDraft}><RotateCcw size={15} /> {draft.id ? "Hoàn tác" : "Bỏ bản nháp"}</button><button className="button button-primary" disabled={saving} onClick={() => void save()}><Save size={15} /> {saving ? "Đang lưu…" : "Lưu ý tưởng"}</button>{draft.id && draft.status !== "approved" && draft.status !== "converted" && <button className="button button-quiet" disabled={saving || dirty} title={dirty ? "Hãy Lưu ý tưởng trước khi duyệt" : "Duyệt ý tưởng (yêu cầu đủ tiêu đề, hook và câu hỏi trung tâm)"} onClick={() => void approveIdea()}><Check size={15} /> Duyệt ý tưởng</button>}{draft.id && draft.status === "approved" && !draft.projectSlug && <button className="button button-accent" onClick={() => void convert()}><Check size={15} /> Tạo tập <ArrowRight size={14} /></button>}</div></div>
        {draft.projectSlug && <button className="converted-link" onClick={() => onOpenProject({ track: "shorts", slug: draft.projectSlug!, title: draft.title, topic: draft.title, status: "draft", targetRuntimeSec: draft.targetRuntimeSec, updatedAt: draft.updatedAt ?? new Date().toISOString(), stages: {} })}>Đã chuyển thành {draft.projectSlug}. Mở không gian video <ArrowRight size={14} /></button>}
      </div> : <Card className="idea-empty-card"><EmptyState icon={Lightbulb} title="Chọn hoặc thêm ý tưởng" detail="Ý tưởng được lưu cục bộ và không rời khỏi repo." action={<button className="button button-primary" onClick={createNew}><Plus size={15} /> Tạo ý tưởng</button>} /></Card>}
    </div>
  </>;
}
