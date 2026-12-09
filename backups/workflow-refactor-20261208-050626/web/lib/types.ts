export type JobStatus =
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "blocked";

export type WorkflowId =
  | "scan-news"
  | "daily-pack"
  | "verify-news"
  | "research-candidates"
  | "verify-candidate"
  | "hold-candidate"
  | "approve-candidate"
  | "reject-candidate"
  | "write-news"
  | "youtube-safe-check"
  | "make-storyboard"
  | "review-video"
  | "render-video";

export type ChannelId = "tiktok" | "youtube";

export interface Job {
  id: string;
  workflow: WorkflowId;
  channel: ChannelId;
  args: string;
  status: JobStatus;
  requested_by: string;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  finished_at: string | null;
  output_path: string | null;
  error: string | null;
  candidate_ids: string[];
}

export interface JobLog {
  id: number;
  job_id: string;
  timestamp: string;
  level: "info" | "warn" | "error";
  message: string;
}

export interface AuditEntry {
  id: number;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface SystemSnapshot {
  checked_at: string;
  runner: "online" | "offline";
  opencode: { status: "online" | "offline" | "unknown"; port: number | null; auth_required: boolean };
  mcp: Array<{
    name: string;
    group: string;
    transport: "local" | "remote";
    configured: boolean;
    enabled: boolean;
    status: "connected" | "error" | "disabled" | "unknown";
    user_snapshot_status: "connected" | "error" | "disabled";
    last_checked: string | null;
    last_error: string | null;
    health_endpoint: boolean;
  }>;
  resources: {
    memory_pressure: string | null;
    heavy_processes: number;
    note: string;
  };
  flags: { youtube_enabled: boolean; render_concurrency: number };
}
