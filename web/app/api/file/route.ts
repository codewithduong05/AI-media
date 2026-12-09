import { NextResponse } from "next/server";
import fs from "node:fs";
import { requireUser } from "@/lib/auth";
import { safeRelativePath } from "@/lib/allowlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 512_000;

export async function GET(request: Request) {
  try {
    await requireUser();
    const input = new URL(request.url).searchParams.get("path") ?? "";
    const full = safeRelativePath(input);
    const stat = fs.statSync(full);
    if (!stat.isFile()) throw new Error("Không phải file");
    if (stat.size > MAX_BYTES) throw new Error("File quá lớn để xem trên web");
    const text = fs.readFileSync(full, "utf8");
    return NextResponse.json({ path: input, text, size: stat.size });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
