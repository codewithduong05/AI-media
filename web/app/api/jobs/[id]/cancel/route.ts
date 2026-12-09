import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, auditAction } from "@/lib/auth";
import { cancelJob } from "@/lib/runner";

export const runtime = "nodejs";

const Schema = z.object({ csrf: z.string().min(8) });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    const body = await request.json().catch(() => null);
    const parsed = Schema.safeParse(body);
    if (!parsed.success || !(await verifyCsrf(parsed.data.csrf))) {
      return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    }
    const { id } = await context.params;
    cancelJob(id);
    auditAction(actor, "job_cancelled", id, "safe cancel requested");
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
