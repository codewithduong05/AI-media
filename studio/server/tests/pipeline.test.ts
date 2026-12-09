import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isRetryableTransientFailure } from "../pipeline.ts";

describe("production retry policy", () => {
  it("retries transient transport and gateway errors", () => {
    assert.equal(isRetryableTransientFailure("fetch failed: ECONNRESET"), true);
    assert.equal(isRetryableTransientFailure("HTTP 503 service unavailable"), true);
    assert.equal(isRetryableTransientFailure("Transient provider failure repeated: Generation failed, try later (request id: abc)"), true);
    assert.equal(isRetryableTransientFailure("HTTP 500 Internal Server Error"), true);
  });

  it("does not retry account, quota, or billing failures", () => {
    assert.equal(isRetryableTransientFailure("insufficient account balance; quota exceeded"), false);
    assert.equal(isRetryableTransientFailure("HTTP 402 payment required"), false);
    assert.equal(isRetryableTransientFailure("Generation failed, try later; quota exceeded"), false);
  });
});
