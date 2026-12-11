import fs from "node:fs";
import path from "node:path";
import type { ChannelId, WorkflowId } from "./types";

export const REPO_ROOT = process.env.REPO_ROOT ?? path.resolve(process.cwd(), "..");

export const WORKFLOWS: Record<
  WorkflowId,
  {
    description: string;
    needsApproval: "candidate" | "script" | "storyboard" | "render" | null;
    heavy: boolean;
    argPattern: RegExp;
  }
> = {
  "scan-news": {
    description: "Quét ứng viên tin (tiktok | youtube | rss)",
    needsApproval: null,
    heavy: false,
    argPattern: /^(tiktok|youtube|rss)?$/,
  },
  "daily-pack": {
    description: "Chọn hai đề tài cho hôm nay",
    needsApproval: null,
    heavy: false,
    argPattern: /^[^\n]{0,200}$/,
  },
  "verify-news": {
    description: "Lập hồ sơ kiểm chứng",
    needsApproval: null,
    heavy: true,
    argPattern: /^[^\n]{1,200}$/,
  },
  "research-candidates": {
    description: "Gom sự kiện, mở bài gốc, phân loại ứng viên",
    needsApproval: null,
    heavy: true,
    argPattern: /^[^\n]{0,300}$/,
  },
  "verify-candidate": {
    description: "Xác minh một ứng viên theo ID",
    needsApproval: "candidate",
    heavy: true,
    argPattern: /^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/,
  },
  "hold-candidate": {
    description: "Tạm dừng một ứng viên",
    needsApproval: "candidate",
    heavy: false,
    argPattern: /^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/,
  },
  "approve-candidate": {
    description: "Duyệt ứng viên — bắt buộc xác nhận của con người",
    needsApproval: "candidate",
    heavy: false,
    argPattern: /^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/,
  },
  "reject-candidate": {
    description: "Từ chối ứng viên, giữ hồ sơ",
    needsApproval: "candidate",
    heavy: false,
    argPattern: /^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/,
  },
  "write-news": {
    description: "Viết kịch bản",
    needsApproval: "script",
    heavy: true,
    argPattern: /^[^\n]{1,200}$/,
  },
  "youtube-safe-check": {
    description: "Safety & copyright guard",
    needsApproval: null,
    heavy: true,
    argPattern: /^[^\n]{0,200}$/,
  },
  "make-storyboard": {
    description: "Tạo storyboard JSON",
    needsApproval: "storyboard",
    heavy: true,
    argPattern: /^[^\n]{1,200}$/,
  },
  "review-video": {
    description: "Review bản dựng",
    needsApproval: null,
    heavy: true,
    argPattern: /^[^\n]{0,200}$/,
  },
  "render-video": {
    description: "Render preview hoặc production",
    needsApproval: "render",
    heavy: true,
    argPattern: /^[A-Za-z0-9_-]{1,120}(\s+(preview|production))?$/,
  },
};

export function youtubeEnabled(): boolean {
  return process.env.YOUTUBE_ENABLED === "true";
}

// Giai đoạn hiện tại: YouTube được triển khai trước, TikTok vẫn active song song.
export function defaultChannel(): ChannelId {
  return "youtube";
}

export const CHANNELS: Record<ChannelId, { label: string; enabled: boolean; aspect: string }> = {
  tiktok: { label: "TikTok", enabled: true, aspect: "9:16" },
  youtube: { label: "YouTube", enabled: youtubeEnabled(), aspect: "9:16 / 16:9 experimental" },
};

export function validateWorkflow(input: unknown): { workflow: WorkflowId; args: string } {
  const value = input as { workflow?: string; args?: string };
  if (!value?.workflow || !(value.workflow in WORKFLOWS)) {
    throw new Error("Workflow không hợp lệ hoặc không nằm trong allowlist");
  }
  const workflow = value.workflow as WorkflowId;
  const args = (value.args ?? "").trim();
  if (!WORKFLOWS[workflow].argPattern.test(args)) {
    throw new Error("Tham số workflow không hợp lệ");
  }
  if (args.includes("\n") || args.includes(";") || args.includes("|") || args.includes("&")) {
    throw new Error("Tham số chứa ký tự điều khiển bị chặn");
  }
  return { workflow, args };
}

export function validateChannel(input: unknown): ChannelId {
  const channel = (input as { channel?: string })?.channel ?? defaultChannel();
  if (channel !== "tiktok" && channel !== "youtube") throw new Error("Kênh không hợp lệ");
  if (channel === "youtube" && !youtubeEnabled()) {
    throw new Error("YouTube đang tắt (YOUTUBE_ENABLED=false)");
  }
  return channel;
}

const ALLOWED_OUTPUT_PREFIXES = [
  "output",
  "data",
  "reports",
  "tmp",
  "backups",
  "remotion/public/audio",
  "web/data/web",
];

/**
 * Resolve symlink cho phần đã tồn tại gần nhất của `target`, rồi nối phần
 * hậu tố chưa tồn tại (file có thể chưa được tạo) lên trên kết quả thật.
 * Trả về target gốc nếu không phân giải được (base chưa tồn tại).
 */
function realpathNearest(target: string): string {
  let current = target;
  const suffix: string[] = [];
  for (;;) {
    try {
      const real = fs.realpathSync.native(current);
      return suffix.length ? path.join(real, ...suffix.reverse()) : real;
    } catch {
      const parent = path.dirname(current);
      if (parent === current) return target;
      suffix.push(path.basename(current));
      current = parent;
    }
  }
}

export function safeRelativePath(input: string, base = REPO_ROOT): string {
  const resolvedBase = path.resolve(base);
  const candidate = path.resolve(resolvedBase, input);
  if (candidate !== resolvedBase && !candidate.startsWith(resolvedBase + path.sep)) {
    throw new Error("Path nằm ngoài repository");
  }
  // Chống symlink escape (B-38/T-18): so sánh chuỗi thuần bỏ qua symlink
  // trong data/, output/... trỏ ra ngoài repo. Kiểm tra lại trên đường dẫn
  // thật (realpath của base — kể cả /tmp -> /private/tmp — và của candidate).
  const realBase = realpathNearest(resolvedBase);
  const realCandidate = realpathNearest(candidate);
  if (realCandidate !== realBase && !realCandidate.startsWith(realBase + path.sep)) {
    throw new Error("Path nằm ngoài repository");
  }
  const rel = path.relative(realBase, realCandidate);
  if (rel.split(path.sep).some((segment) => segment === "..")) {
    throw new Error("Path traversal bị chặn");
  }
  if (!ALLOWED_OUTPUT_PREFIXES.some((prefix) => rel === prefix || rel.startsWith(prefix + path.sep))) {
    throw new Error("Chỉ truy cập output/, data/, reports/");
  }
  return realCandidate;
}

const SECRET_PATTERNS = [
  /fc-[a-f0-9]{32}/gi,
  /sk-[A-Za-z0-9_-]{16,}/g,
  /Bearer\s+[A-Za-z0-9._-]{12,}/gi,
  /(api[_-]?key|password|token|cookie)\s*[:=]\s*\S+/gi,
];

export function redact(text: string): string {
  let out = text;
  for (const pattern of SECRET_PATTERNS) out = out.replace(pattern, "[REDACTED]");
  return out;
}
