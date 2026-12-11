import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, rateLimit, auditAction } from "@/lib/auth";
import { db } from "@/lib/db";
import { startJob } from "@/lib/runner";
import type { ChannelId } from "@/lib/types";

export const runtime = "nodejs";

const Schema = z.object({
  kind: z.enum(["candidate", "script", "storyboard", "render"]),
  target: z.string().min(1).max(160),
  note: z.string().min(3).max(500),
  csrf: z.string().min(8),
});

export async function GET() {
  try {
    await requireUser();
    return NextResponse.json({
      approvals: db.prepare("SELECT * FROM approvals ORDER BY id DESC LIMIT 100").all(),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    const body = await request.json().catch(() => null);
    const parsed = Schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
    if (!(await verifyCsrf(parsed.data.csrf))) {
      return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    }
    const { kind, target, note } = parsed.data;
    db.prepare(
      "INSERT INTO approvals (kind, target, approved_by, note, created_at) VALUES (?, ?, ?, ?, ?)",
    ).run(kind, target, actor, note, new Date().toISOString());
    auditAction(actor, "approval_recorded", `${kind}:${target}`, note);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Lỗi" }, { status: 400 });
  }
}

const BatchSchema = z.object({
  kind: z.literal("candidate"),
  targets: z.array(z.string().min(1).max(60)).min(1).max(20),
  // B-32: the research date the operator is looking at, never "today".
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().min(3).max(500),
  channel: z.enum(["youtube", "tiktok"]),
  sessionId: z.string().max(80).optional(),
  csrf: z.string().min(8),
  confirmAll: z.literal(true),
});

export async function PUT(request: Request) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    // B-32: batch approval used to busy-wait inside the request handler for
    // every job. It now queues and returns immediately, with its own rate limit.
    if (!rateLimit(`batch-approval:${actor}`, 5, 60_000)) {
      return NextResponse.json({ error: "Rate limit" }, { status: 429 });
    }
    const parsed = BatchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Batch approval không hợp lệ" }, { status: 400 });
    if (!(await verifyCsrf(parsed.data.csrf))) return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    const unique = [...new Set(parsed.data.targets)];
    if (parsed.data.sessionId) {
      const s = db.prepare("SELECT id FROM workflow_sessions WHERE id=?").get(parsed.data.sessionId);
      if (!s) return NextResponse.json({ error: "Workflow session không tồn tại" }, { status: 404 });
    }
    const date = parsed.data.date;
    const note = parsed.data.note.replace(/["\\]/g, "");
    const results = [];
    for (const target of unique) {
      const result = await startJob({
        workflow: "approve-candidate",
        args: `${date} ${target} approve --note "${note}"`,
        channel: parsed.data.channel as ChannelId,
        requestedBy: actor,
        candidateIds: [target],
        workflowSessionId: parsed.data.sessionId,
        workDate: date,
      });
      results.push(result);
      auditAction(actor, "candidate_approval_command_started", target, `${date}: ${parsed.data.note}`);
    }
    return NextResponse.json({ jobs: results, accepted: results.length, date }, { status: 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi";
    auditAction(actor, "candidate_batch_approval_failed", "candidate", message.slice(0, 200));
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
