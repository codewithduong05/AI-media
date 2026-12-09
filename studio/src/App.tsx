import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Film,
  GitBranch,
  FolderOpen,
  History,
  Cpu,
  Volume2,
  Settings,
  Plus,
  Play,
  Square,
  Trash2,
  Copy,
  Save,
  RefreshCw,
  Languages,
  KeyRound,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { api } from "./api";
import { dict, type Lang } from "./i18n";

type NavKey =
  | "dashboard"
  | "episodes"
  | "pipeline"
  | "media"
  | "renders"
  | "models"
  | "tts"
  | "settings";

interface EpisodeMeta {
  slug: string;
  title: string;
  topic: string;
  description: string;
  targetRuntime: number;
  language: string;
  compositionId: string;
  status: string;
  archived: boolean;
  updatedAt: string;
  stages: Record<string, string>;
}

interface JobRecord {
  id: string;
  episodeSlug?: string;
  stage?: string;
  category: string;
  title: string;
  status: string;
  startedAt: string;
  durationMs?: number;
  logs: string[];
  error?: string;
}

export default function App() {
  const [lang, setLang] = useState<Lang>("vi");
  const t = dict[lang];
  const [nav, setNav] = useState<NavKey>("dashboard");
  const [status, setStatus] = useState<any>(null);
  const [episodes, setEpisodes] = useState<EpisodeMeta[]>([]);
  const [stages, setStages] = useState<string[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [epDetail, setEpDetail] = useState<any>(null);
  const [epTab, setEpTab] = useState<"research" | "script" | "storyboard" | "tts" | "seo" | "qa">("script");
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [voices, setVoices] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [renders, setRenders] = useState<any[]>([]);
  const [toast, setToast] = useState<string>("");
  const toastTimer = useRef<number | null>(null);
  const lastPipelineStage = useRef<Record<string, string>>({});
  const selectedSlugRef = useRef(selectedSlug);
  selectedSlugRef.current = selectedSlug;

  // Pagination & filters
  const [epPage, setEpPage] = useState(1);
  const [mediaPage, setMediaPage] = useState(1);
  const [renderPage, setRenderPage] = useState(1);
  const [modelPage, setModelPage] = useState(1);
  const [freeOnly, setFreeOnly] = useState(true);
  const [modelSearch, setModelSearch] = useState("");
  const [apiProvider, setApiProvider] = useState("openrouter");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [authProviders, setAuthProviders] = useState<Record<string, string>>({});
  const [freeCatalog, setFreeCatalog] = useState<string[]>([]);
  const [ttsTestText, setTtsTestText] = useState("Hello! This is a voice test for MindoMation Local Studio.");
  const [ttsTestUrl, setTtsTestUrl] = useState("");
  const [ttsTesting, setTtsTesting] = useState(false);
  const [kokoroSpeedDraft, setKokoroSpeedDraft] = useState(1);

  // New episode form
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newTopic, setNewTopic] = useState("");

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 6000);
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      new Notification("MindoMation Studio", { body: msg });
    }
  }, []);

  const refreshAll = async () => {
    try {
      const [st, eps, jbs] = await Promise.all([
        api<any>("/api/status"),
        api<{ episodes: EpisodeMeta[]; stages: string[] }>("/api/episodes"),
        api<{ jobs: JobRecord[] }>("/api/jobs"),
      ]);
      setStatus(st);
      setKokoroSpeedDraft(Number(st.settings?.kokoroSpeed ?? 1));
      setEpisodes(eps.episodes);
      setStages(eps.stages);
      setJobs(jbs.jobs);
      if (!selectedSlugRef.current && eps.episodes.length > 0) {
        setSelectedSlug(eps.episodes[0].slug);
      }
    } catch (e: any) {
      notify(`Error: ${e.message}`);
    }
  };

  useEffect(() => {
    refreshAll();
    const es = new EventSource("/api/jobs/stream");
    es.addEventListener("job", (ev) => {
      const updated = JSON.parse((ev as MessageEvent).data) as JobRecord;
      if (updated.category === "pipeline" && updated.episodeSlug) {
        const previousStage = lastPipelineStage.current[updated.id];
        if (updated.status === "running" && updated.stage && updated.stage !== previousStage) {
          lastPipelineStage.current[updated.id] = updated.stage;
          const stageName = updated.stage.replace(/_/g, " ");
          notify(lang === "vi" ? `Đang sản xuất ${updated.episodeSlug}: ${stageName}` : `Producing ${updated.episodeSlug}: ${stageName}`);
        } else if (["completed", "failed", "cancelled"].includes(updated.status)) {
          delete lastPipelineStage.current[updated.id];
          const message = updated.status === "completed"
            ? (lang === "vi" ? `Đã sản xuất xong tập ${updated.episodeSlug}` : `Production completed for ${updated.episodeSlug}`)
            : updated.status === "failed"
              ? (lang === "vi" ? `Quy trình dừng tại ${updated.stage ?? "bước không xác định"}: ${updated.error ?? updated.episodeSlug}` : `Production stopped at ${updated.stage ?? "unknown stage"}: ${updated.error ?? updated.episodeSlug}`)
              : (lang === "vi" ? `Đã hủy quy trình của ${updated.episodeSlug}` : `Production cancelled for ${updated.episodeSlug}`);
          notify(message);
        }
      }
      refreshAll();
      const activeSlug = selectedSlugRef.current;
      if (updated.episodeSlug && updated.episodeSlug === activeSlug) {
        api<any>(`/api/episodes/${activeSlug}`).then(setEpDetail).catch(() => {});
      }
    });
    es.addEventListener("log", (ev) => {
      const { jobId, line } = JSON.parse((ev as MessageEvent).data);
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, logs: [...j.logs.slice(-200), line] } : j))
      );
    });
    return () => es.close();
  }, [lang, notify]);

  useEffect(() => {
    if (selectedSlug) {
      api<any>(`/api/episodes/${selectedSlug}`).then(setEpDetail).catch(() => {});
    }
  }, [selectedSlug]);

  useEffect(() => {
    if (nav === "models") {
      if (models.length === 0) {
        api<{ models: string[] }>("/api/opencode/models").then((r) => setModels(r.models)).catch(() => {});
      }
      api<{ providers: Record<string, string> }>("/api/opencode/auth-status").then((r) => setAuthProviders(r.providers)).catch(() => {});
    }
    if (nav === "tts" && voices.length === 0) {
      api<{ voices: any[] }>("/api/tts/voices").then((r) => setVoices(r.voices)).catch(() => {});
    }
    if (nav === "media") {
      api<{ items: any[] }>("/api/media").then((r) => setMedia(r.items)).catch(() => {});
    }
    if (nav === "renders") {
      api<{ renders: any[] }>("/api/renders").then((r) => setRenders(r.renders)).catch(() => {});
    }
  }, [nav]);

  const handleCreateEpisode = async () => {
    if (!newTitle || !newSlug) return notify("Title and slug are required");
    try {
      const ep = await api<EpisodeMeta>("/api/episodes", {
        method: "POST",
        body: JSON.stringify({ title: newTitle, slug: newSlug, topic: newTopic || newTitle }),
      });
      setNewTitle("");
      setNewSlug("");
      setNewTopic("");
      setSelectedSlug(ep.slug);
      await refreshAll();
      notify(`Created episode ${ep.slug}`);
    } catch (e: any) {
      notify(e.message);
    }
  };

  const handleSaveFile = async (filename: string, content: string) => {
    try {
      await api(`/api/episodes/${selectedSlug}/files/${filename}`, {
        method: "PUT",
        body: JSON.stringify({ content }),
      });
      await refreshAll();
      const updated = await api<any>(`/api/episodes/${selectedSlug}`);
      setEpDetail(updated);
      notify(`Saved ${filename}`);
    } catch (e: any) {
      notify(e.message);
    }
  };

  const handleRunPipeline = async () => {
    if (!selectedSlug) return;
    try {
      await api(`/api/episodes/${selectedSlug}/run-pipeline`, {
        method: "POST",
      });
      notify(lang === "vi" ? `Đã bắt đầu quy trình sản xuất cho ${selectedSlug}` : `Production pipeline started for ${selectedSlug}`);
      refreshAll();
    } catch (e: any) {
      notify(e.message);
    }
  };

  const handleCancelJob = async (id: string) => {
    await api(`/api/jobs/${id}/cancel`, { method: "POST" });
    notify("Cancellation requested");
    refreshAll();
  };

  const navItems: Array<{ key: NavKey; label: string; icon: any }> = [
    { key: "dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { key: "episodes", label: t.nav.episodes, icon: Film },
    { key: "pipeline", label: t.nav.pipeline, icon: GitBranch },
    { key: "media", label: t.nav.media, icon: FolderOpen },
    { key: "renders", label: t.nav.renders, icon: History },
    { key: "models", label: t.nav.models, icon: Cpu },
    { key: "tts", label: t.nav.tts, icon: Volume2 },
    { key: "settings", label: t.nav.settings, icon: Settings },
  ];

  const paginate = <T,>(items: T[], page: number, perPage = 8) => {
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    const safePage = Math.min(Math.max(1, page), totalPages);
    return {
      slice: items.slice((safePage - 1) * perPage, safePage * perPage),
      totalPages,
      safePage,
    };
  };

  const Paginator = ({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) =>
    totalPages > 1 ? (
      <div className="between" style={{ marginTop: 12 }}>
        <span className="muted">{t.page} {page} / {totalPages}</span>
        <div className="row">
          <button className="btn" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={14} /> {t.prev}</button>
          <button className="btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>{t.next} <ChevronRight size={14} /></button>
        </div>
      </div>
    ) : null;

  const scriptText = epDetail?.files?.script ?? "";
  const wordCount = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((wordCount / 150) * 60);
  const runningPipeline = jobs.find((job) => job.category === "pipeline" && job.episodeSlug === selectedSlug && job.status === "running");
  const productionStages = stages.filter((stage) => stage !== "topic_input" && stage !== "completed");
  const doneStages = productionStages.filter((stage) => epDetail?.meta?.stages?.[stage] === "completed").length;
  const stageLabels: Record<string, string> = lang === "vi"
    ? {
        research: "Nghiên cứu",
        script_writing: "Viết kịch bản",
        script_review: "Duyệt kịch bản",
        visual_direction: "Định hướng hình ảnh",
        scene_generation: "Tạo cảnh",
        tts_generation: "Tạo giọng đọc",
        remotion_implementation: "Dựng hoạt cảnh",
        video_rendering: "Render video",
        quality_assurance: "Kiểm tra chất lượng",
        seo_generation: "Tạo SEO",
        completed: "Hoàn tất",
      }
    : {};
  const stageLabel = (stage: string) => stageLabels[stage] ?? stage.replace(/_/g, " ");

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand" style={{ justifyContent: "space-between" }}>
          <div className="row">
            <Film size={18} color="#818cf8" />
            <span>{t.brand}</span>
          </div>
          <button className="btn" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => setLang(lang === "vi" ? "en" : "vi")}>
            <Languages size={12} /> {lang.toUpperCase()}
          </button>
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              className={`nav-btn ${nav === item.key ? "active" : ""}`}
              onClick={() => setNav(item.key)}
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      <main className="main">
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        {nav === "dashboard" && status && (
          <div>
            <div className="between" style={{ marginBottom: 18 }}>
              <h1 className="h1" style={{ margin: 0 }}>Dashboard</h1>
              <button className="btn" onClick={refreshAll}><RefreshCw size={14} /> Refresh</button>
            </div>
            <div className="grid-4">
              <div className="card"><div className="muted">Total Episodes</div><div className="stat-val">{status.stats.totalEpisodes}</div></div>
              <div className="card"><div className="muted">In Progress</div><div className="stat-val">{status.stats.inProgress}</div></div>
              <div className="card"><div className="muted">Completed</div><div className="stat-val">{status.stats.completed}</div></div>
              <div className="card"><div className="muted">Failed Jobs</div><div className="stat-val">{status.stats.failedJobs}</div></div>
            </div>

            <div className="grid-4" style={{ marginTop: 12 }}>
              <div className="card">
                <div className="muted">Token đã dùng hôm nay</div>
                <div className="stat-val">{Number(status.tokenUsage?.today?.total ?? 0).toLocaleString()}</div>
                <div className="muted">Ngày {status.tokenUsage?.today?.date} · Input {Number(status.tokenUsage?.today?.input ?? 0).toLocaleString()} · Output {Number(status.tokenUsage?.today?.output ?? 0).toLocaleString()}</div>
              </div>
              <div className="card">
                <div className="muted">Token đã dùng toàn bộ</div>
                <div className="stat-val">{Number(status.tokenUsage?.allTime?.total ?? 0).toLocaleString()}</div>
                <div className="muted">OpenCode báo về · {status.tokenUsage?.allTime?.calls ?? 0} lượt phản hồi</div>
              </div>
              <div className="card">
                <div className="muted">Context còn ước lượng · lượt gần nhất</div>
                {status.tokenUsage?.currentContext ? <>
                  <div className="stat-val">{Number(status.tokenUsage.currentContext.estimatedRemainingTokens).toLocaleString()}</div>
                  <div className="muted">{status.tokenUsage.currentContext.model} · dùng {Number(status.tokenUsage.currentContext.inputAndOutputTokens).toLocaleString()} / {Number(status.tokenUsage.currentContext.configuredWindowTokens).toLocaleString()}</div>
                  <div className="muted">Đo lúc {new Date(status.tokenUsage.currentContext.measuredAt).toLocaleString()}</div>
                </> : <div className="muted" style={{ marginTop: 8 }}>Chưa có usage token từ model</div>}
              </div>
              <div className="card">
                <div className="muted">Ước lượng còn đến hết pipeline</div>
                <div className="stat-val">{Number(status.tokenUsage?.remainingPipelineEstimate?.tokens ?? 0).toLocaleString()}</div>
                <div className="muted">{status.tokenUsage?.remainingPipelineEstimate?.activePipelines ?? 0} pipeline · lịch sử {Number(status.tokenUsage?.remainingPipelineEstimate?.historyBasedTokens ?? 0).toLocaleString()} + định mức {Number(status.tokenUsage?.remainingPipelineEstimate?.baselineTokens ?? 0).toLocaleString()}</div>
              </div>
            </div>
            <div className="card" style={{ marginTop: 12 }}>
              <h2 className="h2">Model routing</h2>
              <p className="muted">Qwen local: <strong style={{ color: "#fff" }}>{status.settings.localModel}</strong> · model mạnh: <strong style={{ color: "#fff" }}>{status.settings.selectedModel}</strong></p>
              <div className="row" style={{ flexWrap: "wrap" }}>
                {Object.entries(status.modelRouting ?? {}).map(([stage, tier]) => <span key={stage} className="badge completed" title={stage}>
                  {stage.replace(/_/g, " ")}: {tier === "local" ? "Qwen local" : "model mạnh"}
                </span>)}
              </div>
              <div style={{ marginTop: 12 }}>
                <div className="muted" style={{ marginBottom: 6 }}>Token thực theo model (toàn thời gian)</div>
                {Object.entries(status.tokenUsage?.byModel ?? {}).length === 0
                  ? <span className="muted">Chưa có usage do OpenCode báo về.</span>
                  : Object.entries(status.tokenUsage.byModel).map(([model, usage]: [string, any]) => <div key={model} className="between" style={{ padding: "4px 0" }}>
                      <span>{model}</span><strong>{Number(usage.total).toLocaleString()} tokens</strong>
                    </div>)}
              </div>
              <p className="muted">Token thực lấy từ OpenCode nếu model/provider gửi usage. Context và token còn đến hết pipeline là ước lượng theo giới hạn cấu hình và lịch sử; không phải số dư tài khoản API.</p>
            </div>

            <div className="grid-2">
              <div className="card">
                <h2 className="h2">Active Configuration & Integrations</h2>
                <p className="muted">AI Model: <strong style={{ color: "#fff" }}>{status.settings.selectedModel}</strong></p>
                <p className="muted">TTS: <strong style={{ color: "#fff" }}>
                  {status.settings.ttsEngine === "edge-tts" ? `Edge TTS · ${status.settings.ttsVoice} · network-backed`
                    : status.settings.ttsEngine === "kokoro" ? `Kokoro · ${status.settings.kokoroVoice} · local`
                      : status.integrations.localKokoro ? `Kokoro · ${status.settings.kokoroVoice} · local (auto)`
                        : `Edge TTS · ${status.settings.ttsVoice} · network fallback`}
                </strong></p>
                <div className="row" style={{ marginTop: 10, flexWrap: "wrap" }}>
                  {Object.entries(status.integrations).map(([k, v]) => (
                    <span key={k} className={`badge ${v ? "completed" : "failed"}`}>
                      {k}: {v ? "installed" : "missing"}
                    </span>
                  ))}
                </div>
                <p className="muted">These checks confirm local tools are present; they do not verify provider account balance or model access.</p>
              </div>

              <div className="card">
                <h2 className="h2">Recent Episodes</h2>
                {status.recentEpisodes.map((ep: EpisodeMeta) => (
                  <div key={ep.slug} className="between" style={{ padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                    <span>{ep.title} <span className="muted">({ep.slug})</span></span>
                    <button className="btn" onClick={() => { setSelectedSlug(ep.slug); setNav("episodes"); }}>Open</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ marginTop: 16 }}>
              <h2 className="h2">Recent Jobs & Live Logs</h2>
              {jobs.slice(0, 5).map((j) => (
                <div key={j.id} style={{ marginBottom: 12 }}>
                  <div className="between" style={{ marginBottom: 4 }}>
                    <span><strong>{j.title}</strong> <span className={`badge ${j.status}`}>{j.status}</span></span>
                    {j.status === "running" && (
                      <button className="btn btn-danger" onClick={() => handleCancelJob(j.id)}><Square size={12} /> Cancel</button>
                    )}
                  </div>
                  {j.error && <div className="job-error" role="alert">{j.error}</div>}
                  {j.logs.length > 0 && <div className="log-box">{j.logs.slice(-8).map((line) => line.replace(/\u001b\[[0-?]*[ -/]*[@-~]/g, "")).join("\n")}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {nav === "episodes" && (
          <div>
            <h1 className="h1">Episodes</h1>
            <div className="card" style={{ marginBottom: 16 }}>
              <h2 className="h2">Create New Episode</h2>
              <div className="grid-4" style={{ marginBottom: 10 }}>
                <input className="input" placeholder="Title (e.g. Why Planes Fly)" value={newTitle} onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                }} />
                <input className="input" placeholder="Slug (e.g. why-planes-fly)" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} />
                <input className="input" placeholder="Topic / Hook" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} />
                <button className="btn btn-primary" onClick={handleCreateEpisode}><Plus size={15} /> Create Episode</button>
              </div>
            </div>

            <div className="grid-2" style={{ gridTemplateColumns: "280px 1fr" }}>
              <div className="card">
                <h2 className="h2">{t.allEpisodes} ({episodes.length})</h2>
                {paginate(episodes, epPage, 8).slice.map((ep) => (
                  <div
                    key={ep.slug}
                    onClick={() => setSelectedSlug(ep.slug)}
                    style={{
                      padding: "10px",
                      borderRadius: 8,
                      cursor: "pointer",
                      background: selectedSlug === ep.slug ? "var(--panel-2)" : "transparent",
                      marginBottom: 4,
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{ep.title}</div>
                    <div className="muted">{ep.slug} • {ep.targetRuntime}s</div>
                  </div>
                ))}
                <Paginator page={paginate(episodes, epPage, 8).safePage} totalPages={paginate(episodes, epPage, 8).totalPages} onChange={setEpPage} />
              </div>

              {epDetail && (
                <div className="card">
                  <div className="between" style={{ marginBottom: 12 }}>
                    <div>
                      <h2 className="h2" style={{ margin: 0 }}>{epDetail.meta.title}</h2>
                      <div className="muted">episodes/{epDetail.meta.slug}/</div>
                    </div>
                    <div className="row">
                      <button className="btn" onClick={async () => {
                        const target = prompt("New slug for duplicate:", `${epDetail.meta.slug}-copy`);
                        if (!target) return;
                        await api(`/api/episodes/${epDetail.meta.slug}/duplicate`, { method: "POST", body: JSON.stringify({ newSlug: target }) });
                        refreshAll();
                      }}><Copy size={13} /> Duplicate</button>
                      <button className="btn btn-danger" onClick={async () => {
                        if (!confirm(`Delete ${epDetail.meta.slug}?`)) return;
                        await api(`/api/episodes/${epDetail.meta.slug}`, { method: "DELETE" });
                        setSelectedSlug("");
                        setEpDetail(null);
                        refreshAll();
                      }}><Trash2 size={13} /> Delete</button>
                    </div>
                  </div>

                  <div className="tabs">
                    {(["research", "script", "storyboard", "tts", "seo", "qa"] as const).map((t) => (
                      <button key={t} className={`btn ${epTab === t ? "btn-primary" : ""}`} onClick={() => setEpTab(t)}>
                        {t.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {epTab === "research" && (
                    <div>
                      <textarea className="textarea" value={epDetail.files.research} onChange={(e) => setEpDetail({ ...epDetail, files: { ...epDetail.files, research: e.target.value } })} />
                      <div className="row" style={{ marginTop: 10 }}>
                        <button className="btn btn-primary" onClick={() => handleSaveFile("research.md", epDetail.files.research)}><Save size={14} /> Save Research</button>
                      </div>
                    </div>
                  )}

                  {epTab === "script" && (
                    <div>
                      <div className="muted" style={{ marginBottom: 6 }}>Words: {wordCount} • Est. duration: ~{estSeconds}s</div>
                      <textarea className="textarea" value={epDetail.files.script} onChange={(e) => setEpDetail({ ...epDetail, files: { ...epDetail.files, script: e.target.value } })} />
                      <div className="row" style={{ marginTop: 10 }}>
                        <button className="btn btn-primary" onClick={() => handleSaveFile("script.md", epDetail.files.script)}><Save size={14} /> Save Script</button>
                      </div>
                    </div>
                  )}

                  {epTab === "storyboard" && (
                    <div>
                      <textarea className="textarea" value={epDetail.files.storyboard} onChange={(e) => setEpDetail({ ...epDetail, files: { ...epDetail.files, storyboard: e.target.value } })} />
                      <div className="row" style={{ marginTop: 10 }}>
                        <button className="btn btn-primary" onClick={() => handleSaveFile("storyboard.md", epDetail.files.storyboard)}><Save size={14} /> Save Storyboard</button>
                      </div>
                    </div>
                  )}

                  {epTab === "tts" && (
                    <div>
                      <p className="muted">Uses configured {status?.settings?.ttsEngine === "edge-tts" ? "network-backed Edge TTS" : "local Kokoro when available"}; Edge TTS is only the configured fallback in auto mode.</p>
                      <p className="muted">Narration is generated automatically during the production pipeline.</p>
                    </div>
                  )}

                  {epTab === "seo" && (
                    <div>
                      <textarea className="textarea" value={epDetail.files.seo} onChange={(e) => setEpDetail({ ...epDetail, files: { ...epDetail.files, seo: e.target.value } })} />
                      <div className="row" style={{ marginTop: 10 }}>
                        <button className="btn btn-primary" onClick={() => handleSaveFile("seo.md", epDetail.files.seo)}><Save size={14} /> Save SEO</button>
                      </div>
                    </div>
                  )}

                  {epTab === "qa" && (
                    <div>
                      <textarea className="textarea" value={epDetail.files.qa} onChange={(e) => setEpDetail({ ...epDetail, files: { ...epDetail.files, qa: e.target.value } })} />
                      <div className="row" style={{ marginTop: 10 }}>
                        <span className="muted">QA runs automatically after rendering.</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {nav === "pipeline" && (
          <div>
            <div className="between" style={{ marginBottom: 16 }}>
              <h1 className="h1" style={{ margin: 0 }}>Production Pipeline</h1>
              <select className="select" style={{ width: 260 }} value={selectedSlug} onChange={(e) => setSelectedSlug(e.target.value)}>
                {episodes.map((ep) => <option key={ep.slug} value={ep.slug}>{ep.title} ({ep.slug})</option>)}
              </select>
            </div>

            {epDetail && (
              <div>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="between" style={{ flexWrap: "wrap" }}>
                    <div>
                      <h2 className="h2" style={{ marginBottom: 5 }}>{lang === "vi" ? "Sản xuất tự động" : "Automated production"}</h2>
                      <div className="muted">
                        {runningPipeline
                          ? `${lang === "vi" ? "Đang chạy" : "Running"}: ${stageLabel(runningPipeline.stage ?? "")}`
                          : `${doneStages}/${productionStages.length} ${lang === "vi" ? "công đoạn hoàn tất" : "stages complete"}`}
                        {runningPipeline ? ` · ${doneStages}/${productionStages.length}` : ""}
                      </div>
                    </div>
                    <button className="btn btn-primary" disabled={!selectedSlug || !!runningPipeline} onClick={handleRunPipeline}>
                      <Play size={14} /> {runningPipeline
                        ? (lang === "vi" ? "Đang chạy quy trình" : "Pipeline running")
                        : (lang === "vi" ? "Chạy toàn bộ quy trình" : "Run full pipeline")}
                    </button>
                  </div>
                  <div className="progress-track" aria-label={`${doneStages} of ${productionStages.length} stages complete`}>
                    <div className="progress-value" style={{ width: `${productionStages.length ? (doneStages / productionStages.length) * 100 : 0}%` }} />
                  </div>
                  <p className="muted" style={{ marginBottom: 0 }}>
                    {lang === "vi"
                      ? "Các công đoạn tự chạy lần lượt. Nếu có lỗi, quy trình dừng và thông báo bước gặp lỗi."
                      : "Stages run in order automatically. The pipeline stops and reports the step if an error occurs."}
                  </p>
                </div>
                <div className="grid-4">
                  {stages.map((st) => {
                    const state = epDetail.meta.stages[st] || "pending";
                    return (
                      <div key={st} className="card">
                        <div className="between" style={{ marginBottom: 8 }}>
                          <strong style={{ fontSize: 13 }}>{stageLabel(st)}</strong>
                          <span className={`badge ${state}`}>{state.replace(/_/g, " ")}</span>
                        </div>
                        {runningPipeline?.stage === st && <div className="muted">{lang === "vi" ? "Đang thực hiện" : "In progress"}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {nav === "media" && (() => {
          const { slice, totalPages, safePage } = paginate(media, mediaPage, 10);
          return (
            <div>
              <h1 className="h1">{t.nav.media} ({media.length})</h1>
              <div className="card">
                {slice.map((m) => (
                  <div key={m.relativePath} className="between" style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                    <div>
                      <div><strong>{m.name}</strong> <span className="badge">{m.type}</span></div>
                      <div className="muted">{m.relativePath} • {(m.sizeBytes / 1024).toFixed(1)} KB</div>
                      {m.type === "audio" && <audio controls src={`/api/media/file?path=${encodeURIComponent(m.relativePath)}`} style={{ marginTop: 6, height: 32 }} />}
                      {m.type === "video" && <video controls src={`/api/media/file?path=${encodeURIComponent(m.relativePath)}`} style={{ marginTop: 6, maxHeight: 220 }} />}
                    </div>
                    <button className="btn btn-danger" onClick={async () => {
                      if (!confirm(`Delete ${m.name}?`)) return;
                      await api(`/api/media/file?path=${encodeURIComponent(m.relativePath)}`, { method: "DELETE" });
                      api<{ items: any[] }>("/api/media").then((r) => setMedia(r.items));
                    }}><Trash2 size={13} /></button>
                  </div>
                ))}
                <Paginator page={safePage} totalPages={totalPages} onChange={setMediaPage} />
              </div>
            </div>
          );
        })()}

        {nav === "renders" && (
          <div>
            <h1 className="h1">Render History</h1>
            <p className="muted" style={{ marginTop: -10 }}>Video renders are started by the automated production pipeline.</p>
            <div className="card">
              <h2 className="h2">{t.nav.renders} ({renders.length})</h2>
              {renders.length === 0 && <div className="muted">No renders recorded yet.</div>}
              {paginate(renders, renderPage, 10).slice.map((r) => (
                <div key={r.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                  <div className="between">
                    <strong>{r.compositionId}</strong>
                    <span className={`badge ${r.status}`}>{r.status}</span>
                  </div>
                  <div className="muted">{r.outputFile} • {r.createdAt}</div>
                </div>
              ))}
              <Paginator page={paginate(renders, renderPage, 10).safePage} totalPages={paginate(renders, renderPage, 10).totalPages} onChange={setRenderPage} />
            </div>
          </div>
        )}

        {nav === "models" && (() => {
          const combined = Array.from(new Set([...freeCatalog, ...models]));
          const filtered = combined.filter((m) => {
            const matchesSearch = !modelSearch || m.toLowerCase().includes(modelSearch.toLowerCase());
            const isFree = /:free|free|flash-lite|deepseek-flash/i.test(m);
            return matchesSearch && (!freeOnly || isFree);
          });
          const { slice, totalPages, safePage } = paginate(filtered, modelPage, 12);
          return (
            <div>
              <div className="between" style={{ marginBottom: 18 }}>
                <h1 className="h1" style={{ margin: 0 }}>{t.modelsTitle}</h1>
                <button className="btn btn-primary" onClick={async () => {
                  const r = await api<{ models: string[] }>("/api/opencode/free-models");
                  setFreeCatalog(r.models);
                  setFreeOnly(true);
                  setModelPage(1);
                  notify(`Found ${r.models.length} free models from OpenRouter`);
                }}><RefreshCw size={14} /> {lang === "vi" ? "Tìm tất cả Model Free" : "Discover Free Models"}</button>
              </div>

              <div className="card" style={{ marginBottom: 16 }}>
                <h2 className="h2"><KeyRound size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />{t.apiIntegration}</h2>
                <div className="grid-4" style={{ marginBottom: 10 }}>
                  <select className="select" value={apiProvider} onChange={(e) => setApiProvider(e.target.value)}>
                    <option value="openrouter">OpenRouter (Free models)</option>
                    <option value="302ai">302.ai</option>
                    <option value="google">Google Gemini</option>
                    <option value="openai">OpenAI Compatible</option>
                  </select>
                  <input
                    type="password"
                    className="input"
                    style={{ gridColumn: "span 2" }}
                    placeholder={t.apiKeyPlaceholder}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                  />
                  <button className="btn btn-primary" onClick={async () => {
                    if (!apiKeyInput.trim()) return notify("API Key required");
                    await api("/api/opencode/auth", { method: "POST", body: JSON.stringify({ provider: apiProvider, apiKey: apiKeyInput }) });
                    setApiKeyInput("");
                    const st = await api<{ providers: Record<string, string> }>("/api/opencode/auth-status");
                    setAuthProviders(st.providers);
                    notify(`Saved API key for ${apiProvider}`);
                  }}>{t.saveApiKey}</button>
                </div>
                {Object.keys(authProviders).length > 0 && (
                  <div className="muted">
                    {t.configuredProviders}{" "}
                    {Object.entries(authProviders).map(([p, mask]) => (
                      <span key={p} className="badge completed" style={{ marginRight: 6 }}>{p}: {mask}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <div className="between" style={{ marginBottom: 12, flexWrap: "wrap" }}>
                  <div className="row">
                    <button className={`btn ${freeOnly ? "btn-primary" : ""}`} onClick={() => { setFreeOnly(true); setModelPage(1); }}>{t.freeOnly}</button>
                    <button className={`btn ${!freeOnly ? "btn-primary" : ""}`} onClick={() => { setFreeOnly(false); setModelPage(1); }}>{t.allModels} ({models.length})</button>
                  </div>
                  <input
                    className="input"
                    style={{ maxWidth: 260 }}
                    placeholder={t.searchModels}
                    value={modelSearch}
                    onChange={(e) => { setModelSearch(e.target.value); setModelPage(1); }}
                  />
                </div>
                {slice.length === 0 ? (
                  <div className="muted">{t.noFreeModels}</div>
                ) : (
                  <div className="grid-4">
                    {slice.map((m) => (
                      <button
                        key={m}
                        className={`btn ${status?.settings?.selectedModel === m ? "btn-primary" : ""}`}
                        onClick={async () => {
                          await api("/api/settings", { method: "PATCH", body: JSON.stringify({ selectedModel: m }) });
                          await refreshAll();
                          notify(`Selected model: ${m}`);
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
                <Paginator page={safePage} totalPages={totalPages} onChange={setModelPage} />
              </div>
            </div>
          );
        })()}

        {nav === "tts" && (
          <div>
            <h1 className="h1">{t.nav.tts}</h1>
            <div className="card" style={{ marginBottom: 16 }}>
              <label className="muted" htmlFor="tts-engine">{lang === "vi" ? "Bộ máy giọng đọc" : "Narration engine"}</label>
              <select
                id="tts-engine"
                className="select"
                style={{ marginTop: 6, marginBottom: 12 }}
                value={status?.settings?.ttsEngine || "auto"}
                onChange={async (e) => {
                  await api("/api/settings", { method: "PATCH", body: JSON.stringify({ ttsEngine: e.target.value }) });
                  await refreshAll();
                  notify(`Updated narration engine to ${e.target.value}`);
                }}
              >
                <option value="auto">Auto · local Kokoro first, Edge fallback</option>
                <option value="kokoro">Kokoro · local</option>
                <option value="edge-tts">Microsoft Edge TTS · network-backed</option>
              </select>
              <p className="muted">
                {status?.settings?.ttsEngine === "kokoro" && !status?.integrations?.localKokoro
                  ? "Kokoro is selected but its local Python environment is unavailable. Check SHORTS_KOKORO_PYTHON with `python pipeline.py doctor`."
                  : status?.settings?.ttsEngine === "auto"
                    ? `Auto mode uses ${status?.integrations?.localKokoro ? "local Kokoro" : "network-backed Edge TTS (local Kokoro is unavailable)"}.`
                    : "The selected engine is used for new production runs; cached narration is reused when its inputs match."}
              </p>

              {status?.settings?.ttsEngine !== "edge-tts" && (
                <div style={{ marginBottom: 14 }}>
                  <label className="muted" htmlFor="kokoro-voice">Kokoro voice (local)</label>
                  <select
                    id="kokoro-voice"
                    className="select"
                    style={{ marginTop: 6 }}
                    value={status?.settings?.kokoroVoice || "af_heart"}
                    onChange={async (e) => {
                      await api("/api/settings", { method: "PATCH", body: JSON.stringify({ kokoroVoice: e.target.value }) });
                      await refreshAll();
                      notify(`Updated local voice to ${e.target.value}`);
                    }}
                  >
                    {[
                      ["af_heart", "American female · Heart"], ["af_bella", "American female · Bella"],
                      ["af_nicole", "American female · Nicole"], ["af_sarah", "American female · Sarah"],
                      ["af_sky", "American female · Sky"], ["am_adam", "American male · Adam"],
                      ["am_michael", "American male · Michael"],
                    ].map(([voice, label]) => <option key={voice} value={voice}>{label}</option>)}
                  </select>
                  <label className="muted" htmlFor="kokoro-speed" style={{ display: "block", marginTop: 12 }}>
                    Kokoro speed: {status?.settings?.kokoroSpeed ?? 1}×
                  </label>
                  <input
                    id="kokoro-speed"
                    type="range"
                    min="0.8"
                    max="1.2"
                    step="0.05"
                    value={kokoroSpeedDraft}
                    onChange={(e) => setKokoroSpeedDraft(Number(e.target.value))}
                    onBlur={async () => {
                      await api("/api/settings", { method: "PATCH", body: JSON.stringify({ kokoroSpeed: kokoroSpeedDraft }) });
                      await refreshAll();
                    }}
                  />
                </div>
              )}

              {status?.settings?.ttsEngine !== "kokoro" && (
                <div>
                  <label className="muted" htmlFor="edge-voice">Edge TTS voice (network-backed fallback/preview)</label>
                  <select
                    id="edge-voice"
                    className="select"
                    style={{ marginTop: 6 }}
                    value={status?.settings?.ttsVoice || ""}
                    onChange={async (e) => {
                      await api("/api/settings", { method: "PATCH", body: JSON.stringify({ ttsVoice: e.target.value }) });
                      await refreshAll();
                      notify(`Updated Edge TTS voice to ${e.target.value}`);
                    }}
                  >
                    {voices.map((v) => <option key={v.ShortName} value={v.ShortName}>{v.ShortName} ({v.Gender})</option>)}
                  </select>
                </div>
              )}
            </div>

            <div className="card">
              <h2 className="h2">{lang === "vi" ? "Nghe thử Edge TTS" : "Edge TTS Preview"}</h2>
              <p className="muted">Preview uses the network-backed Edge TTS service; production runs use the engine selected above.</p>
              <input
                className="input"
                style={{ marginBottom: 10 }}
                value={ttsTestText}
                onChange={(e) => setTtsTestText(e.target.value)}
                placeholder="Enter sample text..."
              />
              <div className="row">
                <button
                  className="btn btn-primary"
                  disabled={ttsTesting}
                  onClick={async () => {
                    setTtsTesting(true);
                    try {
                      const r = await api<{ url: string }>("/api/tts/test", {
                        method: "POST",
                        body: JSON.stringify({ text: ttsTestText, voice: status?.settings?.ttsVoice }),
                      });
                      setTtsTestUrl(r.url);
                    } catch (e: any) {
                      notify(e.message);
                    } finally {
                      setTtsTesting(false);
                    }
                  }}
                >
                  <Volume2 size={14} /> {ttsTesting ? (lang === "vi" ? "Đang tạo..." : "Generating...") : (lang === "vi" ? "Nghe thử" : "Test Voice")}
                </button>
                {ttsTestUrl && <audio controls autoPlay src={ttsTestUrl} style={{ height: 36 }} />}
              </div>
            </div>
          </div>
        )}

        {nav === "settings" && status && (
          <div>
            <h1 className="h1">Project Settings</h1>
            <div className="card">
              <h2 className="h2">Model routing & token budget</h2>
              <p className="muted">Model mạnh hiện lấy từ lựa chọn trong mục AI Models. Qwen local dùng cho viết nháp, storyboard, kế hoạch cảnh và SEO.</p>
              <label className="muted" htmlFor="local-model">Qwen model ID (OpenCode provider/model)</label>
              <input
                id="local-model"
                className="input"
                style={{ maxWidth: 460, marginTop: 6 }}
                defaultValue={status.settings.localModel}
                onBlur={async (e) => {
                  if (e.currentTarget.value.trim() === status.settings.localModel) return;
                  try { await api("/api/settings", { method: "PATCH", body: JSON.stringify({ localModel: e.currentTarget.value.trim() }) }); await refreshAll(); }
                  catch (error: any) { notify(error.message); }
                }}
              />
              <div className="grid-2" style={{ marginTop: 12 }}>
                <label className="muted">Qwen context window (tokens)
                  <input className="input" type="number" min={2048} max={2000000} step={1024} defaultValue={status.settings.localContextWindowTokens} style={{ marginTop: 6 }} onBlur={async (e) => {
                    const value = Number(e.currentTarget.value);
                    if (!Number.isInteger(value) || value < 2048 || value > 2000000 || value === status.settings.localContextWindowTokens) return;
                    try { await api("/api/settings", { method: "PATCH", body: JSON.stringify({ localContextWindowTokens: value }) }); await refreshAll(); } catch (error: any) { notify(error.message); }
                  }} />
                </label>
                <label className="muted">Strong model context window (tokens)
                  <input className="input" type="number" min={2048} max={2000000} step={1024} defaultValue={status.settings.strongContextWindowTokens} style={{ marginTop: 6 }} onBlur={async (e) => {
                    const value = Number(e.currentTarget.value);
                    if (!Number.isInteger(value) || value < 2048 || value > 2000000 || value === status.settings.strongContextWindowTokens) return;
                    try { await api("/api/settings", { method: "PATCH", body: JSON.stringify({ strongContextWindowTokens: value }) }); await refreshAll(); } catch (error: any) { notify(error.message); }
                  }} />
                </label>
              </div>
              <p className="muted" style={{ marginTop: 10 }}>Context window cần đối chiếu cấu hình Ollama/provider của bạn. Token còn lại chỉ là ước lượng theo giới hạn đã nhập.</p>
            </div>
            <div className="card">
              <p className="muted">Default Target Runtime (seconds):</p>
              <input
                type="number"
                className="input"
                style={{ maxWidth: 160 }}
                value={status.settings.defaultRuntime}
                onChange={async (e) => {
                  await api("/api/settings", { method: "PATCH", body: JSON.stringify({ defaultRuntime: Number(e.target.value) }) });
                  refreshAll();
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
