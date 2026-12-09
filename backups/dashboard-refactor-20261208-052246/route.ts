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
import { hasApproval } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireUser();
    return NextResponse.json({ jobs: listJobs() });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

const StartSchema = z.object({
  workflow: z.string(),
  args: z.string().max(300).optional(),
  channel: z.string().optional(),
  candidateIds: z.array(z.string().max(60)).max(20).optional(),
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
    const channel = validateChannel({ channel: parsed.data.channel ?? defaultChannel() });
    const spec = WORKFLOWS[workflow];

    if (spec.needsApproval) {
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
    });
    auditAction(actor, "job_started", workflow, args || "(no args)");
    return NextResponse.json(result, { status: 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi không xác định";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    auditAction(actor, "job_rejected", "api/jobs", message.slice(0, 200));
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
