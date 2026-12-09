import { NextResponse } from "next/server";
import { z } from "zod";
import {
  verifyAdminPassword,
  createSession,
  adminConfigured,
  configureAdmin,
  rateLimit,
  verifyCsrf,
} from "@/lib/auth";

export const runtime = "nodejs";

const Schema = z.object({ password: z.string().min(1).max(200), csrf: z.string().min(8) });

export async function POST(request: Request) {
  if (!rateLimit("login:" + (request.headers.get("x-forwarded-for") ?? "local"), 10, 60_000)) {
    return NextResponse.json({ error: "Quá nhiều lần thử. Chờ 1 phút." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  if (!(await verifyCsrf(parsed.data.csrf))) {
    return NextResponse.json({ error: "CSRF không hợp lệ" }, { status: 403 });
  }
  if (!adminConfigured()) {
    if (parsed.data.password.length < 12) {
      return NextResponse.json({ error: "Mật khẩu khởi tạo phải ít nhất 12 ký tự" }, { status: 400 });
    }
    configureAdmin(parsed.data.password, "setup");
  } else if (!verifyAdminPassword(parsed.data.password)) {
    return NextResponse.json({ error: "Sai mật khẩu" }, { status: 401 });
  }
  await createSession();
  return NextResponse.json({ ok: true });
}
