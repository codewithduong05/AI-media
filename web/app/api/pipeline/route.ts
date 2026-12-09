import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, auditAction } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RequestSchema = z.object({
  action: z.enum(["start", "continue", "retry"]),
  id: z.string().optional(),
  channel: z.enum(["youtube", "tiktok"]).optional(),
  scanMode: z.enum(["rss", "tiktok", "youtube"]).optional(),
  csrf: z.string().min(8),
});

/**
 * V1 is intentionally read-only/disabled. The previous implementation advanced
 * from a visual checkpoint without verifying an approval record for the exact
 * candidate/script/storyboard, passed `daily-pack` to verify-news, and bypassed
 * the guards in /api/jobs for production renders. Do not re-enable until a
 * session-scoped artifact state machine and approval integration are implemented.
 */
export async function GET() {
  try {
    await requireUser();
    const pipelines = db.prepare(
      "SELECT * FROM pipeline_runs ORDER BY created_at DESC LIMIT 30",
    ).all() as Array<{ id: string }>;
    return NextResponse.json({
      pipelines: pipelines.map((pipeline) => ({
        ...pipeline,
        children: db.prepare(
          "SELECT * FROM pipeline_children WHERE parent_id=? ORDER BY start_time",
        ).all(pipeline.id),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    if (!(await verifyCsrf(parsed.data.csrf))) {
      return NextResponse.json({ error: "CSRF invalid" }, { status: 403 });
    }

    auditAction(
      actor,
      "pipeline_v1_blocked",
      parsed.data.id ?? "new-pipeline",
      `action=${parsed.data.action}; reason=approval/artifact binding incomplete`,
    );

    return NextResponse.json(
      {
        error:
          "Pipeline một chạm V1 đang tạm khóa vì checkpoint chưa xác thực approval theo đúng artifact và có thể bỏ qua render gate. Hãy chạy từng workflow trong Overview; chỉ bật lại khi Pipeline V2 kiểm tra candidate/script/storyboard/render approval theo session.",
        code: "PIPELINE_V1_DISABLED_UNSAFE_GATES",
      },
      { status: 503 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Pipeline error";
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
