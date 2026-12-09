import { NextResponse } from "next/server";
import { destroySession, currentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  if (!(await currentUser())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await destroySession();
  return NextResponse.json({ ok: true });
}
