import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../app.js";
import { parseOpenCodeUsageEvent, ZERO_COST_POLICY } from "../models.js";
import { classifyFailure, MAX_STAGE_RETRIES, reconcileTimedOutStage } from "../supervisor.js";

test("ZERO_COST_POLICY blocks paid and unknown models from being called", async () => {
  assert.equal(ZERO_COST_POLICY.zeroCostMode, true);
  assert.equal(ZERO_COST_POLICY.allowPaidModels, false);
  assert.equal(ZERO_COST_POLICY.allowUnknownPricing, false);

  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-zcm-"));
  await mkdir(path.join(root, "shorts"), { recursive: true });
  const server = createServer(createApp({ repoRoot: root }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("server error");
  try {
    const res = await fetch(`http://127.0.0.1:${addr.port}/api/models/test`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: "openrouter", modelId: "anthropic/claude-3.5-sonnet" }),
    });
    assert.equal(res.status, 403);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
    await rm(root, { recursive: true, force: true });
  }
});

test("parseOpenCodeUsageEvent extracts real token counts from step_finish events", () => {
  const line = JSON.stringify({
    type: "step_finish",
    part: { tokens: { input: 1200, output: 350, reasoning: 80, cache: { read: 400, write: 0 }, total: 1550 }, cost: 0 },
  });
  const parsed = parseOpenCodeUsageEvent(line);
  assert.deepEqual(parsed, { input: 1200, output: 350, reasoning: 80, cacheRead: 400, cacheWrite: 0, total: 1550, costUsd: 0 });
  assert.equal(parseOpenCodeUsageEvent("not json"), undefined);
});

test("Retry Classifier blocks permanent errors and caps transient retries at MAX_STAGE_RETRIES", () => {
  const authErr = classifyFailure("401 Unauthorized: Invalid API key", 1);
  assert.equal(authErr.kind, "PERMANENT");
  assert.equal(authErr.retryable, false);

  const quotaErr = classifyFailure("Insufficient balance / billing required", 1);
  assert.equal(quotaErr.kind, "PERMANENT");
  assert.equal(quotaErr.retryable, false);

  const transient1 = classifyFailure("HTTP 503 Service Unavailable: generation failed, try later", 1);
  assert.equal(transient1.kind, "TRANSIENT");
  assert.equal(transient1.retryable, true);
  assert.ok(transient1.nextDelayMs > 0);

  const transientMax = classifyFailure("ECONNRESET socket hang up", MAX_STAGE_RETRIES);
  assert.equal(transientMax.kind, "TRANSIENT");
  assert.equal(transientMax.retryable, false);
});

test("Checkpoint reconciliation recovers timed-out research stage when valid artifacts exist", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "duthu-reconcile-"));
  try {
    await writeFile(path.join(dir, "research.md"), "# Research\n" + "Fact verified from scientific source. ".repeat(15), "utf8");
    await writeFile(path.join(dir, "workflow.json"), JSON.stringify({ stages: { research: { status: "completed" } } }), "utf8");
    const result = await reconcileTimedOutStage(dir, "research");
    assert.equal(result.status, "completed");
    assert.deepEqual(result.verifiedArtifacts, ["research.md"]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
