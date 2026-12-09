import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { listScripts, listStoryboards, listVideos, listSafetyReports, readResearch } from "@/lib/news";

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
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
