import type { ReactNode } from "react";
import { ArrowUpRight, CircleHelp } from "lucide-react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description?: string; actions?: ReactNode }) {
  return <header className="page-header">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {actions && <div className="page-actions">{actions}</div>}
  </header>;
}

const statusLabels: Record<string, string> = {
  inbox: "Hộp thư", research: "Đang nghiên cứu", approved: "Đã duyệt", converted: "Đã tạo tập", paused: "Tạm hoãn", rejected: "Đã loại",
  ready: "Sẵn sàng", needs_review: "Cần xem lại", pending: "Chưa bắt đầu", blocked: "Chưa khả dụng", running: "Đang chạy", completed: "Hoàn tất", failed: "Thất bại", cancelled: "Đã hủy", interrupted: "Bị gián đoạn", PASS: "QA PASS", IN_PROGRESS: "Đang kiểm tra", NOT_STARTED: "Chưa QA",
};

export function Badge({ value, className = "", children }: { value: string; className?: string; children?: ReactNode }) {
  return <span className={`badge badge-${value.toLowerCase().replace(/[^a-z0-9]+/g, "-")} ${className}`}>{children ?? statusLabels[value] ?? value.replaceAll("_", " ")}</span>;
}

export function EmptyState({ icon: Icon = CircleHelp, title, detail, action }: { icon?: typeof CircleHelp; title: string; detail: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={20} /></span><h3>{title}</h3><p>{detail}</p>{action}</div>;
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="section-title"><h2>{title}</h2>{action}</div>;
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="text-link">{children}<ArrowUpRight size={13} /></a>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}
