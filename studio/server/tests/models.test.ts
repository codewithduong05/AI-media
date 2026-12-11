import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../app.js";
import { decryptSecret, encryptSecret, maskSecret, verifyOpenRouterPricing } from "../models.js";

async function withModelsApi(fn: (baseUrl: string) => Promise<void>) {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-models-"));
  await mkdir(path.join(root, "shorts"), { recursive: true });
  const server = createServer(createApp({ repoRoot: root, enableVoiceJobs: true }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not start test server.");
  try {
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    await rm(root, { recursive: true, force: true });
  }
}

test("encrypts and masks API keys without exposing plaintext", () => {
  const raw = "sk-or-v1-1234567890abcdef";
  const encrypted = encryptSecret(raw);
  assert.notEqual(encrypted, raw);
  assert.equal(decryptSecret(encrypted), raw);
  assert.equal(maskSecret(raw), "sk-o...cdef");
});

test("OpenRouter pricing verification distinguishes FREE_VERIFIED, PAID, and UNKNOWN", () => {
  assert.equal(verifyOpenRouterPricing({ prompt: "0", completion: "0" }).status, "FREE_VERIFIED");
  assert.equal(verifyOpenRouterPricing({ prompt: "0.0001", completion: "0.0002" }).status, "PAID");
  assert.equal(verifyOpenRouterPricing(undefined).status, "UNKNOWN");
});

test("Models API lists providers, rejects empty API key, and persists router config", async () => {
  await withModelsApi(async (base) => {
    const { providers } = await fetch(`${base}/api/models/providers`).then((r) => r.json()) as { providers: Array<{ id: string }> };
    assert.ok(providers.some((p) => p.id === "openrouter"));
    assert.ok(providers.some((p) => p.id === "302ai"));
    assert.ok(providers.some((p) => p.id === "gemini"));

    const badConnect = await fetch(`${base}/api/models/providers/openrouter/connect`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ apiKey: "" }),
    });
    assert.equal(badConnect.status, 400);

    const putRouter = await fetch(`${base}/api/models/router`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ defaultModel: "openrouter:meta-llama/llama-3.3-70b-instruct:free", tasks: { idea_research: "gemini:gemini-2.5-flash" } }),
    }).then((r) => r.json()) as { router: { defaultModel: string; tasks: Record<string, string> } };
    assert.equal(putRouter.router.defaultModel, "openrouter:meta-llama/llama-3.3-70b-instruct:free");
    assert.equal(putRouter.router.tasks.idea_research, "gemini:gemini-2.5-flash");
  });
});
