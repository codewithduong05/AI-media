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
import type { Job } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    const { workflow, args } = validateWorkflow(parsed.data);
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
        .run(sessionId, parsed.data.workDate ?? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()), channel, scanMode, ts, ts);
    }
    db.prepare("UPDATE workflow_sessions SET channel=?, scan_mode=CASE WHEN ?<>'' THEN ? ELSE scan_mode END, updated_at=? WHERE id=?")
      .run(channel, scanMode, scanMode, now(), sessionId);

    if (spec.needsApproval && !(workflow === "render-video" && args.includes("preview"))) {
      const target = workflow === "render-video" ? args : (parsed.data.candidateIds?.[0] ?? args);
      if (!target || !hasApproval(spec.needsApproval, target)) {
        auditAction(actor, "workflow_blocked", workflow, `missing approval: ${spec.needsApproval}`);
        return NextResponse.json(
          { error: `Cần duyệt ${spec.needsApproval} trước khi chạy workflow này.` },
          { status: 403 },
        );
      }
    }
    if (workflow === "approve-candidate" && !args.toLowerCase().includes("human-confirmed")) {
      return NextResponse.json(
        { error: "Approve cần xác nhận rõ ràng của con người (thêm `human-confirmed` vào args)." },
        { status: 403 },
      );
    }
    if (workflow === "approve-candidate" && parsed.data.candidateIds?.length === 1 && args.startsWith(parsed.data.candidateIds[0])) {
      const dateArg=args.split(/\s+/)[1];
      const runArgs=`${dateArg ?? parsed.data.workDate ?? new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Ho_Chi_Minh"}).format(new Date())} ${parsed.data.candidateIds[0]} approve --note "human approved via Research Desk"`;
      const result=await startJob({workflow:"approve-candidate",args:runArgs,channel,requestedBy:actor,candidateIds:parsed.data.candidateIds,sessionId,workflowSessionId,scanMode,workDate:parsed.data.workDate});
      auditAction(actor,"job_started",workflow,`candidate approval ${parsed.data.candidateIds[0]}`);
      return NextResponse.json({...result,sessionId},{status:202});
    }
    if (workflow === "render-video" && !args.includes("preview") && !args.includes("production")) {
      return NextResponse.json({ error: "Chọn rõ preview hoặc production." }, { status: 400 });
    }
    if (workflow === "render-video" && args.includes("production")) {
      const reportTarget = args.split(/\s+/)[0];
      if (!hasApproval("render", reportTarget)) {
        return NextResponse.json({ error: "Chưa xác nhận production render." }, { status: 403 });
      }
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
    auditAction(actor, "job_rejected", "api/jobs", message.slice(0, 200));
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
