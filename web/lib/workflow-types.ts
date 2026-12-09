export type ScanMode = "tiktok" | "youtube" | "rss" | "";

export type StepStatus =
  | "not_started"
  | "ready"
  | "queued"
  | "running"
  | "waiting_approval"
  | "blocked"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "skipped"
  | "stale";

export type WorkflowStepId =
  | "scan-news"
  | "daily-pack"
  | "research-candidates"
  | "verify-news"
  | "candidate-gate"
  | "write-news"
  | "youtube-safe-check"
  | "make-storyboard"
  | "review-video"
  | "render-video";

export interface WorkflowSession {
  id: string;
  work_date: string; // YYYY-MM-DD in Asia/Ho_Chi_Minh
  channel: "tiktok" | "youtube"; // destination channel — independent of scan mode
  scan_mode: ScanMode; // argument of /scan-news
  candidate_id: string | null;
  story_slug: string | null;
  created_at: string;
  updated_at: string;
  note: string;
}

export interface SessionArtifact {
  id: number;
  session_id: string;
  kind: "scan" | "daily_pack" | "research" | "script" | "safety" | "storyboard" | "render" | "report" | "other";
  path: string;
  job_id: string | null;
  origin: "web_job" | "found_existing" | "attached_by_user";
  created_at: string;
  updated_at: string;
  size: number | null;
  note: string;
}

export interface CommandSpec {
  id: string; // CLI command without slash
  label: string; // /scan-news
  description: string;
  group: "production" | "maintenance";
  argHint: string;
  argPattern: RegExp;
  examples: string[];
  needsApproval: "candidate" | "script" | "storyboard" | "render" | null;
  heavy: boolean;
  exists: boolean;
}

export interface CommandRegistry {
  generated_at: string;
  source: "verified-command-files";
  commands: CommandSpec[];
}

export interface StepView {
  id: WorkflowStepId;
  command: string; // e.g. /scan-news
  status: StepStatus;
  reason: string;
  jobId: string | null;
  argsPreview: string;
  outputPaths: string[];
  approvalKind: "candidate" | "script" | "storyboard" | "render" | null;
  nextStep: WorkflowStepId | null;
}
