import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { currentUser, currentCsrf, adminConfigured } from "@/lib/auth";
import { db } from "@/lib/db";
import { requireUser, verifyCsrf, auditAction } from "@/lib/auth";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  let csrf = await currentCsrf();
  const response = NextResponse.json({
    authenticated: Boolean(user), user, csrf, needsSetup: !adminConfigured(),
    workspaces: user ? db.prepare("SELECT * FROM workflow_sessions ORDER BY updated_at DESC LIMIT 30").all() : [],
  });
  if (!csrf) {
    csrf = crypto.randomBytes(24).toString("base64url");
    response.cookies.set("mk_csrf", csrf, { httpOnly: false, secure: process.env.COOKIE_SECURE === "true", sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 });
  }
  return response;
}

const UpdateSchema = z.object({ id: z.string().optional(), workDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), channel: z.enum(["youtube", "tiktok"]), scanMode: z.enum(["", "tiktok", "youtube", "rss"]), csrf: z.string().min(8) });
export async function POST(request: Request) {
  try {
    const actor = await requireUser();
    const parsed = UpdateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Context không hợp lệ" }, { status: 400 });
    if (!(await verifyCsrf(parsed.data.csrf))) return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    const { id, workDate, channel, scanMode } = parsed.data;
    if (id) {
      const result = db.prepare("UPDATE workflow_sessions SET work_date=?, channel=?, scan_mode=?, updated_at=? WHERE id=?").run(workDate, channel, scanMode, new Date().toISOString(), id);
      if (!result.changes) return NextResponse.json({ error: "Session không tồn tại" }, { status: 404 });
    } else {
      const newId = `ws_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
      db.prepare("INSERT INTO workflow_sessions (id,work_date,channel,scan_mode,created_at,updated_at) VALUES (?,?,?,?,?,?)").run(newId, workDate, channel, scanMode, new Date().toISOString(), new Date().toISOString());
      auditAction(actor, "workspace_context_updated", newId, `${workDate} ${channel} ${scanMode}`);
      return NextResponse.json({ id: newId, workspaces: db.prepare("SELECT * FROM workflow_sessions ORDER BY updated_at DESC LIMIT 30").all() });
    }
    auditAction(actor, "workspace_context_updated", id ?? "new", `${workDate} ${channel} ${scanMode}`);
    return NextResponse.json({ id, workspaces: db.prepare("SELECT * FROM workflow_sessions ORDER BY updated_at DESC LIMIT 30").all() });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === "UNAUTHORIZED" ? "Unauthorized" : "Lỗi cập nhật context" }, { status: 401 });
  }
}
