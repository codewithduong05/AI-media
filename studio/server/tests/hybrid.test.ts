import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../app.js";

async function withHybridApi(fn: (baseUrl: string, root: string) => Promise<void>) {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-hybrid-"));
  await mkdir(path.join(root, "shorts", "short-1"), { recursive: true });
  await writeFile(path.join(root, "shorts", "short-1", "project.json"), JSON.stringify({ title: "Smoke Short", compositionId: "Ai1Door" }), "utf8");
  await mkdir(path.join(root, "remotion", "src"), { recursive: true });
  await writeFile(
    path.join(root, "remotion", "src", "shots.manifest.json"),
    JSON.stringify([{ id: "Ai1Door", durationInSeconds: 36.4, fps: 30, width: 1080, height: 1920, transparent: false }]),
    "utf8",
  );
  const server = createServer(createApp({ repoRoot: root, enableVoiceJobs: true }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not start test server.");
  try {
    await fn(`http://127.0.0.1:${address.port}`, root);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    await rm(root, { recursive: true, force: true });
  }
}

test("Mac Agent registration, heartbeat, and status reporting", async () => {
  await withHybridApi(async (base) => {
    const reg = await fetch(`${base}/api/agent/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ deviceId: "mac-test-1", hostname: "test-mac", platform: "darwin-arm64" }),
    });
    assert.equal(reg.status, 200);

    const hb = await fetch(`${base}/api/agent/heartbeat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ deviceId: "mac-test-1", activeJobId: null }),
    });
    assert.equal(hb.status, 200);

    const status = await fetch(`${base}/api/agent/status`).then((r) => r.json()) as { online: boolean; workers: Array<{ deviceId: string }> };
    assert.equal(status.online, true);
    assert.ok(status.workers.some((w) => w.deviceId === "mac-test-1"));
  });
});

test("Workflow blocks unverified manual advance and supports pause/resume/cancel", async () => {
  await withHybridApi(async (base) => {
    const initial = await fetch(`${base}/api/projects/shorts/short-1/workflow`).then((r) => r.json()) as { workflow: { currentStage: string; status: string } };
    assert.equal(initial.workflow.currentStage, "RESEARCH");

    // Manual advance must be blocked when stage has not completed via controller
    const blocked = await fetch(`${base}/api/projects/shorts/short-1/workflow/advance`, { method: "POST" });
    assert.equal(blocked.status, 409);

    const paused = await fetch(`${base}/api/projects/shorts/short-1/workflow/pause`, { method: "POST" }).then((r) => r.json()) as { workflow: { status: string } };
    assert.equal(paused.workflow.status, "paused");

    const resumed = await fetch(`${base}/api/projects/shorts/short-1/workflow/resume`, { method: "POST" }).then((r) => r.json()) as { workflow: { status: string } };
    assert.equal(resumed.workflow.status, "queued");

    const cancelled = await fetch(`${base}/api/projects/shorts/short-1/pipeline/cancel`, { method: "POST" }).then((r) => r.json()) as { workflow: { status: string } };
    assert.equal(cancelled.workflow.status, "cancelled");
  });
});

test("Remotion composition discovery reads actual shots.manifest.json", async () => {
  await withHybridApi(async (base) => {
    const res = await fetch(`${base}/api/remotion/compositions`).then((r) => r.json()) as { compositions: Array<{ id: string; width: number; height: number }> };
    assert.deepEqual(res.compositions, [{ id: "Ai1Door", durationInSeconds: 36.4, fps: 30, width: 1080, height: 1920, transparent: false }]);
  });
});

test("Technical QA fails cleanly when no MP4 render exists", async () => {
  await withHybridApi(async (base) => {
    const res = await fetch(`${base}/api/projects/shorts/short-1/qa/run`, { method: "POST" });
    assert.equal(res.status, 400);
  });
});
