import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, auditAction } from "@/lib/auth";
import { db, log, now } from "@/lib/db";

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
    const cutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const stale = db
      .prepare("SELECT id, pid FROM jobs WHERE status IN ('queued','running') AND created_at < ?")
      .all(cutoff) as Array<{ id: string; pid: number | null }>;
    let recovered = 0;
    for (const job of stale) {
      if (job.pid) {
        try {
          process.kill(job.pid, 0);
          continue; // still alive
        } catch {
          // gone
        }
      }
      const ts = now();
      db.prepare(
        "UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status IN ('queued','running')",
      ).run(ts, ts, "runner lost child process (server restart); result not verified", job.id);
      log(job.id, "warn", "manual recovery by admin");
      recovered += 1;
    }
    auditAction(actor, "jobs_recovered", "api/jobs/recover", `${recovered} job(s) marked failed`);
    return NextResponse.json({ recovered });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Lỗi" }, { status: 400 });
  }
}
