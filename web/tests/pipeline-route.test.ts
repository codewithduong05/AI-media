import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Pipeline V1 was disabled because its checkpoints advanced on a button click
 * without an approval record bound to the exact candidate/script/storyboard, and
 * because it could skip the /api/jobs render guards. These tests pin that the
 * API stays read-only so a future refactor cannot silently re-enable it.
 */
const mocks = vi.hoisted(() => ({
  auditAction: vi.fn(),
  requireUser: vi.fn(async () => "admin"),
  verifyCsrf: vi.fn(async (token: string | null) => token === "csrf-token-1234"),
  prepare: vi.fn(() => ({
    all: () => [] as unknown[],
    get: () => undefined,
    run: () => undefined,
  })),
}));

vi.mock("@/lib/auth", () => ({
  requireUser: mocks.requireUser,
  verifyCsrf: mocks.verifyCsrf,
  auditAction: mocks.auditAction,
}));

vi.mock("@/lib/db", () => ({ db: { prepare: mocks.prepare } }));

import { GET, POST } from "../app/api/pipeline/route";

const post = (body: unknown) =>
  new Request("http://127.0.0.1:3100/api/pipeline", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

describe("pipeline V1 API is disabled", () => {
  beforeEach(() => {
    mocks.auditAction.mockClear();
    mocks.prepare.mockClear();
    mocks.requireUser.mockClear();
    mocks.verifyCsrf.mockClear();
    mocks.requireUser.mockResolvedValue("admin");
  });

  it("rejects every start/continue/retry with an explicit 503 code", async () => {
    for (const action of ["start", "continue", "retry"] as const) {
      const response = await POST(post({ action, id: "pipe_1", csrf: "csrf-token-1234" }));
      expect(response.status).toBe(503);
      const json = (await response.json()) as { code: string; error: string };
      expect(json.code).toBe("PIPELINE_V1_DISABLED_UNSAFE_GATES");
      expect(json.error).toMatch(/Pipeline/);
    }
    expect(mocks.auditAction).toHaveBeenCalledTimes(3);
    expect(mocks.auditAction).toHaveBeenCalledWith(
      "admin",
      "pipeline_v1_blocked",
      expect.any(String),
      expect.stringContaining("reason="),
    );
  });

  it("never writes pipeline rows while blocked", async () => {
    await POST(post({ action: "continue", id: "pipe_1", csrf: "csrf-token-1234" }));
    expect(mocks.prepare).not.toHaveBeenCalled();
  });

  it("validates the payload before touching auth state", async () => {
    const invalid = await POST(post({ action: "start", csrf: "short" }));
    expect(invalid.status).toBe(400);
    expect(mocks.auditAction).not.toHaveBeenCalled();
  });

  it("keeps CSRF protection in front of the blocked message", async () => {
    const response = await POST(post({ action: "start", csrf: "definitely-wrong" }));
    expect(response.status).toBe(403);
    expect(mocks.auditAction).not.toHaveBeenCalled();
  });

  it("returns 401 for unauthenticated callers", async () => {
    mocks.requireUser.mockRejectedValueOnce(new Error("UNAUTHORIZED"));
    const response = await POST(post({ action: "start", csrf: "csrf-token-1234" }));
    expect(response.status).toBe(401);
  });

  it("still exposes read-only history over GET", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const json = (await response.json()) as { pipelines: unknown[] };
    expect(Array.isArray(json.pipelines)).toBe(true);
    expect(mocks.prepare).toHaveBeenCalledWith(expect.stringContaining("SELECT"));
    expect(mocks.prepare).not.toHaveBeenCalledWith(expect.stringContaining("INSERT"));
  });
});
