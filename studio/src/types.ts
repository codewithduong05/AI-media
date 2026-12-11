export type IdeaStatus = "inbox" | "research" | "approved" | "converted" | "paused" | "rejected";
export type Track = "shorts" | "ai-shorts" | "vox-shorts";
export type ScoreKey = "curiosity" | "distinctiveness" | "evidence" | "visualPotential" | "remotionFit" | "channelFit";

export interface IdeaSource { claim: string; url: string; accessedAt: string; verificationStatus?: "unverified" | "verified" | "disputed"; verifiedAt?: string; }
export interface IdeaScores extends Record<ScoreKey, number> {}
export interface Idea {
  id: string;
  title: string;
  hook: string;
  summary: string;
  centralQuestion: string;
  category: string;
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
  score?: number;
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
export interface Storyboard { schemaVersion: 1; targetRuntimeSec: number; scenes: Scene[]; updatedAt: string; }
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
export interface ProjectRender { name: string; path: string; type: string; bytes: number; updatedAt: string; }
export interface ProjectDetail extends ProjectSummary {
  project: Record<string, any>;
  research: { summary?: string; centralQuestion?: string; confidence?: "unverified" | "unreviewed" | "reviewed" | "verified"; sources?: IdeaSource[]; verificationNotes?: string; };
  script: string;
  beats: Record<string, any>;
  storyboard: Storyboard;
  qa: { status: string; checklist: Array<{ label: string; checked: boolean }>; notes: string };
  seo: { titleOptions: string[]; description: string; hashtags: string[]; tags: string[]; thumbnailText: string; thumbnailPrompt: string };
  jobs: JobRecord[];
  renders: ProjectRender[];
}
export interface JobRecord {
  id: string;
  type: string;
  track: Track;
  projectSlug: string;
  title: string;
  status: "running" | "completed" | "failed" | "cancelled" | "interrupted";
  startedAt: string;
  endedAt?: string;
  exitCode?: number | null;
  logs: string[];
  error?: string;
}
export interface Integration { status: "ready" | "setup" | "missing"; detail: string; }
export interface DashboardData {
  summary: { ideas: number; ideasApproved: number; ideasResearching: number; projectsProducing: number; qaPass: number; review: number; renders: number; jobsRunning: number; jobsFailed: number };
  recentProjects: ProjectSummary[];
  activity: Array<{ id: string; title: string; detail: string; at: string; type: string }>;
  integrations: Record<string, Integration>;
  capabilities: { ideaCrud: boolean; storyboard: boolean; localVoice: boolean; aiResearch: boolean; aiResearchOllama?: boolean; fullPipeline: boolean; render: boolean };
  pipelineHealth?: {
    controllerStatus: "online" | "offline";
    zeroCostMode: boolean;
    fullPipelineStatus: "ready" | "partially_ready" | "blocked";
    blockers: string[];
    stageCapabilities: Record<string, { ready: boolean; detail: string }>;
  };
}

export type WorkflowStage =
  | "IDEA_DISCOVERY" | "RESEARCH" | "SCRIPT_GENERATION" | "SCRIPT_REVIEW" | "SCRIPT_APPROVAL"
  | "VISUAL_DIRECTION" | "SCENE_GENERATION" | "STORYBOARD_APPROVAL" | "ASSET_PREPARATION"
  | "VOICE_GENERATION" | "AUDIO_ALIGNMENT" | "REMOTION_IMPLEMENTATION" | "PREVIEW_RENDER"
  | "VISUAL_QA" | "FINAL_RENDER" | "TECHNICAL_QA" | "FINAL_APPROVAL" | "SEO_GENERATION"
  | "PACKAGE" | "COMPLETED";
export type WorkflowStatus = "queued" | "running" | "waiting_approval" | "paused" | "retrying" | "failed" | "cancelled" | "completed";
export interface StageHistoryEntry { stage: WorkflowStage; status: WorkflowStatus; startedAt: string; finishedAt?: string; error?: string; }
export interface WorkflowState {
  track: string;
  slug: string;
  currentStage: WorkflowStage;
  status: WorkflowStatus;
  approvals: { script: boolean; storyboard: boolean; final: boolean };
  history: StageHistoryEntry[];
  updatedAt: string;
}
