import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, Boxes, ChevronRight, CircleHelp, Clapperboard, Cpu, FolderOpen, GitBranch, History, LayoutDashboard, Lightbulb, LoaderCircle, Settings, UserRound, Volume2 } from "lucide-react";
import { api } from "./api";
import type { DashboardData, Idea, JobRecord, ProjectDetail, ProjectSummary } from "./types";
import { Dashboard } from "./components/Dashboard";
import { IdeaLab } from "./components/IdeaLab";
import { ProjectList } from "./components/ProjectList";
import { ProjectWorkspace } from "./components/ProjectWorkspace";
import { FileLibrary, PipelineView, SettingsView, type MediaItem } from "./components/Operations";

type NavKey = "dashboard" | "ideas" | "projects" | "pipeline" | "media" | "renders" | "models" | "voice" | "settings" | "workspace";
const navItems: Array<{ key: NavKey; label: string; icon: typeof LayoutDashboard; group: string }> = [
  { key: "dashboard", label: "Tổng quan", icon: LayoutDashboard, group: "Sản xuất" },
  { key: "ideas", label: "Kho ý tưởng", icon: Lightbulb, group: "Sản xuất" },
  { key: "projects", label: "Video / Tập", icon: Clapperboard, group: "Sản xuất" },
  { key: "pipeline", label: "Quy trình", icon: GitBranch, group: "Sản xuất" },
  { key: "media", label: "Thư viện Media", icon: FolderOpen, group: "Tài nguyên" },
  { key: "renders", label: "Bản render", icon: History, group: "Tài nguyên" },
  { key: "models", label: "AI Models", icon: Cpu, group: "Cấu hình" },
  { key: "voice", label: "Giọng đọc", icon: Volume2, group: "Cấu hình" },
  { key: "settings", label: "Thương hiệu & Cài đặt", icon: Settings, group: "Cấu hình" },
];
const pageNames: Record<NavKey, string> = { dashboard: "Tổng quan", ideas: "Kho ý tưởng", projects: "Video / Tập", pipeline: "Quy trình sản xuất", media: "Thư viện Media", renders: "Bản render", models: "AI Models", voice: "Giọng đọc", settings: "Cài đặt", workspace: "Không gian video" };

