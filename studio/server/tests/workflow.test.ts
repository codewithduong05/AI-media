import { describe, it } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { outputsExist, stageInputHash, STAGE_DEPENDENCIES, invalidateWorkflowStages, loadWorkflowState, recordStageFinish, recordStageSkipped, recordStageStart } from "../workflow.ts";
import { createEpisode, deleteEpisode, getEpisodeMeta, updateEpisodeMeta } from "../episodes.ts";
import { EPISODES_DIR, type StudioSettings } from "../store.ts";
import { stageIsCached } from "../pipeline.ts";

const settings: StudioSettings = {
  selectedModel: "test/local-model",
  localModel: "ollama/qwen3.5:9b-q4_K_M",
  localContextWindowTokens: 32768,
  strongContextWindowTokens: 32768,
  ttsEngine: "auto",
  kokoroVoice: "af_heart",
  kokoroSpeed: 1,
  ttsVoice: "en-US-AndrewMultilingualNeural",
  ttsRate: "+0%",
  ttsPitch: "+0Hz",
  defaultRuntime: 40,
  defaultLanguage: "en-US",
};

describe("workflow checkpoints and contracts", () => {
  it("declares the downstream dependency chain", () => {
    assert.deepEqual(STAGE_DEPENDENCIES.video_rendering, ["remotion_implementation", "tts_generation"]);
    assert.deepEqual(STAGE_DEPENDENCIES.quality_assurance, ["video_rendering", "remotion_implementation"]);
  });

  it("creates a stable content fingerprint for unchanged episode inputs", () => {
    assert.equal(stageInputHash("earth-rings", "research", settings), stageInputHash("earth-rings", "research", settings));
    assert.notEqual(
      stageInputHash("earth-rings", "tts_generation", settings),
      stageInputHash("earth-rings", "tts_generation", { ...settings, ttsVoice: "en-US-JennyNeural" }),
    );
  });

  it("checks cached outputs and rejects unsafe paths", () => {
    assert.equal(outputsExist(["docs/channel-bible.md"]), true);
    assert.equal(outputsExist(["docs/a-file-that-does-not-exist.md"]), false);
    assert.throws(() => outputsExist(["../outside.txt"]), /Path traversal blocked/);
  });

  it("records stage retries, cache hits, changed inputs, and invalidation", () => {
    const slug = `codex-workflow-test-${crypto.randomUUID()}`;
    const directory = path.join(EPISODES_DIR, slug);
    fs.mkdirSync(directory, { recursive: true });
    try {
      const brief = path.join(directory, "brief.md");
      fs.writeFileSync(brief, "first input", "utf-8");
      const firstHash = stageInputHash(slug, "research", settings);
      recordStageStart(slug, "research", firstHash, "job-1", "test-tool");
      assert.equal(loadWorkflowState(slug).stages.research?.status, "running");
      recordStageFinish(slug, "research", { status: "failed", error: "temporary test failure" });

      recordStageStart(slug, "research", firstHash, "job-2", "test-tool");
      assert.equal(loadWorkflowState(slug).stages.research?.attempts, 2);
      recordStageFinish(slug, "research", { status: "completed", outputFiles: ["docs/channel-bible.md"] });
      recordStageSkipped(slug, "research", firstHash, ["docs/channel-bible.md"]);
      assert.equal(loadWorkflowState(slug).stages.research?.last_outcome, "cached");
      assert.ok(loadWorkflowState(slug).history.some((event) => event.status === "failed"));
      assert.equal(outputsExist(loadWorkflowState(slug).stages.research!.output_files), true);

      fs.writeFileSync(brief, "changed input", "utf-8");
      assert.notEqual(stageInputHash(slug, "research", settings), firstHash);
      invalidateWorkflowStages(slug, ["research"], "research inputs changed");
      assert.equal(loadWorkflowState(slug).stages.research?.status, "pending");
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });

  it("recovers a timed-out research stage only when its claim/source ledger validates", () => {
    const slug = `codex-timeout-recovery-${crypto.randomUUID()}`;
    createEpisode({ slug, title: "Test Research", topic: "Test Topic" });
    try {
      const research = [
        "# Research: Test Topic", "", "## Central Claim", "The claim is supported.", "",
        "## Confirmed Facts", "At least one sourced fact.", "", "## Source Ledger",
        "| Claim | Source |", "|---|---|", "| Fact A | https://example.org/a |", "| Fact B | https://example.org/b |", "| Fact C | https://example.org/c |", "",
      ].join("\n");
      fs.writeFileSync(path.join(EPISODES_DIR, slug, "research.md"), research, "utf-8");
      const inputHash = stageInputHash(slug, "research", settings);
      recordStageStart(slug, "research", inputHash, "timed-out-child", "opencode");
      recordStageFinish(slug, "research", { status: "failed", error: "Timed out after 600000ms", jobId: "timed-out-child" });
      updateEpisodeMeta(slug, { stages: { ...getEpisodeMeta(slug)!.stages, research: "failed" } });

      assert.equal(stageIsCached(slug, "research", settings), true);
      assert.equal(getEpisodeMeta(slug)?.stages.research, "completed");
      assert.equal(loadWorkflowState(slug).stages.research?.status, "completed");
      assert.deepEqual(loadWorkflowState(slug).stages.research?.output_files, [`episodes/${slug}/research.md`]);
    } finally {
      deleteEpisode(slug);
    }
  });
});
