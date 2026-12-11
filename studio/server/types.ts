export const IDEA_CATEGORIES = ["Khoa học", "Tự nhiên", "Động vật", "Lịch sử", "Công nghệ", "Tâm lý", "Địa lý", "Khác"] as const;
export const IDEA_STATUSES = ["inbox", "research", "approved", "converted", "paused", "rejected"] as const;
export const IDEA_STATUS_LABELS: Record<(typeof IDEA_STATUSES)[number], string> = {
  inbox: "Hộp thư",
  research: "Đang nghiên cứu",
  approved: "Đã duyệt",
  converted: "Đã tạo tập",
  paused: "Tạm hoãn",
  rejected: "Đã loại",
};

export type IdeaCategory = (typeof IDEA_CATEGORIES)[number];
export type IdeaStatus = (typeof IDEA_STATUSES)[number];
export type Track = "shorts" | "ai-shorts" | "vox-shorts";
export type ScoreKey = "curiosity" | "distinctiveness" | "evidence" | "visualPotential" | "remotionFit" | "channelFit";

export interface IdeaSource {
  claim: string;
  url: string;
  accessedAt: string;
  verificationStatus?: "unverified" | "verified" | "disputed";
  verifiedAt?: string;
}

export interface IdeaScores {
  curiosity: number;
  distinctiveness: number;
  evidence: number;
  visualPotential: number;
  remotionFit: number;
  channelFit: number;
}

export interface Idea {
  id: string;
  title: string;
  hook: string;
  summary: string;
  centralQuestion: string;
  category: IdeaCategory;
  status: IdeaStatus;
  targetRuntimeSec: number;
  scores: IdeaScores;
  remotionEasy: boolean;
  diagramPossible: boolean;
  timely: boolean;
  evergreen: boolean;
  sources: IdeaSource[];
  verificationNotes: string;
  notes: string;
  projectSlug: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Scene {
  id: string;
  title: string;
  startSec: number;
  durationSec: number;
  narration: string;
  onScreen: string;
  objective: string;
  visualDescription: string;
  visualType: "diagram" | "character" | "map" | "chart" | "typography" | "photo" | "generated-still" | "generated-clip";
  motion: string;
  assetPath: string;
  status: "draft" | "needs_review" | "ready" | "approved";
}

export interface Storyboard {
  schemaVersion: 1;
  targetRuntimeSec: number;
  scenes: Scene[];
  updatedAt: string;
}

export type JobStatus = "running" | "completed" | "failed" | "cancelled" | "interrupted";

export interface JobRecord {
  id: string;
  type: string;
  track: Track;
  projectSlug: string;
  title: string;
  status: JobStatus;
  startedAt: string;
  endedAt?: string;
  exitCode?: number | null;
  logs: string[];
  error?: string;
}

export interface ProjectSummary {
  track: Track;
  slug: string;
  title: string;
  topic: string;
  status: string;
  targetRuntimeSec: number;
  updatedAt: string;
  ideaId?: string;
  compositionId?: string;
  stages: Record<string, "ready" | "needs_review" | "pending" | "blocked">;
}
export interface ProjectRender {
  name: string;
  path: string;
  type: string;
  bytes: number;
  updatedAt: string;
}

export interface ProjectDetail extends ProjectSummary {
  project: Record<string, unknown>;
  research: Record<string, unknown>;
  script: string;
  beats: Record<string, unknown>;
  storyboard: Storyboard;
  qa: Record<string, unknown>;
  seo: Record<string, unknown>;
  jobs: JobRecord[];
  renders: ProjectRender[];
}
