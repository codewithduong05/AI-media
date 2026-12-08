import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateSlug, safeResolve, redactSecrets } from "../store.ts";
import { listEpisodes } from "../episodes.ts";

describe("MindoMation Local Studio Security & Store", () => {
  it("validates episode slugs strictly", () => {
    assert.equal(validateSlug("earth-rings"), true);
    assert.equal(validateSlug("why-planes-fly-2"), true);
    assert.equal(validateSlug("../etc/passwd"), false);
    assert.equal(validateSlug("UPPERCASE"), false);
    assert.equal(validateSlug(""), false);
  });

  it("blocks path traversal in safeResolve", () => {
    assert.throws(() => safeResolve("/tmp/base", "../outside"), /Path traversal blocked/);
    assert.equal(safeResolve("/tmp/base", "inside/file.txt"), "/tmp/base/inside/file.txt");
  });

  it("redacts API keys and bearer tokens from logs", () => {
    assert.equal(redactSecrets("Using sk-1234567890abcdef"), "Using [REDACTED_KEY]");
    assert.equal(redactSecrets("Authorization: Bearer abcdef1234567890"), "Authorization: Bearer [REDACTED]");
  });

  it("lists real episodes from episodes/ directory", () => {
    const eps = listEpisodes(false);
    assert.ok(eps.some((e) => e.slug === "earth-rings"));
  });
});
