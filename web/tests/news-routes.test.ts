import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * B-37: news/library routes must not crash on missing research files and must
 * not report data errors as 401 "Unauthorized".
 */
const h = vi.hoisted(() => ({
  authMode: "ok" as "ok" | "unauthorized",
  listNews: vi.fn(() => []),
  listResearchFiles: vi.fn(() => []),
  readResearch: vi.fn((_date: string) => ({ candidates: [] })),
  listScripts: vi.fn(() => []),
  listStoryboards: vi.fn(() => []),
  listVideos: vi.fn(() => []),
  listSafetyReports: vi.fn(() => []),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/lib/auth", () => ({
  requireUser: vi.fn(async () => {
    if (h.authMode === "unauthorized") throw new Error("UNAUTHORIZED");
    return "admin";
  }),
}));

vi.mock("@/lib/news", async () => {
  const actual = await vi.importActual<typeof import("@/lib/news")>("@/lib/news");
  return {
    ...actual,
    CATEGORIES: ["Quốc tế"],
    listNews: h.listNews,
    listResearchFiles: h.listResearchFiles,
    readResearch: h.readResearch,
    listScripts: h.listScripts,
    listStoryboards: h.listStoryboards,
    listVideos: h.listVideos,
    listSafetyReports: h.listSafetyReports,
  };
});

import { GET as newsGet } from "../app/api/news/route";
import { GET as libraryGet } from "../app/api/library/route";
import { NewsDataError } from "@/lib/news";

const req = (url: string) => new Request(url);

describe("GET /api/news and /api/library error classification", () => {
  beforeEach(() => {
    h.authMode = "ok";
    h.listNews.mockReturnValue([]);
    h.listResearchFiles.mockReturnValue([]);
    h.readResearch.mockReturnValue({ candidates: [] });
  });

  it("returns 401 only for real auth failures", async () => {
    h.authMode = "unauthorized";
    const news = await newsGet(req("http://localhost/api/news"));
    const lib = await libraryGet(req("http://localhost/api/library"));
    expect(news.status).toBe(401);
    expect(lib.status).toBe(401);
  });

  it("returns 500 with a real message when research data is malformed", async () => {
    h.readResearch.mockImplementation(() => {
      throw new NewsDataError("Hồ sơ nghiên cứu 2099-01-01 không phải JSON hợp lệ");
    });
    const lib = await libraryGet(req("http://localhost/api/library?date=2099-01-01"));
    expect(lib.status).toBe(500);
    const json = (await lib.json()) as { error: string; detail: string };
    expect(json.error).not.toBe("Unauthorized");
    expect(json.detail).toContain("JSON hợp lệ");
  });

  it("does not crash when a research directory has no candidates.json", async () => {
    h.listNews.mockImplementation(() => {
      throw new NewsDataError("thiếu candidates.json");
    });
    const news = await newsGet(req("http://localhost/api/news"));
    expect(news.status).toBe(500);
    const json = (await news.json()) as { error: string };
    expect(json.error).not.toBe("Unauthorized");
  });
});
