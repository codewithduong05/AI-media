import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../app.js";
import { parseIdeaMarkdown } from "../ideaParser.js";
import { detectLocalEnvironment } from "../envDetect.js";
import { generateRemotionSceneFromStoryboard } from "../tsxGenerator.js";

test("parseIdeaMarkdown extracts Vietnamese ChatGPT Markdown fields and unverified sources", () => {
  const sample = `
# Vì sao nước biển lại mặn?
- **Danh mục:** Khoa học
- **Hook:** Mỗi giây có hàng triệu tấn muối được rửa trôi xuống biển, vậy tại sao sông lại ngọt?
- **Câu hỏi trung tâm:** Muối trong đại dương thực sự đến từ đâu và vì sao nó không bay hơi cùng nước?
- **Tóm tắt:** Nước mưa hơi có tính axit hòa tan khoáng chất từ đá trên lục địa, theo sông chảy ra biển và tích tụ qua hàng tỷ năm.
- **Thời lượng mục tiêu:** 45 giây
- **Remotion 2D:** Có
- **Có thể vẽ sơ đồ:** Có
- **Nguồn tham khảo:**
  - NOAA Ocean Service giải thích nguồn gốc muối biển https://oceanservice.noaa.gov/facts/whysalty.html
- **Điểm cần xác minh:** Kiểm tra tỷ lệ muối trung bình 35g/lít nước biển.
`;
  const parsed = parseIdeaMarkdown(sample);
  assert.equal(parsed.title, "Vì sao nước biển lại mặn?");
  assert.equal(parsed.category, "Khoa học");
  assert.ok(parsed.hook.includes("hàng triệu tấn muối"));
  assert.ok(parsed.centralQuestion.includes("từ đâu"));
  assert.equal(parsed.targetRuntimeSec, 45);
  assert.equal(parsed.remotionEasy, true);
  assert.equal(parsed.diagramPossible, true);
  assert.equal(parsed.sources.length, 1);
  assert.equal(parsed.sources[0].url, "https://oceanservice.noaa.gov/facts/whysalty.html");
  assert.equal(parsed.sources[0].verificationStatus, "unverified");
});

test("POST /api/ideas/parse parses pasted text and creates valid idea via API", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-paste-"));
  await mkdir(path.join(root, "shorts"), { recursive: true });
  const server = createServer(createApp({ repoRoot: root, enableVoiceJobs: false }));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("server error");
  const base = `http://127.0.0.1:${addr.port}`;
  try {
    const parseRes = await fetch(`${base}/api/ideas/parse`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "Tiêu đề: Tại sao bầu trời màu xanh?\nHook: Ánh sáng mặt trời có 7 màu nhưng mắt ta chỉ thấy xanh.\nCâu hỏi trung tâm: Tán xạ Rayleigh hoạt động ra sao?" }),
    });
    assert.equal(parseRes.status, 200);
    const { parsed } = (await parseRes.json()) as { parsed: { title: string; hook: string; centralQuestion: string } };
    assert.equal(parsed.title, "Tại sao bầu trời màu xanh?");

    const saveRes = await fetch(`${base}/api/ideas`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(parsed),
    });
    assert.equal(saveRes.status, 201);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
    await rm(root, { recursive: true, force: true });
  }
});

test("detectLocalEnvironment finds Python, TTS, FFmpeg and faster-whisper automatically on this Mac", async () => {
  const repoRoot = path.resolve(process.cwd(), "..");
  const env = await detectLocalEnvironment(repoRoot);
  assert.equal(env.ffmpeg.available, true);
  assert.equal(env.ffprobe.available, true);
  assert.equal(env.ttsPython.available, true);
  assert.equal(env.ttsScript.available, true);
  assert.equal(env.ttsPython.hasFasterWhisper, true);
  assert.equal(env.remotion.available, true);
});

test("generateRemotionSceneFromStoryboard writes valid TSX component and updates registry", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "duthu-tsx-"));
  await mkdir(path.join(root, "remotion", "src", "shots"), { recursive: true });
  await mkdir(path.join(root, "remotion", "scripts"), { recursive: true });
  const realGenReg = await readFile(path.resolve(process.cwd(), "..", "remotion", "scripts", "gen-registry.mjs"), "utf8");
  await writeFile(path.join(root, "remotion", "scripts", "gen-registry.mjs"), realGenReg, "utf8");
  try {
    const out = await generateRemotionSceneFromStoryboard({
      repoRoot: root,
      track: "shorts",
      slug: "short-99-test",
      projectDir: path.join(root, "shorts", "short-99-test"),
      title: "Test Scene",
      storyboard: {
        schemaVersion: 1,
        targetRuntimeSec: 10,
        updatedAt: new Date().toISOString(),
        scenes: [
          {
            id: "scene-1",
            title: "Mở đầu",
            startSec: 0,
            durationSec: 5,
            narration: "Xin chào",
            onScreen: "Xin chào",
            objective: "Giới thiệu",
            visualDescription: "Sơ đồ tròn",
            visualType: "diagram",
            motion: "reveal",
            assetPath: "",
            status: "draft",
          },
        ],
      },
      beats: {},
    });
    assert.equal(out.compositionId, "AutoShort99Test");
    const tsx = await readFile(path.join(root, out.tsxPath), "utf8");
    assert.ok(tsx.includes("export const compositionConfig"));
    const manifest = JSON.parse(await readFile(path.join(root, "remotion", "src", "shots.manifest.json"), "utf8")) as Array<{ id: string }>;
    assert.ok(manifest.some((m) => m.id === "AutoShort99Test"));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