export default function App() {
  const [page, setPage] = useState<NavKey>("dashboard");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [renders, setRenders] = useState<MediaItem[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectDetail | null>(null);
  const [selectedProjectTab, setSelectedProjectTab] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState("");
  const [agentOnline, setAgentOnline] = useState(false);
  const [toast, setToast] = useState<{ message: string; error: boolean } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const refreshInFlight = useRef<Promise<void> | null>(null);

  const notify = useCallback((message: string, error = false) => {
    setToast({ message, error });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  const refresh = useCallback((): Promise<void> => {
    // Gộp các lần refresh đồng thời để response cũ không ghi đè state mới (H2).
    if (refreshInFlight.current) return refreshInFlight.current;
    refreshInFlight.current = (async () => {
    try {
      const [dashboardResult, ideasResult, projectResult, jobResult, agentResult] = await Promise.all([
        api<{ summary: DashboardData["summary"]; recentProjects: ProjectSummary[]; activity: DashboardData["activity"]; integrations: DashboardData["integrations"]; capabilities: DashboardData["capabilities"] }>("/api/dashboard"),
        api<{ ideas: Idea[] }>("/api/ideas"), api<{ projects: ProjectSummary[] }>("/api/projects"), api<{ jobs: JobRecord[] }>("/api/jobs"),
        api<{ online: boolean }>("/api/agent/status").catch(() => ({ online: false })),
      ]);
      setDashboard(dashboardResult); setIdeas(ideasResult.ideas); setProjects(projectResult.projects); setJobs(jobResult.jobs); setAgentOnline(agentResult.online); setOffline("");
    } catch (error) {
      setOffline((error as Error).message || "Không thể kết nối tới Studio server.");
    } finally { setLoading(false); refreshInFlight.current = null; }
    })();
    return refreshInFlight.current;
  }, []);

  const refreshLibraries = useCallback(async (target: "media" | "renders") => {
    try {
      if (target === "media") setMedia((await api<{ items: MediaItem[] }>("/api/media")).items);
      else setRenders((await api<{ renders: MediaItem[] }>("/api/renders")).renders);
    } catch (error) { notify((error as Error).message, true); }
  }, [notify]);

  useEffect(() => {
    void refresh();
    let refreshTimer: number | undefined;
    const source = new EventSource("/api/jobs/stream");
    // Chỉ emit khi job kết thúc nhưng vẫn throttle đề phòng nhiều job cùng lúc (H1).
    source.addEventListener("job", () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => { void refresh(); }, 800);
    });
    source.onerror = () => { /* native EventSource reconnects while the local API is available */ };
    const poll = window.setInterval(() => { void refresh(); }, 15000);
    return () => { source.close(); window.clearInterval(poll); if (refreshTimer) window.clearTimeout(refreshTimer); };
  }, [refresh]);

  useEffect(() => {
    if (page === "media") void refreshLibraries("media");
    if (page === "renders") void refreshLibraries("renders");
  }, [page, refreshLibraries]);

  const openProject = useCallback(async (project: ProjectSummary, initialTab?: string) => {
    try {
      const result = await api<{ project: ProjectDetail }>(`/api/projects/${project.track}/${project.slug}`);
      setSelectedProjectTab(initialTab); setSelectedProject(result.project); setPage("workspace");
    } catch (error) { notify((error as Error).message, true); }
  }, [notify]);
  const navigate = (target: string) => {
    const key: NavKey = navItems.some((item) => item.key === target) ? target as NavKey : "dashboard";
    setPage(key);
    if (key !== "workspace") { setSelectedProject(null); setSelectedProjectTab(undefined); }
  };
  const backToProjects = () => { setPage("projects"); setSelectedProject(null); setSelectedProjectTab(undefined); };
  const sidebarGroups = [...new Set(navItems.map((item) => item.group))];

  if (loading && !dashboard && !offline) return <div className="boot-screen"><div className="boot-mark">ĐỦ THỨ HAY <span>STUDIO</span></div><LoaderCircle className="spin" size={22} /><p>Đang kết nối workspace…</p></div>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand-block"><div className="brand-name">ĐỦ THỨ HAY</div><div className="brand-subline"><span className="brand-live-dot" /> STUDIO <span className="brand-divider">/</span> LOCAL</div></div>
      <div className="workspace-switcher"><span className="workspace-dot"><Clapperboard size={14} /></span><span><strong>Vietnam Shorts</strong><small>Production workspace</small></span><ChevronRight size={14} /></div>
      <nav className="side-nav" aria-label="Điều hướng chính">{sidebarGroups.map((group) => <div className="nav-group" key={group}><div className="nav-group-title">{group}</div>{navItems.filter((item) => item.group === group).map(({ key, label, icon: Icon }) => <button key={key} className={`nav-item ${page === key || (key === "projects" && page === "workspace") ? "active" : ""}`} onClick={() => navigate(key)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{key === "ideas" && ideas.length > 0 && <small>{ideas.length}</small>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="offline-note"><span className="status-light" /><span><strong>Local only</strong><small>127.0.0.1 · không public</small></span></div><div className="sidebar-version"><Boxes size={14} /> Studio 1.0 <span>•</span> VI</div></div>
    </aside>
    <main className="main-area">
      <div className="topbar"><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{selectedProject && page === "workspace" ? selectedProject.title : pageNames[page]}</strong></div><div className="topbar-right"><span className="local-indicator"><span /> {agentOnline ? "Mac Agent: Online" : "Mac Agent: Offline"}</span><button className="topbar-icon" onClick={() => void refresh()} title="Làm mới dữ liệu"><Activity size={16} /></button><button className="avatar" title="ĐỦ THỨ HAY"><UserRound size={15} /></button></div></div>
      {offline && <div className="offline-banner"><CircleHelp size={17} /><span><strong>Không kết nối được Studio API.</strong><small>{offline} · chạy `cd studio && npm run dev` từ thư mục dự án.</small></span><button onClick={() => void refresh()}>Thử lại</button></div>}
      <div className="page-content">
        {page === "dashboard" && <Dashboard data={dashboard} onNavigate={navigate} onOpenProject={(project) => void openProject(project)} />}
        {page === "ideas" && <IdeaLab ideas={ideas} onRefresh={refresh} onOpenProject={(project) => void openProject(project)} notify={notify} canAiResearch={Boolean(dashboard?.capabilities.aiResearchOllama)} />}
        {page === "projects" && <ProjectList projects={projects} onOpen={(project) => void openProject(project)} onNewIdea={() => setPage("ideas")} />}
        {page === "workspace" && <ProjectWorkspace project={selectedProject} initialTab={selectedProjectTab} allRenders={renders} onRefresh={refresh} onBack={backToProjects} notify={notify} />}
        {page === "pipeline" && <PipelineView data={dashboard} projects={projects} jobs={jobs} onOpenProject={(project, tab) => { void openProject(project, tab); }} onRefresh={refresh} notify={notify} />}
        {page === "media" && <FileLibrary mode="media" items={media} renders={[]} />}
        {page === "renders" && <FileLibrary mode="renders" items={[]} renders={renders} />}
        {(page === "models" || page === "voice" || page === "settings") && <SettingsView section={page} integrations={dashboard?.integrations ?? {}} notify={notify} />}
      </div>
      <footer className="main-footer"><span>ĐỦ THỨ HAY Studio</span><span>Thế giới rộng, chuyện gì cũng hay.</span><span>{new Date().getFullYear()} · Local-first</span></footer>
    </main>
    {toast && <div className={`toast ${toast.error ? "error" : ""}`} role={toast.error ? "alert" : "status"}><span className="toast-icon">{toast.error ? "!" : "✓"}</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Đóng thông báo">×</button></div>}
  </div>;
}
