import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * B-29: destructive cleanup must verify the configured admin password instead
 * of comparing against a shared literal.
 */
const h = vi.hoisted(() => ({
  actor: "admin",
  unauthorized: false,
  adminPasswordAccepted: false,
  audit: vi.fn(),
  rateLimit: vi.fn(() => true),
  buildCleanupPlan: vi.fn(() => ({ scope: "temporary", targets: [] })),
  executeCleanup: vi.fn(() => ({ removed: [{ path: "tmp/example" }], backedUp: "backups/example" })),
}));

vi.mock("@/lib/auth", () => ({
  requireUser: vi.fn(async () => {
    if (h.unauthorized) throw new Error("UNAUTHORIZED");
    return h.actor;
  }),
  verifyCsrf: vi.fn(async (token: string) => token === "csrf-token-1234"),
  rateLimit: h.rateLimit,
  auditAction: h.audit,
  verifyAdminPassword: vi.fn((password: string) => h.adminPasswordAccepted && password === "correct horse battery staple"),
}));

vi.mock("@/lib/cleanup", () => ({
  buildCleanupPlan: h.buildCleanupPlan,
  executeCleanup: h.executeCleanup,
}));

import { POST } from "../app/api/cleanup/route";

const post = (body: Record<string, unknown> = {}) =>
  new Request("http://127.0.0.1:3100/api/cleanup", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      scope: "temporary",
      confirm: "XOÁ TEMPORARY",
      password: "correct horse battery staple",
      csrf: "csrf-token-1234",
      ...body,
    }),
  });

describe("POST /api/cleanup", () => {
  beforeEach(() => {
    h.unauthorized = false;
    h.adminPasswordAccepted = false;
    h.audit.mockClear();
    h.rateLimit.mockClear();
    h.rateLimit.mockReturnValue(true);
    h.buildCleanupPlan.mockClear();
    h.executeCleanup.mockClear();
  });

  it("rejects a wrong admin password without executing cleanup", async () => {
    const res = await POST(post({ password: "wrong-password" }));

    expect(res.status).toBe(403);
    expect(h.executeCleanup).not.toHaveBeenCalled();
    expect(h.audit).toHaveBeenCalledWith(
      "admin",
      "cleanup_rejected",
      "api/cleanup",
      "invalid cleanup password",
    );
    expect(JSON.stringify(h.audit.mock.calls)).not.toContain("wrong-password");
  });

  it("executes cleanup only after the configured admin password verifies", async () => {
    h.adminPasswordAccepted = true;

    const res = await POST(post());
    const json = (await res.json()) as { count: number; backedUp: string };

    expect(res.status).toBe(200);
    expect(json).toMatchObject({ count: 1, backedUp: "backups/example" });
    expect(h.executeCleanup).toHaveBeenCalledTimes(1);
  });

  it("keeps unauthorized requests as 401", async () => {
    h.unauthorized = true;

    const res = await POST(post());

    expect(res.status).toBe(401);
    expect(h.executeCleanup).not.toHaveBeenCalled();
  });
});
