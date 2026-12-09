import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createStore, HttpError, normalizeStoryboard, validateQa } from "../store.js";

async function makeWorkspace() {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-studio-store-"));
  await mkdir(path.join(root, "remotion", "src", "shots", "short-1"), { recursive: true });
  await mkdir(path.join(root, "remotion", "src", "shots", "short-2"), { recursive: true });
  await mkdir(path.join(root, "shorts", "short-1-existing"), { recursive: true });
  await writeFile(path.join(root, "shorts", "short-1-existing", "script.md"), "keep this existing file", "utf8");
  return { root, store: createStore({ repoRoot: root }) };
}

const ideaInput = {
  title: "Vì sao sét đánh trúng cùng một nơi?",
  hook: "Một tòa nhà có thể bị sét đánh hàng chục lần.",
  summary: "Tìm hiểu vai trò của độ cao và hình dạng.",
  centralQuestion: "Điều gì khiến một điểm hút sét nhiều hơn?",
  category: "Khoa học",
  status: "approved",
  targetRuntimeSec: 45,
  scores: { curiosity: 5, distinctiveness: 4, evidence: 4, visualPotential: 5, remotionFit: 5, channelFit: 4 },
  remotionEasy: true,
  diagramPossible: true,
  timely: false,
  evergreen: true,
  sources: [{ claim: "Hướng dẫn về sét", url: "https://www.weather.gov/safety/lightning-science", accessedAt: "2026-12-09" }],
  verificationNotes: "So sánh các khẳng định với nguồn chính thức.",
  notes: "",
};

test("creates an approved idea as a new short project without touching existing folders", async (t) => {
  const { root, store } = await makeWorkspace();
  t.after(() => rm(root, { recursive: true, force: true }));
  const idea = await store.createIdea(ideaInput);
  const project = await store.createProjectFromIdea(idea.id);
  assert.equal(project.slug, "short-3-vi-sao-set-danh-trung-cung-mot-noi");
  assert.equal(project.track, "shorts");
  const detail = await store.loadProject("shorts", project.slug);
  assert.equal(detail.targetRuntimeSec, 45);
  assert.equal(detail.script.includes(idea.title), true);
  assert.deepEqual(detail.storyboard.scenes, []);
  assert.equal(detail.beats.language, "vi");
  assert.equal((await store.readIdeas())[0].projectSlug, project.slug);
  assert.equal(await readFile(path.join(root, "shorts", "short-1-existing", "script.md"), "utf8"), "keep this existing file");
});

test("requires approval and prevents duplicate concurrent conversions", async (t) => {
  const { root, store } = await makeWorkspace();
  t.after(() => rm(root, { recursive: true, force: true }));
  const idea = await store.createIdea({ title: "Chủ đề chưa duyệt" });
  await assert.rejects(store.createProjectFromIdea(idea.id), (error: unknown) => error instanceof HttpError && error.status === 409);
  await store.updateIdea(idea.id, { status: "approved" });
  const results = await Promise.allSettled([store.createProjectFromIdea(idea.id), store.createProjectFromIdea(idea.id)]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(results.filter((result) => result.status === "rejected" && result.reason instanceof HttpError && result.reason.status === 409).length, 1);
  assert.ok((await store.readIdeas())[0].projectSlug);
  assert.equal((await store.listProjects()).filter((project) => project.track === "shorts").length, 2);
});

test("rejects traversal and invalid storyboard timing", async (t) => {
  const { root, store } = await makeWorkspace();
  t.after(() => rm(root, { recursive: true, force: true }));
  await assert.rejects(store.loadProject("shorts", "../outside"), (error: unknown) => error instanceof HttpError && error.status === 400);
  assert.throws(() => normalizeStoryboard({ scenes: [{ id: "s1", title: "Out of range", startSec: 40, durationSec: 6 }] }, 45), (error: unknown) => error instanceof HttpError && error.status === 400);
  assert.throws(() => normalizeStoryboard({ scenes: [{ id: "same", title: "A", startSec: 0, durationSec: 2 }, { id: "same", title: "B", startSec: 2, durationSec: 2 }] }, 45), /riêng/);
});

test("QA cannot pass with an incomplete checklist", () => {
  const result = validateQa({ checklist: [{ label: "one item", checked: true }] });
  assert.equal(result.status, "IN_PROGRESS");
});
