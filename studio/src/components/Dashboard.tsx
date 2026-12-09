import { Activity, ArrowRight, AudioLines, CheckCircle2, CircleAlert, Clock3, FileVideo2, Lightbulb, Plus, Radio, Sparkles, Workflow } from "lucide-react";
import type { DashboardData, ProjectSummary } from "../types";
import { formatDate } from "../api";
import { Badge, Card, EmptyState, PageHeader, SectionTitle } from "./ui";

export function Dashboard({ data, onNavigate, onOpenProject }: { data: DashboardData | null; onNavigate: (page: string) => void; onOpenProject: (project: ProjectSummary) => void }) {
  if (!data) return <div className="loading-block">Đang tải dữ liệu workspace…</div>;
  const { summary, integrations } = data;
  const stats = [
    { label: "Ý tưởng", value: summary.ideas, note: `${summary.ideasApproved} đã duyệt`, icon: Lightbulb, tone: "teal" },
    { label: "Đang chuẩn bị", value: summary.projectsProducing, note: `${summary.review} cần xem lại`, icon: Workflow, tone: "blue" },
    { label: "QA đạt", value: summary.qaPass, note: "Dựa trên QA đã lưu", icon: CheckCircle2, tone: "green" },
    { label: "Bản render", value: summary.renders, note: `${summary.jobsRunning} tác vụ đang chạy`, icon: FileVideo2, tone: "yellow" },
  ];
  return <>
    <PageHeader eyebrow="BẢNG ĐIỀU KHIỂN · LOCAL STUDIO" title="Chào mừng đến với xưởng" description="Theo dõi ý tưởng và tiến độ làm video ĐỦ THỨ HAY tại workspace này."
      actions={<><button className="button button-quiet" onClick={() => onNavigate("ideas")}><Plus size={16} /> Thêm ý tưởng</button><button className="button button-primary" onClick={() => onNavigate("projects")}><FileVideo2 size={16} /> Mở video</button></>} />
    <div className="stat-grid">{stats.map(({ label, value, note, icon: Icon, tone }) => <Card key={label} className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></Card>)}</div>
    <div className="dashboard-grid">
      <Card className="project-card"><div className="card-head"><SectionTitle title="Video gần đây" action={<button className="button button-small button-quiet" onClick={() => onNavigate("projects")}>Tất cả video <ArrowRight size={14} /></button>} /></div>
        {data.recentProjects.length ? <div className="project-list">{data.recentProjects.map((project) => <button className="project-row" key={`${project.track}:${project.slug}`} onClick={() => onOpenProject(project)}>
          <span className="project-thumb"><FileVideo2 size={18} /></span><span className="project-row-main"><strong>{project.title}</strong><small>{project.slug} · {project.targetRuntimeSec}s</small></span><span className="project-stage"><Badge value={project.stages.qa === "ready" ? "PASS" : project.status === "draft" ? "pending" : "needs_review"} /></span><span className="project-date">{formatDate(project.updatedAt)}</span><ArrowRight size={15} className="row-arrow" />
        </button>)}</div> : <EmptyState icon={FileVideo2} title="Chưa có video trong workspace" detail="Tạo và duyệt một ý tưởng để mở brief Shorts đầu tiên." action={<button className="button button-small button-primary" onClick={() => onNavigate("ideas")}>Tạo ý tưởng</button>} />}
      </Card>
      <Card className="integration-card"><div className="card-head"><SectionTitle title="Tích hợp cục bộ" action={<button className="icon-button" title="Trạng thái được kiểm tra trên máy này"><CircleAlert size={15} /></button>} /></div>
        <div className="integration-list">{Object.entries(integrations).filter(([key]) => key !== "modelCostStatus").map(([key, item]) => {
          const names: Record<string, string> = { node: "Node.js", python: "Python", ffmpeg: "FFmpeg", ffprobe: "FFprobe", remotion: "Remotion", opencode: "OpenCode", tts: "VieNeu-TTS", wikimedia: "Wikimedia MCP" };
          const Icon = key === "tts" ? AudioLines : key === "opencode" ? Sparkles : key === "wikimedia" ? Radio : Activity;
          return <div key={key} className="integration-row"><span className={`integration-dot ${item.status}`} /><span className="integration-icon"><Icon size={15} /></span><span className="integration-copy"><strong>{names[key] ?? key}</strong><small>{item.detail}</small></span><Badge value={item.status === "ready" ? "ready" : item.status === "missing" ? "blocked" : "needs_review"} /></div>;
        })}</div>
        {summary.jobsFailed > 0 && <div className="inline-alert warning"><CircleAlert size={15} /> Có {summary.jobsFailed} tác vụ lỗi gần đây. <button onClick={() => onNavigate("pipeline")}>Xem nhật ký</button></div>}
      </Card>
      <Card className="activity-card"><div className="card-head"><SectionTitle title="Hoạt động gần đây" /></div>
        {data.activity.length ? <div className="activity-list">{data.activity.map((item) => <div key={item.id} className="activity-row"><span className={`activity-mark ${item.type}`}><Clock3 size={13} /></span><span><strong>{item.title}</strong><small>{item.detail}</small></span><time>{formatDate(item.at)}</time></div>)}</div> : <div className="activity-empty"><Activity size={16} /> Chưa có hoạt động lưu trong Studio.</div>}
      </Card>
      <Card className="next-card"><div className="next-kicker"><Sparkles size={15} /> BẮT ĐẦU MỘT VIDEO</div><h3>Từ câu hỏi lạ đến một hình ảnh dễ hiểu.</h3><p>Lưu nguồn trước, duyệt kịch bản sau đó mới tạo giọng đọc. Studio sẽ không tự gọi model trả phí hoặc render nền.</p><button className="button button-primary" onClick={() => onNavigate("ideas")}>Mở Kho ý tưởng <ArrowRight size={15} /></button><div className="next-decoration"><Lightbulb size={94} strokeWidth={1} /></div></Card>
    </div>
  </>;
}
