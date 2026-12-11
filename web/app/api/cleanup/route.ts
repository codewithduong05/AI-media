import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, verifyCsrf, auditAction, rateLimit, verifyAdminPassword } from "@/lib/auth";
import { buildCleanupPlan, executeCleanup, type CleanupScope } from "@/lib/cleanup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SCOPES: CleanupScope[] = ["temporary", "day", "dashboard", "all-generated"];

export async function GET(request: Request) {
  try {
    await requireUser();
    const params = new URL(request.url).searchParams;
    const scope = (params.get("scope") ?? "temporary") as CleanupScope;
    if (!SCOPES.includes(scope)) throw new Error("Scope không hợp lệ");
    const plan = buildCleanupPlan(scope, params.get("date") ?? undefined);
    return NextResponse.json({ plan });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

const ExecuteSchema = z.object({
  scope: z.enum(["temporary", "day", "dashboard", "all-generated"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  confirm: z.string().min(1),
  password: z.string().min(1),
  csrf: z.string().min(8),
});

export async function POST(request: Request) {
  let actor = "unknown";
  try {
    actor = await requireUser();
    if (!rateLimit(`cleanup:${actor}`, 5, 60_000)) {
      return NextResponse.json({ error: "Rate limit — chờ 1 phút" }, { status: 429 });
    }
    const body = await request.json().catch(() => null);
    const parsed = ExecuteSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
    if (!(await verifyCsrf(parsed.data.csrf))) {
      return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
    }
    // The confirmation password is the real admin password (scrypt hash in
    // settings). A shared literal protected nothing (B-29).
    if (!verifyAdminPassword(parsed.data.password)) {
      auditAction(actor, "cleanup_rejected", "api/cleanup", "invalid cleanup password");
      return NextResponse.json({ error: "Mật khẩu xác nhận không đúng." }, { status: 403 });
    }
    const expected = `XOÁ ${parsed.data.scope.toUpperCase()}`;
    if (parsed.data.confirm.trim() !== expected) {
      return NextResponse.json({ error: `Gõ chính xác: ${expected}` }, { status: 403 });
    }
    const plan = buildCleanupPlan(parsed.data.scope, parsed.data.date);
    const result = executeCleanup(plan);
    auditAction(
      actor,
      "cleanup_executed",
      `${parsed.data.scope}${parsed.data.date ? ":" + parsed.data.date : ""}`,
      `removed ${result.removed.length} path(s); backup=${result.backedUp}`,
    );
    return NextResponse.json({ ...result, count: result.removed.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    auditAction(actor, "cleanup_rejected", "api/cleanup", message.slice(0, 200));
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
