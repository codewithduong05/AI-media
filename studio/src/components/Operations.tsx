import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, AudioLines, CheckCircle2, CircleCheck, Clock3, FileVideo2, Filter, FolderOpen, Image, Pause, Play, RefreshCw, Settings2, Workflow } from "lucide-react";
import type { DashboardData, Integration, JobRecord, ProjectSummary, WorkflowState } from "../types";
import { api, fileUrl, formatDate, formatSize } from "../api";
import { Badge, Card, EmptyState, PageHeader, SectionTitle } from "./ui";
import { ModelsCenter } from "./ModelsCenter";

const stageLabels: Record<string, string> = { research: "Nghiên cứu", script: "Kịch bản", storyboard: "Storyboard", voice: "Giọng đọc", visual: "Remotion", render: "Render", qa: "QA", seo: "SEO" };

export function PipelineView({ data, projects, jobs, onOpenProject, onRefresh, notify }: { data: DashboardData | null; projects: ProjectSummary[]; jobs: JobRecord[]; onOpenProject: (project: ProjectSummary, tab?: string) => void; onRefresh?: () => Promise<void>; notify?: (message: string, error?: boolean) => void }) {
  const stages = Object.keys(stageLabels);
  const running = jobs.filter((job) => job.status === "running");
  const [selectedJob, setSelectedJob] = useState<string | null>(running[0]?.id ?? jobs[0]?.id ?? null);
  const [selectedSlug, setSelectedSlug] = useState<string>(projects[0] ? `${projects[0].track}/${projects[0].slug}` : "");
  const [busy, setBusy] = useState(false);
  const [workflow, setWorkflow] = useState<WorkflowState | null>(null);
  const [autoMode, setAutoMode] = useState<{ enabled: boolean; autoApprove: boolean; stopBeforeFinalRender: boolean } | null>(null);
  const [ideaTitle, setIdeaTitle] = useState("");
  const job = jobs.find((item) => item.id === selectedJob) ?? jobs[0];

  useEffect(() => {
    void api<{ autoMode: typeof autoMode }>("/api/automation/auto-mode")
      .then((result) => setAutoMode(result.autoMode))
      .catch(() => undefined);
  }, []);

  const createIdeaAndRun = async () => {
    if (ideaTitle.trim().length < 12) { notify?.("Nhập tiêu đề ý tưởng ít nhất 12 ký tự.", true); return; }
    setBusy(true);
    try {
      const result = await api<{ project: { track: string; slug: string }; jobId: string }>("/api/automation/new-idea-and-run", {
        method: "POST",
        body: JSON.stringify({ title: ideaTitle.trim(), targetRuntimeSec: 45, category: "Khoa học" }),
      });
      setIdeaTitle("");
      notify?.(`Đã tạo ${result.project.slug} và khởi chạy pipeline tự động.`);
      await onRefresh?.();
    } catch (err) { notify?.((err as Error).message, true); }
    finally { setBusy(false); }
  };

  const toggleAutoMode = async () => {
    if (!autoMode) return;
    setBusy(true);
    try {
      const result = await api<{ autoMode: typeof autoMode }>("/api/automation/auto-mode", {
        method: "PUT",
        body: JSON.stringify({ enabled: !autoMode.enabled }),
      });
      setAutoMode(result.autoMode);
      notify?.(result.autoMode.enabled ? "Đã BẬT chế độ tự động (tự duyệt script/storyboard, dừng trước render full)." : "Đã TẮT chế độ tự động.");
    } catch (err) { notify?.((err as Error).message, true); }
    finally { setBusy(false); }
  };

  const activeTarget = projects.find((p) => `${p.track}/${p.slug}` === selectedSlug) ?? projects[0];
  const health = data?.pipelineHealth;
  const fullStatus = health?.fullPipelineStatus ?? "partially_ready";
  const blockers = health?.blockers ?? [];
  const activeProjectRunning = Boolean(activeTarget && running.some((j) => j.projectSlug === activeTarget.slug));

  // Đọc workflow state thật từ server để điều khiển approve/pause/resume chính xác.
  useEffect(() => {
    if (!activeTarget) { setWorkflow(null); return; }
    let live = true;
    void api<{ workflow: WorkflowState }>(`/api/projects/${activeTarget.track}/${activeTarget.slug}/workflow`)
      .then((result) => { if (live) setWorkflow(result.workflow); })
      .catch(() => { if (live) setWorkflow(null); });
    return () => { live = false; };
  }, [activeTarget?.track, activeTarget?.slug, jobs]);

  const isApproval = Boolean(workflow && ["SCRIPT_APPROVAL", "STORYBOARD_APPROVAL", "FINAL_APPROVAL"].includes(workflow.currentStage));

  const triggerPipeline = async (action: "run" | "resume" | "cancel" | "continue" | "pause") => {
    if (!activeTarget) { notify?.("Chưa có tập nào được chọn.", true); return; }
    setBusy(true);
    try {
      if (action === "pause") {
        await api(`/api/projects/${activeTarget.track}/${activeTarget.slug}/workflow/pause`, { method: "POST" });
        notify?.(`Đã tạm dừng workflow ${activeTarget.slug}.`);
      } else if (action === "continue") {
        await api(`/api/projects/${activeTarget.track}/${activeTarget.slug}/workflow/approve`, { method: "POST" });
        await api(`/api/projects/${activeTarget.track}/${activeTarget.slug}/pipeline/continue`, { method: "POST" });
        notify?.(`Đã duyệt và tiếp tục pipeline ${activeTarget.slug}.`);
      } else {
        await api(`/api/projects/${activeTarget.track}/${activeTarget.slug}/pipeline/${action}`, { method: "POST" });
        const messages = {
          run: `Đã khởi chạy pipeline cho ${activeTarget.slug}.`,
          resume: `Đã đặt lại trạng thái chờ cho ${activeTarget.slug}. Nhấn "Chạy toàn bộ" để tiếp tục.`,
          cancel: `Đã gửi yêu cầu hủy ${activeTarget.slug}.`,
        };
        notify?.(messages[action]);
      }
      await onRefresh?.();
    } catch (err) {
      notify?.((err as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  return <>
    <PageHeader eyebrow="PRODUCTION CONTROL" title="Quy trình sản xuất" description="Trạng thái thực tế của Controller, Integrations và từng công đoạn (ZERO COST MODE)." actions={<button className="button button-quiet" onClick={() => void onRefresh?.()}><RefreshCw size={15} /> Làm mới</button>} />
    <Card className="auto-idea-card"><div style={{ flex: 1 }}><span className="eyebrow">AUTO MODE · Ý TƯỞNG MỚI</span><h2>Tạo ý tưởng → tự chạy đến preview 45s</h2><p>Hệ thống tựResearch, viết script, sinh storyboard, TTS, TSX và render preview. Dừng trước render bản cuối để bạn duyệt preview (theo quy tắc repo).</p><div className="auto-idea-row"><input className="input" value={ideaTitle} onChange={(e) => setIdeaTitle(e.target.value)} placeholder="VD: Tại sao nước xoáy lại chảy xuống đáy cốc?" /><button className="button button-primary" disabled={busy} onClick={() => void createIdeaAndRun()}>Tạo &amp; tự chạy</button><button className={`button button-quiet ${autoMode?.enabled ? "active" : ""}`} disabled={busy} onClick={() => void toggleAutoMode()}>Auto: {autoMode?.enabled ? "BẬT" : "TẮT"}</button></div></div></Card>
    <Card className="pipeline-callout"><div className="pipeline-callout-icon"><Workflow size={21} /></div><div style={{ flex: 1 }}><h2>{fullStatus === "ready" ? "Pipeline tự động sẵn sàng (ZERO COST)" : fullStatus === "partially_ready" ? "Controller online — Pipeline chưa đầy đủ" : "Controller online — Pipeline đang bị chặn"}</h2><p>{activeTarget ? `Tập đang chọn: ${activeTarget.title} (${activeTarget.track}/${activeTarget.slug}).` : "Chưa có tập nào. Hãy duyệt một ý tưởng trong Kho ý tưởng và tạo brief tập trước."}{data?.summary.jobsFailed ? ` Có ${data.summary.jobsFailed} tác vụ lỗi trong lịch sử.` : ""}</p>{blockers.length > 0 && <ul style={{ margin: "0.4rem 0", paddingLeft: "1.2rem", fontSize: "0.82rem", color: "#fbbf24" }}>{blockers.map((b, i) => <li key={i}>{b}</li>)}</ul>}<div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap", alignItems: "center" }}><select className="input select-auto" value={selectedSlug || (activeTarget ? `${activeTarget.track}/${activeTarget.slug}` : "")} onChange={(e) => setSelectedSlug(e.target.value)}>{projects.map((p) => <option key={`${p.track}/${p.slug}`} value={`${p.track}/${p.slug}`}>{p.title} ({p.track}/{p.slug})</option>)}</select><button className="button button-primary" disabled={busy || !activeTarget || fullStatus !== "ready"} title={fullStatus !== "ready" ? "Full pipeline chưa đủ executor cho mọi công đoạn; dùng Không gian video để chạy từng bước sẵn có." : "Chạy toàn bộ pipeline"} onClick={() => void triggerPipeline("run")}>Chạy toàn bộ</button><button className="button button-quiet" disabled={busy || !activeTarget} onClick={() => void triggerPipeline("resume")}>Resume</button><button className="button button-quiet" disabled={busy || !activeTarget || !activeProjectRunning} onClick={() => void triggerPipeline("cancel")}>Hủy</button></div></div></Card>
    {workflow && <Card className="pipeline-workflow"><SectionTitle title="Trạng thái Workflow" action={<Badge value={workflow.status} />} /><div className="workflow-current"><span className="eyebrow">STAGE HIỆN TẠI</span><strong>{workflow.currentStage}</strong><small>Cập nhật {formatDate(workflow.updatedAt)} · {workflow.history.length} mục lịch sử</small></div>{isApproval && <div className="workflow-approval"><CheckCircle2 size={16} /><span>Đang chờ duyệt <strong>{workflow.currentStage}</strong>. Xác nhận để pipeline chạy tiếp các bước sau.</span><button className="button button-primary button-small" disabled={busy} onClick={() => void triggerPipeline("continue")}>Duyệt &amp; tiếp tục</button></div>}<div className="workflow-actions"><button className="button button-quiet button-small" disabled={busy || !["running", "queued", "retrying"].includes(workflow.status)} onClick={() => void triggerPipeline("pause")}><Pause size={14} /> Tạm dừng</button><button className="button button-quiet button-small" disabled={busy || workflow.status !== "paused"} onClick={() => void triggerPipeline("resume")}><Play size={14} /> Đặt lại chờ</button></div><details className="workflow-history"><summary>Xem lịch sử {workflow.history.length} bước</summary><ol>{workflow.history.slice(-12).reverse().map((entry, index) => <li key={`${entry.stage}-${entry.startedAt}-${index}`}><strong>{entry.stage}</strong> · <Badge value={entry.status} /> <small>{formatDate(entry.startedAt)}{entry.error ? ` · ${entry.error}` : ""}</small></li>)}</ol></details></Card>}
    <div className="pipeline-grid"><Card><SectionTitle title="Tiến độ theo tập" /><div className="pipeline-projects">{projects.length ? projects.map((project) => <div className="pipeline-project" key={`${project.track}:${project.slug}`}><button className="pipeline-project-title" onClick={() => onOpenProject(project, "brief")}><span><strong>{project.title}</strong><small>{project.slug}</small></span><span className="progress-label">{Math.round(Object.values(project.stages).filter((stage) => stage === "ready" || stage === "needs_review").length / stages.length * 100)}%</span></button><div className="progress-track"><div style={{ width: `${Math.round(Object.values(project.stages).filter((stage) => stage === "ready" || stage === "needs_review").length / stages.length * 100)}%` }} /></div><div className="stage-list">{stages.map((stage) => <span key={stage} className="stage-chip"><i className={`stage-pip ${project.stages[stage]}`} />{stageLabels[stage]} <small>{project.stages[stage] === "ready" ? "OK" : project.stages[stage] === "needs_review" ? "Review" : project.stages[stage] === "blocked" ? "Chưa có" : "—"}</small></span>)}</div></div>) : <EmptyState icon={Workflow} title="Chưa có tập" detail="Duyệt ý tưởng để tạo một brief video." />}</div></Card>
      <Card><SectionTitle title="Tác vụ local" action={<Badge value={running.length ? "running" : "pending"} />} /><p className="muted-copy">Tác vụ được khởi chạy bằng thao tác rõ ràng của bạn. TTS dùng engine local đã cấu hình.</p>{jobs.length ? <><div className="job-selector">{jobs.slice(0, 10).map((item) => <button className={item.id === selectedJob ? "active" : ""} key={item.id} onClick={() => setSelectedJob(item.id)}><span><strong>{item.title}</strong><small>{item.projectSlug}</small></span><Badge value={item.status} /></button>)}</div>{job && <div className="pipeline-job-detail"><div className="job-detail-head"><div><strong>{job.title}</strong><small>Bắt đầu {formatDate(job.startedAt)}{job.endedAt ? ` · Kết thúc ${formatDate(job.endedAt)}` : ""}</small></div><Badge value={job.status} /></div>{job.error && <div className="job-error">{job.error}</div>}<pre className="log-box">{job.logs.slice(-80).join("\n") || "Đang chờ log…"}</pre></div>}</> : <EmptyState icon={Clock3} title="Chưa có tác vụ" detail="Tác vụ TTS xuất hiện sau khi duyệt script và bấm Tạo giọng đọc." />}</Card>
    </div>
    <Card className="pipeline-legend"><SectionTitle title="Điều kiện chuyển chặng" /><div className="pipeline-rules"><div><CircleCheck size={15} /><span>Script chỉ duyệt khi có nguồn đã lưu và được bạn đánh dấu đã kiểm chứng.</span></div><div><CircleCheck size={15} /><span>TTS dùng Hải Đăng · 1.05; bấm chạy riêng sau khi duyệt script.</span></div><div><CircleCheck size={15} /><span>QA PASS cần đủ checklist và file render được liên kết với tập.</span></div><div><AlertTriangle size={15} /><span>Không tự render cả episode, không gọi model trả phí, không tự package.</span></div></div></Card>
  </>;
}

export interface MediaItem { name: string; path: string; type: string; bytes: number; updatedAt: string; }
export function FileLibrary({ mode, items, renders }: { mode: "media" | "renders"; items: MediaItem[]; renders: MediaItem[] }) {
  const source = mode === "renders" ? renders : items;
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const rows = useMemo(() => source.filter((item) => (!query || `${item.name} ${item.path}`.toLowerCase().includes(query.toLowerCase())) && (type === "all" || item.type.toLowerCase() === type)), [source, query, type]);
  const label = mode === "renders" ? "Bản render" : "Thư viện Media";
  const kinds = [...new Set(source.map((item) => item.type.toLowerCase()))].sort();
  const preview = (item: MediaItem) => {
    const url = fileUrl(item.path);
    if (["mp4", "mov", "webm"].includes(item.type.toLowerCase())) return <video controls preload="metadata" src={url} />;
    if (["mp3", "wav", "m4a"].includes(item.type.toLowerCase())) return <audio controls preload="metadata" src={url} />;
    if (["png", "jpg", "jpeg", "webp", "gif"].includes(item.type.toLowerCase())) return <img src={url} alt={item.name} loading="lazy" />;
    return <div className="file-placeholder"><FolderOpen size={20} /></div>;
  };
  return <>
    <PageHeader eyebrow={mode === "renders" ? "OUTPUT · VERSION HISTORY" : "MEDIA · ASSET CATALOG"} title={label} description={mode === "renders" ? "Danh sách file render từ remotion/out. Studio không ghi đè hoặc xóa bản cũ." : "Media được quét từ media/library, media/projects và thư mục dự án."} />
    <div className="project-filters"><div className="search-wrap"><Filter size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên hoặc đường dẫn" /></div><select className="input select-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="all">Mọi định dạng</option>{kinds.map((kind) => <option key={kind} value={kind}>{kind.toUpperCase()}</option>)}</select><span className="muted-copy">{rows.length} tệp</span></div>
    {rows.length ? <div className="media-grid">{rows.map((item) => <Card className="media-card" key={item.path}><div className={`media-preview media-${item.type.toLowerCase()}`}>{preview(item)}</div><div className="media-card-body"><div className="media-card-title"><span><strong>{item.name}</strong><small>{item.path}</small></span><Badge value="ready" className="format-badge">{item.type}</Badge></div><div className="media-meta"><span>{formatSize(item.bytes)}</span><span>{formatDate(item.updatedAt)}</span></div></div></Card>)}</div> : <Card><EmptyState icon={mode === "renders" ? FileVideo2 : Image} title={source.length ? "Không có kết quả khớp" : "Chưa tìm thấy tệp media"} detail={source.length ? "Đổi từ khóa hoặc chọn định dạng khác." : mode === "renders" ? "Bản render sẽ xuất hiện ở remotion/out sau khi bạn tự chạy bước render." : "Thêm asset vào thư viện dùng chung hoặc thư mục dự án video."} /></Card>}
  </>;
}

export function SettingsView({ section, integrations, notify }: { section: "models" | "voice" | "settings"; integrations: Record<string, Integration>; notify: (message: string, error?: boolean) => void }) {
  const [settings, setSettings] = useState<any>(null);
  useEffect(() => { void api<any>("/api/settings").then(setSettings).catch((error) => notify((error as Error).message, true)); }, [notify]);
  const titles = { models: ["AI Models", "Nhà cung cấp và model chỉ hiển thị khi có thể kiểm tra thật."], voice: ["Giọng đọc", "Preset hiện hành được đọc từ tools/voice_config.py."], settings: ["Thương hiệu & Cài đặt", "Cài đặt kênh và trạng thái kết nối cục bộ."] } as const;
  const [title, description] = titles[section];
  return <>
    <PageHeader eyebrow={section === "models" ? "MODELS · PROVIDERS" : section === "voice" ? "VOICE · LOCAL TTS" : "CHANNEL · SETTINGS"} title={title} description={description} />
    {section === "models" ? <ModelsCenter notify={notify} />
      : section === "voice" ? <div className="settings-stack"><Card className="voice-settings-card"><div className="voice-avatar"><AudioLines size={22} /></div><div><span className="eyebrow">VOICE CONFIGURATION · SOURCE OF TRUTH</span><h2>{settings?.voice?.name ?? "Đang đọc cấu hình…"}</h2><p>{settings?.voice?.engine ?? "VieNeu-TTS · local"} · tốc độ {settings?.voice?.speed ?? "—"}</p><small>Nguồn: tools/voice_config.py · alignment language=vi · preset và speed không bị Studio ghi đè.</small></div></Card><div className="integration-grid"><IntegrationCard name="VieNeu-TTS" integration={integrations.tts} /><IntegrationCard name="FFmpeg" integration={integrations.ffmpeg} /><IntegrationCard name="Python" integration={integrations.python} /></div><div className="notice-bar"><AudioLines size={15} /> Preview giọng đọc chỉ chạy khi bạn chọn một tập, duyệt kịch bản và bấm tạo voice.</div></div>
      : <div className="settings-stack"><Card className="brand-settings-card"><div><span className="eyebrow">CHANNEL PROFILE</span><h2>{settings?.channel?.name ?? "ĐỦ THỨ HAY"}</h2><p className="brand-slogan">“{settings?.channel?.slogan ?? "Thế giới rộng, chuyện gì cũng hay."}”</p></div><div className="brand-settings-grid">{Object.entries(settings?.channel ?? {}).filter(([key]) => key !== "name" && key !== "slogan").map(([key, value]) => <div key={key}><small>{({ language: "Ngôn ngữ", format: "Khung hình mặc định", targetRuntimeSec: "Thời lượng mục tiêu" } as Record<string, string>)[key] ?? key}</small><strong>{String(value)}</strong></div>)}</div><div className="notice-bar"><Settings2 size={15} /> Profile hiển thị theo brief sản phẩm. Quy tắc hình ảnh/video vẫn lấy từ <code>brand.md</code> và <code>remotion/src/brand.ts</code>; Studio chưa ghi đè hai nguồn này.</div></Card><div className="palette-grid">{(settings?.palette ?? []).map((color: any) => <Card className="palette-card" key={`${color.name}-${color.color}`}><span className="color-swatch" style={{ background: color.color }} /><span><strong>{color.name}</strong><small>{color.role} · {color.color}</small></span></Card>)}</div><div className="integration-grid">{Object.entries(integrations).filter(([key]) => key !== "modelCostStatus").map(([key, item]) => <IntegrationCard key={key} name={({ node: "Node.js", python: "Python", ffmpeg: "FFmpeg", ffprobe: "FFprobe", remotion: "Remotion", opencode: "OpenCode", tts: "VieNeu-TTS", wikimedia: "Wikimedia MCP" } as Record<string, string>)[key] ?? key} integration={item} />)}</div></div>}
  </>;
}

function IntegrationCard({ name, integration }: { name: string; integration?: Integration }) {
  return <Card className="settings-integration"><span className={`integration-dot ${integration?.status ?? "missing"}`} /><div><strong>{name}</strong><small>{integration?.detail ?? "Chưa có trạng thái."}</small></div><Badge value={integration?.status === "ready" ? "ready" : integration?.status === "missing" ? "blocked" : "needs_review"} /></Card>;
}
