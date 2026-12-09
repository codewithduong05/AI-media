import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { systemSnapshot } from "@/lib/system";
import { auditRecent } from "@/lib/runner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireUser();
    return NextResponse.json({
      snapshot: await systemSnapshot(),
      audit: auditRecent(),
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
