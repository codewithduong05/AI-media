import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * B-32: batch approval must use the date the operator is looking at, queue jobs
 * and return immediately (no busy-wait polling the jobs table in the request),
 * and be rate limited.
 */
const h = vi.hoisted(() => ({
  startJob: vi.fn(async (_input: unknown) => ({ jobId: "job_batch", status: "started" as const })),
  audit: vi.fn(),
  rate: vi.fn(() => true),
  prepareCalls: [] as string[],
}));

vi.mock("@/lib/auth", () => ({
  requireUser: vi.fn(async () => "admin"),
  verifyCsrf: vi.fn(async (token: string) => token === "csrf-token-1234"),
  rateLimit: h.rate,
  auditAction: h.audit,
}));

vi.mock("@/lib/db", () => ({
  db: {
    prepare: (sql: string) => {
      h.prepareCalls.push(sql);
      return {
        get: () => (sql.includes("workflow_sessions") ? { id: "ws_1" } : undefined),
        run: () => undefined,
        all: () => [],
      };
    },
  },
}));

vi.mock("@/lib/runner", () => ({ startJob: h.startJob }));

import { PUT } from "../app/api/approvals/route";

const put = (body: Record<string, unknown>) =>
  new Request("http://127.0.0.1:3100/api/approvals", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      kind: "candidate",
      targets: ["C-01", "C-02"],
      date: "2026-12-10",
      note: "human approved batch",
      channel: "youtube",
      csrf: "csrf-token-1234",
      confirmAll: true,
      ...body,
    }),
  });

describe("PUT /api/approvals batch approve", () => {
  beforeEach(() => {
    h.startJob.mockClear();
    h.audit.mockClear();
    h.rate.mockClear();
    h.rate.mockReturnValue(true);
    h.prepareCalls.length = 0;
    h.startJob.mockResolvedValue({ jobId: "job_batch", status: "started" });
  });

  it("queues every target with the requested research date and returns 202", async () => {
    const res = await PUT(put({}));
    const json = (await res.json()) as { accepted: number; date: string };
    expect(res.status).toBe(202);
    expect(json.accepted).toBe(2);
    expect(json.date).toBe("2026-12-10");
    expect(h.startJob).toHaveBeenCalledTimes(2);
    for (const target of ["C-01", "C-02"]) {
      expect(h.startJob).toHaveBeenCalledWith(
        expect.objectContaining({
          args: `2026-12-10 ${target} approve --note "human approved batch"`,
          workDate: "2026-12-10",
          candidateIds: [target],
        }),
      );
    }
  });

  it("never polls the jobs table inside the request", async () => {
    await PUT(put({}));
    expect(h.prepareCalls.some((sql) => /SELECT status FROM jobs/i.test(sql))).toBe(false);
  });

  it("rejects a missing or malformed date", async () => {
    const res = await PUT(put({ date: undefined }));
    expect(res.status).toBe(400);
    expect(h.startJob).not.toHaveBeenCalled();
  });

  it("applies a rate limit", async () => {
    h.rate.mockReturnValueOnce(false);
    const res = await PUT(put({}));
    expect(res.status).toBe(429);
    expect(h.startJob).not.toHaveBeenCalled();
  });
});
