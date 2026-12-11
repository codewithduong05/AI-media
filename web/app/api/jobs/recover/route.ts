import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, auditAction } from "@/lib/auth";
import { recoverJobs } from "@/lib/runner";

export const runtime = "nodejs";

const Schema = z.object({ csrf: z.string().min(8) });

export async function POST(request: Request) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    const body = await request.json().catch(() => null);
    const parsed = Schema.safeParse(body);
    if (!parsed.success || !(await verifyCsrf(parsed.data.csrf))) {
      return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    }
    // Single recovery implementation: checks pid liveness before failing a job
    // and is no longer triggered by importing the runner module (B-33).
    const { recovered } = recoverJobs();
    auditAction(actor, "jobs_recovered", "api/jobs/recover", `${recovered} job(s) marked failed`);
    return NextResponse.json({ recovered });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Lỗi" }, { status: 400 });
  }
}
