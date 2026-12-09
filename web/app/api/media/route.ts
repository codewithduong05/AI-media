import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { requireUser } from "@/lib/auth";
import { safeRelativePath } from "@/lib/allowlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(request: Request) {
  try {
    await requireUser();
    const input = new URL(request.url).searchParams.get("path") ?? "";
    const full = safeRelativePath(input);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
      return NextResponse.json({ error: "File không tồn tại" }, { status: 404 });
    }
    const stat = fs.statSync(full);
    const type = TYPES[path.extname(full).toLowerCase()] ?? "application/octet-stream";
    const range = request.headers.get("range");
    if (range) {
      const match = /bytes=(\d+)-(\d*)/.exec(range);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
        if (start > end || start >= stat.size) {
          return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${stat.size}` } });
        }
        const length = end - start + 1;
        const stream = fs.createReadStream(full, { start, end });
        return new NextResponse(stream as unknown as ReadableStream, {
          status: 206,
          headers: {
            "Content-Type": type,
            "Content-Length": String(length),
            "Content-Range": `bytes ${start}-${end}/${stat.size}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": "private, no-store",
          },
        });
      }
    }
    const stream = fs.createReadStream(full);
    return new NextResponse(stream as unknown as ReadableStream, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(stat.size),
        "Accept-Ranges": "bytes",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi";
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
