import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../index.ts";

describe("dashboard status telemetry contract", () => {
  it("returns model routing and token summary without requiring prior usage", async () => {
    const server = createApp().listen(0, "127.0.0.1");
    await new Promise<void>((resolve) => server.once("listening", resolve));
    try {
      const address = server.address();
      assert.ok(address && typeof address !== "string");
      const response = await fetch(`http://127.0.0.1:${address.port}/api/status`);
      assert.equal(response.status, 200);
      const status = await response.json() as any;
      assert.equal(status.settings.localModel, "ollama/qwen3.5:9b-q4_K_M");
      assert.equal(status.modelRouting.script_writing, "local");
      assert.equal(status.modelRouting.script_review, "strong");
      assert.equal(status.modelRouting.remotion_implementation, "strong");
      assert.equal(typeof status.tokenUsage.today.date, "string");
      assert.equal(typeof status.tokenUsage.allTime.total, "number");
      assert.equal(typeof status.tokenUsage.remainingPipelineEstimate.tokens, "number");
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  });
});
