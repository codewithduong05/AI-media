import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../app.js";

async function withServer(fn: (baseUrl: string, root: string, port: number) => Promise<void>) {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-hotfix-"));
  await mkdir(path.join(root, "shorts"), { recursive: true });
  const server = createServer(createApp({ repoRoot: root, enableVoiceJobs: false }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not start server");
  try {
    await fn(`http://127.0.0.1:${address.port}`, root, address.port);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
    await rm(root, { recursive: true, force: true });
  }
}

test("Save Idea accepts title-only, empty source placeholder, and rejects claim-without-url or unsafe schemes", async () => {
  await withServer(async (base) => {
    const titleOnly = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Ý tưởng không có nguồn" }),
    });
    assert.equal(titleOnly.status, 201);
    const created = (await titleOnly.json()) as { idea: { id: string; sources: unknown[] } };
    assert.deepEqual(created.idea.sources, []);

    const emptyPlaceholder = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Ý tưởng có placeholder nguồn trống",
        sources: [{ claim: "", url: "", accessedAt: "2026-12-10" }],
      }),
    });
    assert.equal(emptyPlaceholder.status, 201);
    const placeholderJson = (await emptyPlaceholder.json()) as { idea: { sources: unknown[] } };
    assert.deepEqual(placeholderJson.idea.sources, []);

    const claimWithoutUrl = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Thiếu URL",
        sources: [{ claim: "Có luận điểm", url: "" }],
      }),
    });
    assert.equal(claimWithoutUrl.status, 400);

    const unsafeUrl = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "URL nguy hiểm",
        sources: [{ claim: "XSS", url: "file:///etc/passwd" }],
      }),
    });
    assert.equal(unsafeUrl.status, 400);
  });
});

test("PATCH preserves omitted fields, failed PATCH preserves existing data, and DELETE removes idea", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Gốc", hook: "Hook gốc", centralQuestion: "Tại sao?" }),
    });
    const { idea } = (await res.json()) as { idea: { id: string; hook: string } };

    const badPatch = await fetch(`${base}/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sources: [{ claim: "Sai", url: "javascript:alert(1)" }] }),
    });
    assert.equal(badPatch.status, 400);

    const goodPatch = await fetch(`${base}/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ summary: "Đã bổ sung tóm tắt" }),
    });
    assert.equal(goodPatch.status, 200);
    const updated = (await goodPatch.json()) as { idea: { hook: string; summary: string } };
    assert.equal(updated.idea.hook, "Hook gốc");
    assert.equal(updated.idea.summary, "Đã bổ sung tóm tắt");

    const del = await fetch(`${base}/api/ideas/${idea.id}`, { method: "DELETE" });
    assert.equal(del.status, 204);
    const list = (await fetch(`${base}/api/ideas`).then((r) => r.json())) as { ideas: Array<{ id: string }> };
    assert.equal(list.ideas.some((i) => i.id === idea.id), false);
  });
});

test("Concurrent POST /api/ideas preserves all created ideas and corrupt ideas.json is never overwritten", async () => {
  await withServer(async (base, root) => {
    const creates = await Promise.all(
      [1, 2, 3, 4, 5].map((n) =>
        fetch(`${base}/api/ideas`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ title: `Đồng thời ${n}` }),
        }),
      ),
    );
    for (const r of creates) assert.equal(r.status, 201);
    const list = (await fetch(`${base}/api/ideas`).then((r) => r.json())) as { ideas: unknown[] };
    assert.equal(list.ideas.length, 5);

    const ideasFile = path.join(root, "studio", "data", "ideas.json");
    await writeFile(ideasFile, "{corrupt json", "utf8");
    const corruptRes = await fetch(`${base}/api/ideas`);
    assert.equal(corruptRes.status, 500);
    assert.equal(await readFile(ideasFile, "utf8"), "{corrupt json");
  });
});

test("Origin guard allows loopback same-port & rejects external origin with 403", async () => {
  await withServer(async (base, _root, port) => {
    const allowed = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: `http://127.0.0.1:${port}` },
      body: JSON.stringify({ title: "Origin hợp lệ" }),
    });
    assert.equal(allowed.status, 201);

    const blocked = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.example" },
      body: JSON.stringify({ title: "Origin lạ" }),
    });
    assert.equal(blocked.status, 403);
  });
});

test("Idea approve gate enforces hook/question, and dashboard reports truthful pipelineHealth", async () => {
  await withServer(async (base) => {
    const { idea } = (await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Chưa đủ thông tin" }),
    }).then((r) => r.json())) as { idea: { id: string } };

    const denyApprove = await fetch(`${base}/api/ideas/${idea.id}/approve`, { method: "POST" });
    assert.equal(denyApprove.status, 400);

    const denyProject = await fetch(`${base}/api/ideas/${idea.id}/create-project`, { method: "POST" });
    assert.equal(denyProject.status, 409);

    await fetch(`${base}/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hook: "Hook hấp dẫn", centralQuestion: "Cơ chế hoạt động ra sao?" }),
    });
    const okApprove = await fetch(`${base}/api/ideas/${idea.id}/approve`, { method: "POST" });
    assert.equal(okApprove.status, 200);

    const okProject = await fetch(`${base}/api/ideas/${idea.id}/create-project`, { method: "POST" });
    assert.equal(okProject.status, 201);

    const dash = (await fetch(`${base}/api/dashboard`).then((r) => r.json())) as {
      capabilities: { fullPipeline: boolean };
      pipelineHealth: { fullPipelineStatus: string; blockers: string[] };
    };
    assert.equal(dash.capabilities.fullPipeline, false);
    assert.notEqual(dash.pipelineHealth.fullPipelineStatus, "ready");
    assert.ok(dash.pipelineHealth.blockers.length > 0);
  });
});
