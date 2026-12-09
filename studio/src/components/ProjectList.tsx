import { useMemo, useState } from "react";
import { ArrowRight, Film, Plus, Search } from "lucide-react";
import type { ProjectSummary } from "../types";
import { Badge, Card, EmptyState, PageHeader } from "./ui";
import { formatDate } from "../api";

const trackLabels: Record<string, string> = { shorts: "Remotion 2D", "ai-shorts": "AI Video", "vox-shorts": "Vox Collage" };

export function ProjectList({ projects, onOpen, onNewIdea }: { projects: ProjectSummary[]; onOpen: (project: ProjectSummary) => void; onNewIdea: () => void }) {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("all");
  const rows = useMemo(() => projects.filter((item) => (track === "all" || item.track === track) && (!query || `${item.title} ${item.slug} ${item.topic}`.toLowerCase().includes(query.toLowerCase()))), [projects, query, track]);
  const trackCounts = useMemo(() => projects.reduce<Record<string, number>>((counts, project) => ({ ...counts, [project.track]: (counts[project.track] ?? 0) + 1 }), {}), [projects]);
  return <>
    <PageHeader eyebrow="WORKSPACE · SHORTS" title="Video / Tập" description="Mỗi tập giữ script, beats, storyboard, nguồn, QA và metadata theo đúng track." actions={<button className="button button-primary" onClick={onNewIdea}><Plus size={15} /> Tạo từ ý tưởng</button>} />
    <div className="project-filters"><div className="search-wrap"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên hoặc slug" /></div><select className="input select-auto" value={track} onChange={(e) => setTrack(e.target.value)}><option value="all">Tất cả track</option><option value="shorts">Remotion 2D</option><option value="ai-shorts">AI Video</option><option value="vox-shorts">Vox Collage</option></select></div>
    <div className="track-summary">{Object.entries(trackLabels).map(([key, label]) => <div className="track-chip" key={key}><span className={`track-mark ${key}`} />{label}<strong>{trackCounts[key] ?? 0}</strong></div>)}</div>
    {rows.length ? <div className="workspace-project-grid">{rows.map((project) => <button className="workspace-project-card" key={`${project.track}:${project.slug}`} onClick={() => onOpen(project)}><div className="workspace-card-top"><span className={`track-pill ${project.track}`}>{trackLabels[project.track]}</span><span className="runtime-pill">{project.targetRuntimeSec}s</span></div><h3>{project.title}</h3><p>{project.topic}</p><div className="stage-pips">{Object.entries(project.stages).map(([name, state]) => <span title={`${name}: ${state}`} key={name} className={`stage-pip ${state}`} />)}</div><div className="workspace-card-bottom"><span>{project.slug} · {formatDate(project.updatedAt)}</span><Badge value={project.stages.qa === "ready" ? "PASS" : project.status === "draft" ? "pending" : "needs_review"} /><ArrowRight size={15} /></div></button>)}</div> : <Card><EmptyState icon={Film} title={projects.length ? "Không tìm thấy video" : "Chưa có tập trong workspace"} detail={projects.length ? "Thử thay đổi từ khóa hoặc track." : "Tạo ý tưởng, lưu nguồn và duyệt trước khi mở brief video."} action={<button className="button button-primary" onClick={onNewIdea}><Plus size={14} /> Tạo ý tưởng</button>} /></Card>}
  </>;
}
