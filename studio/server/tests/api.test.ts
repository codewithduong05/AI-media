import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../app.js";

async function withApi(fn: (baseUrl: string, root: string) => Promise<void>) {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-studio-api-"));
  await mkdir(path.join(root, "shorts"), { recursive: true });
  await mkdir(path.join(root, "remotion", "src", "shots", "short-1"), { recursive: true });
  const server = createServer(createApp({ repoRoot: root, enableVoiceJobs: true }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not start test server.");
  try { await fn(`http://127.0.0.1:${address.port}`, root); }
  finally { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); await rm(root, { recursive: true, force: true }); }
}

test("idea approval, project conversion and storyboard API form one local vertical slice", async () => {
  await withApi(async (base) => {
    const create = await fetch(`${base}/api/ideas`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: "Vì sao bạch tuộc đổi màu?", category: "Động vật" }) });
    assert.equal(create.status, 201);
    const { idea } = await create.json() as { idea: { id: string } };
    const approve = await fetch(`${base}/api/ideas/${idea.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: "approved" }) });
    assert.equal(approve.status, 200);
    const convert = await fetch(`${base}/api/ideas/${idea.id}/create-project`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    assert.equal(convert.status, 201);
    const { project } = await convert.json() as { project: { slug: string; track: string } };
    assert.equal(project.track, "shorts");
    const research = await fetch(`${base}/api/projects/shorts/${project.slug}/research`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ summary: "Ghi chú", confidence: "verified", sources: [{ claim: "Nguồn khoa học", url: "https://example.org/octopus", accessedAt: "2026-12-09" }], verificationNotes: "" }) });
    assert.equal(research.status, 200);
    const scriptContent = "# Vì sao bạch tuộc đổi màu?\n\n" + "Kịch bản đã được viết, kiểm tra tên riêng và các dữ kiện dựa trên nguồn đã lưu. ".repeat(5);
    const script = await fetch(`${base}/api/projects/shorts/${project.slug}/script`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ content: scriptContent }) });
    assert.equal(script.status, 200);
    const approveScript = await fetch(`${base}/api/projects/shorts/${project.slug}/approve-script`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    assert.equal(approveScript.status, 200);
    const storyboard = await fetch(`${base}/api/projects/shorts/${project.slug}/storyboard`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ scenes: [{ id: "hook", title: "Hook", startSec: 0, durationSec: 5, narration: "Bạch tuộc đổi màu như thế nào?", visualDescription: "Một con bạch tuộc trên nền tối.", visualType: "diagram", status: "draft" }] }) });
    assert.equal(storyboard.status, 200);
    const detailResponse = await fetch(`${base}/api/projects/shorts/${project.slug}`);
    const { project: detail } = await detailResponse.json() as { project: { storyboard: { scenes: unknown[] }; beats: { vo: unknown[] } } };
    assert.equal(detail.storyboard.scenes.length, 1);
    assert.equal(detail.beats.vo.length, 1);
    const voice = await fetch(`${base}/api/projects/shorts/${project.slug}/voice`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    assert.equal(voice.status, 409);
  });
});

test("API rejects unsafe source URLs and exposes no filesystem paths", async () => {
  await withApi(async (base) => {
    const create = await fetch(`${base}/api/ideas`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: "Không chấp nhận URL javascript", sources: [{ url: "javascript:alert(1)" }] }) });
    assert.equal(create.status, 400);
    const integrations = await fetch(`${base}/api/integrations`).then((response) => response.json()) as Record<string, any>;
    assert.equal(typeof integrations.integrations.tts.detail, "string");
    assert.equal(JSON.stringify(integrations).includes(os.homedir()), false);
  });
});

test("render API includes the file format needed by the render library", async () => {
  await withApi(async (base, root) => {
    const renderDir = path.join(root, "remotion", "out");
    await mkdir(renderDir, { recursive: true });
    await writeFile(path.join(renderDir, "short1-sample.mp4"), "fixture");
    const { renders } = await fetch(`${base}/api/renders`).then((response) => response.json()) as { renders: Array<{ name: string; type: string }> };
    assert.deepEqual(renders.map(({ name, type }) => ({ name, type })), [{ name: "short1-sample.mp4", type: "mp4" }]);
  });
});
