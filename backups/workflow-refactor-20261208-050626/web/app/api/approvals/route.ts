import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, auditAction } from "@/lib/auth";
import { db } from "@/lib/db";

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
