import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Pins the approval/target rules from B-30 and B-31:
 * - render production is gated on the script slug, the same target the Safety
 *   Desk records (not the report path and not "<slug> production");
 * - `human-confirmed` is a flag, not a workflow arg, and the research date comes
 *   from the workflow session instead of args.split()[1];
 * - candidate status transitions are human actions and must not require a
 *   separate "candidate" approval row that no UI ever writes.
 */
const h = vi.hoisted(() => ({
  approvals: new Set<string>(),
  sessionDate: "2026-12-10",
  startJob: vi.fn(async (_input: unknown) => ({ jobId: "job_test", status: "started" as const })),
  audit: vi.fn(),
  rate: vi.fn(() => true),
}));

vi.mock("@/lib/auth", () => ({
  requireUser: vi.fn(async () => "admin"),
  verifyCsrf: vi.fn(async (token: string) => token === "csrf-token-1234"),
  rateLimit: h.rate,
  auditAction: h.audit,
}));

vi.mock("@/lib/db", () => ({
  now: () => "2026-12-11T00:00:00.000Z",
  db: {
    prepare: (sql: string) => ({
      get: () => (sql.includes("workflow_sessions") ? { id: "ws_1", work_date: h.sessionDate } : undefined),
      run: () => undefined,
      all: () => [],
    }),
  },
  hasApproval: (kind: string, target: string) => h.approvals.has(`${kind}:${target}`),
}));

vi.mock("@/lib/runner", () => ({
  startJob: h.startJob,
  listJobs: () => [],
}));

import { POST } from "../app/api/jobs/route";

const post = (body: Record<string, unknown>) =>
  new Request("http://127.0.0.1:3100/api/jobs", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      channel: "youtube",
      csrf: "csrf-token-1234",
      ...body,
    }),
  });

describe("POST /api/jobs approval and args rules", () => {
  beforeEach(() => {
    vi.stubEnv("YOUTUBE_ENABLED", "true");
    h.approvals.clear();
    h.startJob.mockClear();
    h.audit.mockClear();
    h.rate.mockClear();
    h.rate.mockReturnValue(true);
    h.startJob.mockResolvedValue({ jobId: "job_test", status: "started" });
  });

  it("approves a single candidate with the research date from the workflow session", async () => {
    const res = await POST(
      post({ workflow: "approve-candidate", args: "C-03 human-confirmed", candidateIds: ["C-03"] }),
    );
    expect(res.status).toBe(202);
    expect(h.startJob).toHaveBeenCalledTimes(1);
    const input = h.startJob.mock.calls[0][0] as { args: string; workDate?: string };
    expect(input.args).toBe('2026-12-10 C-03 approve --note "human approved via Research Desk"');
    expect(input.workDate).toBe("2026-12-10");
  });

  it("rejects approve without the explicit human-confirmed flag", async () => {
    const res = await POST(post({ workflow: "approve-candidate", args: "C-03", candidateIds: ["C-03"] }));
    expect(res.status).toBe(403);
    expect(h.startJob).not.toHaveBeenCalled();
  });

  it("does not require a candidate approval row for candidate status workflows", async () => {
    const res = await POST(post({ workflow: "verify-candidate", args: "C-03" }));
    expect(res.status).toBe(202);
    expect(h.startJob).toHaveBeenCalledTimes(1);
  });

  it("gates production render on the slug target", async () => {
    h.approvals.add("render:slug-x");
    const res = await POST(post({ workflow: "render-video", args: "slug-x production" }));
    expect(res.status).toBe(202);
    const input = h.startJob.mock.calls[0][0] as { args: string };
    expect(input.args).toBe("slug-x production");
  });

  it("rejects production render when approval was stored against the report path", async () => {
    h.approvals.add("render:reports/youtube-safety/2026-12-10/slug-x.md");
    const res = await POST(post({ workflow: "render-video", args: "slug-x production" }));
    expect(res.status).toBe(403);
    expect(h.startJob).not.toHaveBeenCalled();
  });

  it("does not require approval for preview renders", async () => {
    const res = await POST(post({ workflow: "render-video", args: "slug-x preview" }));
    expect(res.status).toBe(202);
  });

  it("maps a render lock conflict to 409", async () => {
    h.approvals.add("render:slug-x");
    h.startJob.mockRejectedValueOnce(new Error("Render lock đang hoạt động (concurrency=1)"));
    const res = await POST(post({ workflow: "render-video", args: "slug-x production" }));
    expect(res.status).toBe(409);
  });
});
