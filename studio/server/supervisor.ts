import { promises as fs } from "node:fs";
import path from "node:path";

export type FailureKind = "TRANSIENT" | "PERMANENT";

export interface RetryDecision {
  kind: FailureKind;
  retryable: boolean;
  reason: string;
  nextDelayMs: number;
}

export const MAX_STAGE_RETRIES = 3;

const PERMANENT_PATTERN =
  /quota|insufficient (?:balance|credits)|billing|payment required|unauthorized|invalid api key|invalid model|unsupported capability|context overflow|401|402|403/i;

const TRANSIENT_PATTERN =
  /ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket hang up|connection reset|fetch failed|temporarily unavailable|generation failed, try later|internal server error|server busy|overloaded|429|HTTP (?:500|502|503|504)\b|operation was aborted|this operation was aborted|ollama aborted after/i;

/** Hủy do người dùng không được retry. */
export function isCancellation(message: string): boolean {
  return /CANCELLED_BY_USER/i.test(message);
}

export function classifyFailure(message: string, attempt = 1): RetryDecision {
  if (PERMANENT_PATTERN.test(message)) {
    return {
      kind: "PERMANENT",
      retryable: false,
      reason: "Lỗi xác thực, quota, billing hoặc capability — ngắt mạch ngay, không retry.",
      nextDelayMs: 0,
    };
  }
  const transient = TRANSIENT_PATTERN.test(message);
  if (!transient) {
    return {
      kind: "PERMANENT",
      retryable: false,
      reason: "Lỗi không thuộc nhóm transient — chuyển sang needs_attention.",
      nextDelayMs: 0,
    };
  }
  if (attempt >= MAX_STAGE_RETRIES) {
    return {
      kind: "TRANSIENT",
      retryable: false,
      reason: `Đã đạt giới hạn ${MAX_STAGE_RETRIES} lần retry — tạm dừng và chuyển sang fallback local / needs_attention.`,
      nextDelayMs: 0,
    };
  }
  const baseMs = Math.min(15_000, 1_500 * Math.pow(2, attempt - 1));
  const jitter = Math.floor(Math.random() * 500);
  return {
    kind: "TRANSIENT",
    retryable: true,
    reason: "Lỗi tạm thời có thể thử lại với exponential backoff.",
    nextDelayMs: baseMs + jitter,
  };
}

export interface ReconciliationResult {
  status: "completed" | "partial" | "failed";
  reason: string;
  verifiedArtifacts: string[];
}

export async function reconcileTimedOutStage(episodeDir: string, stage: string): Promise<ReconciliationResult> {
  if (stage === "research" || stage === "RESEARCH") {
    const researchPath = path.join(episodeDir, "research.md");
    const workflowPath = path.join(episodeDir, "workflow.json");
    const episodePath = path.join(episodeDir, "episode.json");

    const research = await fs.readFile(researchPath, "utf8").catch(() => "");
    const workflowRaw = await fs.readFile(workflowPath, "utf8").catch(() => "");
    const episodeRaw = await fs.readFile(episodePath, "utf8").catch(() => "");

    const hasSubstantialResearch = research.trim().length >= 200;
    const workflowCompleted = /"research"\s*:\s*\{[^}]*"status"\s*:\s*"completed"/i.test(workflowRaw) || /"research"\s*:\s*"completed"/i.test(workflowRaw);
    const episodeCompleted = /"research"\s*:\s*"completed"/i.test(episodeRaw);

    if (hasSubstantialResearch && (workflowCompleted || episodeCompleted)) {
      return {
        status: "completed",
        reason: "Wrapper timeout nhưng research.md hợp lệ và checkpoint đã ghi nhận completed.",
        verifiedArtifacts: ["research.md"],
      };
    }
    if (hasSubstantialResearch) {
      return {
        status: "partial",
        reason: "research.md đã có nội dung nhưng checkpoint chưa xác nhận completed.",
        verifiedArtifacts: ["research.md"],
      };
    }
    return {
      status: "failed",
      reason: "Timeout và không có research.md đạt chuẩn.",
      verifiedArtifacts: [],
    };
  }

  // Các stage khác: kiểm tra artifact tương ứng đã có nội dung thực chưa.
  const artifactMap: Record<string, { file: string; min: number }> = {
    SCRIPT_GENERATION: { file: "script.md", min: 120 },
    SCRIPT_REVIEW: { file: "script_review.md", min: 100 },
    SEO_GENERATION: { file: "seo.json", min: 20 },
    VISUAL_DIRECTION: { file: "storyboard.json", min: 20 },
    SCENE_GENERATION: { file: "storyboard.json", min: 20 },
    REMOTION_IMPLEMENTATION: { file: "project.json", min: 20 },
  };
  const spec = artifactMap[stage];
  if (spec) {
    const content = await fs.readFile(path.join(episodeDir, spec.file), "utf8").catch(() => "");
    if (content.trim().length >= spec.min) {
      return {
        status: "completed",
        reason: `Wrapper timeout nhưng ${spec.file} đã có nội dung hợp lệ.`,
        verifiedArtifacts: [spec.file],
      };
    }
  }
  return {
    status: "failed",
    reason: `Stage ${stage} hết thời gian chờ và chưa có artifact hoàn chỉnh.`,
    verifiedArtifacts: [],
  };
}
