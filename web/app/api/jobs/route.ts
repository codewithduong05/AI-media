import { NextResponse } from "next/server";
import { z } from "zod";
import {
  requireUser,
  verifyCsrf,
  rateLimit,
  auditAction,
} from "@/lib/auth";
import { validateWorkflow, validateChannel, WORKFLOWS, defaultChannel } from "@/lib/allowlist";
import { startJob, listJobs } from "@/lib/runner";
import { db, hasApproval, now } from "@/lib/db";
import { renderApprovalTarget } from "@/lib/approvals";
import type { Job } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Candidate status transitions are themselves the human action taken in the
// Research Desk; they are gated by auth, explicit confirmation and audit log.
// Requiring a separate "candidate" approval row (which no UI ever wrote) made
// verify/hold/approve/reject always fail with 403 (B-31).
const CANDIDATE_STATUS_WORKFLOWS = new Set([
  "verify-candidate",
  "hold-candidate",
  "approve-candidate",
  "reject-candidate",
]);

function todayVn(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

export async function GET(request: Request) {
  try {
    await requireUser();
    const session = new URL(request.url).searchParams.get("sessionId");
    if (session) {
      const jobs = db.prepare("SELECT * FROM jobs WHERE session_id=? ORDER BY created_at DESC LIMIT 100").all(session) as unknown as Job[];
      return NextResponse.json({ jobs });
    }
    return NextResponse.json({ jobs: listJobs() });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

const StartSchema = z.object({
  workflow: z.string(),
  args: z.string().max(300).optional(),
  channel: z.string().optional(),
  scanMode: z.enum(["tiktok", "youtube", "rss", ""]).optional(),
  workDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  sessionId: z.string().max(80).optional(),
  candidateIds: z.array(z.string().max(60)).max(20).optional(),
  workflowSessionId: z.string().max(80).optional(),
  csrf: z.string().min(8),
});

export async function POST(request: Request) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    if (!rateLimit(`job:${actor}`, 20, 60_000)) {
      return NextResponse.json({ error: "Rate limit" }, { status: 429 });
    }
    const body = await request.json().catch(() => null);
    const parsed = StartSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
    if (!(await verifyCsrf(parsed.data.csrf))) {
      return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    }
    // `human-confirmed` is a confirmation flag, not part of the workflow args;
    // strip it before arg validation so "C-03 human-confirmed" is accepted (B-31).
    const isApproveWorkflow = parsed.data.workflow === "approve-candidate";
    const rawArgs = (parsed.data.args ?? "").trim();
    const humanConfirmed = isApproveWorkflow && /\bhuman-confirmed\b/i.test(rawArgs);
    const sanitizedArgs = isApproveWorkflow
      ? rawArgs.replace(/\bhuman-confirmed\b/gi, "").replace(/\s+/g, " ").trim()
      : rawArgs;
    const { workflow, args } = validateWorkflow({ ...parsed.data, args: sanitizedArgs });
    const workflowSessionId = parsed.data.workflowSessionId;
    const channel = validateChannel({ channel: parsed.data.channel ?? defaultChannel() });
    const spec = WORKFLOWS[workflow];
    const scanMode = workflow === "scan-news" ? (parsed.data.scanMode ?? args) : "";
    if (workflow === "scan-news" && args !== scanMode) {
      return NextResponse.json({ error: "scan mode phải khớp chính xác với args của /scan-news." }, { status: 400 });
    }
    let sessionId = parsed.data.sessionId;
    if (sessionId) {
      const session = db.prepare("SELECT id FROM workflow_sessions WHERE id=?").get(sessionId);
      if (!session) return NextResponse.json({ error: "Workflow session không tồn tại." }, { status: 404 });
    } else {
      sessionId = `ws_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      const ts = now();
      db.prepare(`INSERT INTO workflow_sessions (id, work_date, channel, scan_mode, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)`)
        .run(sessionId, parsed.data.workDate ?? todayVn(), channel, scanMode, ts, ts);
    }
    db.prepare("UPDATE workflow_sessions SET channel=?, scan_mode=CASE WHEN ?<>'' THEN ? ELSE scan_mode END, updated_at=? WHERE id=?")
      .run(channel, scanMode, scanMode, now(), sessionId);

    if (spec.needsApproval && !CANDIDATE_STATUS_WORKFLOWS.has(workflow) && !(workflow === "render-video" && args.includes("preview"))) {
      // One canonical target per workflow: render approvals bind to the script
      // slug, everything else to the candidate/script id (B-30).
      const target = workflow === "render-video" ? renderApprovalTarget(args) : (parsed.data.candidateIds?.[0] ?? args);
      if (!target || !hasApproval(spec.needsApproval, target)) {
        auditAction(actor, "workflow_blocked", workflow, `missing approval: ${spec.needsApproval}`);
        return NextResponse.json(
          { error: `Cần duyệt ${spec.needsApproval} trước khi chạy workflow này.` },
          { status: 403 },
        );
      }
    }
    if (workflow === "approve-candidate" && !humanConfirmed) {
      return NextResponse.json(
        { error: "Approve cần xác nhận rõ ràng của con người (thêm `human-confirmed` vào args)." },
        { status: 403 },
      );
    }
    if (workflow === "approve-candidate" && parsed.data.candidateIds?.length === 1) {
      const candidateId = parsed.data.candidateIds[0];
      const argId = args.split(/\s+/)[0];
      if (argId !== candidateId) {
        return NextResponse.json({ error: "candidateIds không khớp với args." }, { status: 400 });
      }
      // Never infer the research date from args.split()[1]: with the old
      // "<id> human-confirmed" payload that produced "human-confirmed" (B-31).
      const dateFromArgs = args.match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1];
      const sessionRow = db.prepare("SELECT work_date FROM workflow_sessions WHERE id=?").get(sessionId) as
        | { work_date?: string }
        | undefined;
      const workDate = parsed.data.workDate ?? dateFromArgs ?? sessionRow?.work_date ?? todayVn();
      const runArgs = `${workDate} ${candidateId} approve --note "human approved via Research Desk"`;
      const result = await startJob({ workflow: "approve-candidate", args: runArgs, channel, requestedBy: actor, candidateIds: parsed.data.candidateIds, sessionId, workflowSessionId, scanMode, workDate });
      auditAction(actor, "job_started", workflow, `candidate approval ${candidateId} (${workDate})`);
      return NextResponse.json({ ...result, sessionId }, { status: 202 });
    }
    if (workflow === "render-video" && !args.includes("preview") && !args.includes("production")) {
      return NextResponse.json({ error: "Chọn rõ preview hoặc production." }, { status: 400 });
    }

    const result = await startJob({
      workflow,
      args,
      channel,
      requestedBy: actor,
      candidateIds: parsed.data.candidateIds ?? [],
      sessionId,
      workflowSessionId,
      scanMode,
      workDate: parsed.data.workDate ?? (db.prepare("SELECT work_date FROM workflow_sessions WHERE id=?").get(sessionId) as { work_date: string }).work_date,
    });
    auditAction(actor, "job_started", workflow, args || "(no args)");
    return NextResponse.json({ ...result, sessionId }, { status: 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi không xác định";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (/Render lock/i.test(message)) return NextResponse.json({ error: message }, { status: 409 });
    auditAction(actor, "job_rejected", "api/jobs", message.slice(0, 200));
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
