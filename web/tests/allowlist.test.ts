import fs from "node:fs";
import os from "node:os";
import path from "node:path";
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

  it("blocks symlink escape outside the repo (tmp-link -> outside)", () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "allowlist-base-"));
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), "allowlist-outside-"));
    try {
      fs.mkdirSync(path.join(base, "data"), { recursive: true });
      fs.writeFileSync(path.join(outside, "secret.txt"), "secret");
      fs.symlinkSync(outside, path.join(base, "data", "tmp-link"), "dir");
      // Symlink trỏ ra ngoài repo phải bị từ chối dù prefix chuỗi trông hợp lệ.
      expect(() => safeRelativePath("data/tmp-link/secret.txt", base)).toThrow(/ngoài repository/);
      expect(() => safeRelativePath("data/tmp-link", base)).toThrow();
      // Path thường trong thư mục thật vẫn qua.
      fs.writeFileSync(path.join(base, "data", "ok.json"), "{}");
      expect(safeRelativePath("data/ok.json", base)).toContain("ok.json");
      expect(safeRelativePath("data/2026-12-11/candidates.json", base)).toContain("candidates.json");
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  it("allows a symlink that stays inside the repo", () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "allowlist-base-"));
    try {
      fs.mkdirSync(path.join(base, "data", "real"), { recursive: true });
      fs.symlinkSync(path.join(base, "data", "real"), path.join(base, "data", "alias"), "dir");
      expect(safeRelativePath("data/alias/file.json", base)).toContain("file.json");
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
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
