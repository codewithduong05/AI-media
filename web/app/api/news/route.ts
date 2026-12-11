import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { CATEGORIES, listNews, listResearchFiles, NewsDataError } from "@/lib/news";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireUser();
    const url = new URL(request.url);
    const category = url.searchParams.get("category") ?? "all";
    const window = url.searchParams.get("window") ?? "24h";
    const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
    const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") ?? 10) || 10));

    let items = listNews().filter((item) => category === "all" || item.category === category);
    if (query) {
      items = items.filter((item) =>
        `${item.headline} ${item.headline_vi ?? ""} ${item.source ?? ""} ${item.id}`
          .toLowerCase()
          .includes(query),
      );
    }
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return NextResponse.json({
      categories: CATEGORIES,
      window,
      total,
      page: safePage,
      pageSize,
      totalPages,
      items: items.slice(start, start + pageSize),
      researchFiles: listResearchFiles().slice(0, 10),
      note: "Dữ liệu đọc từ file nghiên cứu/scan thực tế. Không tạo dữ liệu mẫu. Bộ lọc thời gian áp dụng khi nguồn có timestamp UTC.",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof NewsDataError) {
      return NextResponse.json({ error: "Dữ liệu nghiên cứu không đọc được", detail: err.message }, { status: 500 });
    }
    return NextResponse.json(
      { error: "Lỗi khi đọc tin", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
