import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { listScripts, listStoryboards, listVideos, listSafetyReports, readResearch, NewsDataError } from "@/lib/news";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireUser();
    const date = new URL(request.url).searchParams.get("date");
    return NextResponse.json({
      scripts: listScripts(),
      storyboards: listStoryboards(),
      videos: listVideos(),
      safetyReports: listSafetyReports(),
      research: date ? readResearch(date) : null,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof NewsDataError) {
      return NextResponse.json({ error: "Dữ liệu nghiên cứu không đọc được", detail: err.message }, { status: 500 });
    }
    return NextResponse.json(
      { error: "Lỗi khi đọc thư viện", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
