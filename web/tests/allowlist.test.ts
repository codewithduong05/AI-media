import { describe, expect, it } from "vitest";
import {
  validateWorkflow,
  validateChannel,
  safeRelativePath,
  redact,
  WORKFLOWS,
} from "../lib/allowlist";

describe("workflow allowlist", () => {
  it("accepts only real commands", () => {
    expect(validateWorkflow({ workflow: "scan-news", args: "rss" })).toEqual({
      workflow: "scan-news",
      args: "rss",
    });
    expect(() => validateWorkflow({ workflow: "rm -rf", args: "" })).toThrow(/allowlist/);
  });

  it("rejects shell control characters", () => {
    expect(() => validateWorkflow({ workflow: "daily-pack", args: "a; rm -rf /" })).toThrow();
    expect(() => validateWorkflow({ workflow: "daily-pack", args: "a | b" })).toThrow();
  });

  it("rejects invalid scan-news mode", () => {
    expect(() => validateWorkflow({ workflow: "scan-news", args: "all" })).toThrow();
  });
});

describe("channel flag", () => {
  it("defaults to YouTube in current phase and keeps TikTok active", () => {
    process.env.YOUTUBE_ENABLED = "true";
    expect(validateChannel({})).toBe("youtube");
    expect(validateChannel({ channel: "tiktok" })).toBe("tiktok");
    expect(validateChannel({ channel: "youtube" })).toBe("youtube");
  });

  it("blocks YouTube when the flag is off", () => {
    process.env.YOUTUBE_ENABLED = "false";
    expect(() => validateChannel({ channel: "youtube" })).toThrow(/YouTube/);
    process.env.YOUTUBE_ENABLED = "true";
  });
});

describe("path guard", () => {
  it("blocks traversal and non-allowed roots", () => {
    expect(() => safeRelativePath("../../etc/passwd")).toThrow();
    expect(() => safeRelativePath("opencode.jsonc")).toThrow();
    expect(safeRelativePath("data/research/2026-12-07/candidates.json")).toContain("data/research");
  });
});

describe("redaction", () => {
  it("removes firecrawl-style and token-like values", () => {
    const fakeKey = "fc-" + "a".repeat(32);
    const input = `key=${fakeKey} Authorization: Bearer abcdefghijklmnop`;
    const out = redact(input);
    expect(out).not.toContain(fakeKey);
    expect(out).not.toContain("abcdefghijklmnop");
    expect(out).toContain("[REDACTED]");
  });
});

describe("approval metadata", () => {
  it("marks render and candidate as approval-gated", () => {
    expect(WORKFLOWS["render-video"].needsApproval).toBe("render");
    expect(WORKFLOWS["approve-candidate"].needsApproval).toBe("candidate");
  });
});
