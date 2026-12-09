import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { StudioSettings, StudioState } from "../store.ts";
import { MODEL_TIER_BY_STAGE, modelContextLimit, modelForStage } from "../model-routing.ts";
import { mergeTokenUsage, parseOpenCodeUsageEvent, recordUsageInState } from "../usage.ts";

const settings: StudioSettings = {
  selectedModel: "provider/strong-model",
  localModel: "ollama/qwen3.5:9b-q4_K_M",
  localContextWindowTokens: 32768,
  strongContextWindowTokens: 65536,
  ttsEngine: "auto",
  kokoroVoice: "af_heart",
  kokoroSpeed: 1,
  ttsVoice: "en-US-AndrewMultilingualNeural",
  ttsRate: "+0%",
  ttsPitch: "+0Hz",
  defaultRuntime: 40,
  defaultLanguage: "en-US",
};

describe("model routing", () => {
  it("uses local Qwen for drafting and strong model for review and Remotion", () => {
    assert.equal(modelForStage("script_writing", settings).model, settings.localModel);
    assert.equal(modelForStage("scene_generation", settings).tier, "local");
    assert.equal(modelForStage("script_review", settings).model, settings.selectedModel);
    assert.equal(modelForStage("remotion_implementation", settings).tier, "strong");
    assert.equal(MODEL_TIER_BY_STAGE.video_rendering, undefined);
  });

  it("uses configured per-tier context windows", () => {
    assert.equal(modelContextLimit(settings.localModel, settings), 32768);
    assert.equal(modelContextLimit(settings.selectedModel, settings), 65536);
  });
});

describe("OpenCode token telemetry", () => {
  it("extracts reported step usage and ignores ordinary/non-usage events", () => {
    const line = JSON.stringify({ type: "step_finish", part: { cost: 0.001, tokens: { input: 1200, output: 300, reasoning: 80, total: 1500, cache: { read: 100, write: 20 } } } });
    assert.deepEqual(parseOpenCodeUsageEvent(line), {
      input: 1200, output: 300, reasoning: 80, cacheRead: 100, cacheWrite: 20,
      total: 1500, costUsd: 0.001, events: 1, contextTokens: 1500,
    });
    assert.equal(parseOpenCodeUsageEvent("plain log"), undefined);
    assert.equal(parseOpenCodeUsageEvent(JSON.stringify({ type: "text", part: { text: "hello" } })), undefined);
  });

  it("adds actual usage while keeping latest context as a snapshot", () => {
    const first = parseOpenCodeUsageEvent(JSON.stringify({ type: "step_finish", part: { tokens: { input: 100, output: 20 } } }))!;
    const second = parseOpenCodeUsageEvent(JSON.stringify({ type: "step_finish", part: { tokens: { input: 300, output: 40 } } }))!;
    const merged = mergeTokenUsage(mergeTokenUsage(undefined, first), second, "2026-12-09T00:00:00.000Z");
    assert.equal(merged.total, 460);
    assert.equal(merged.contextTokens, 340);
    assert.equal(merged.events, 2);
  });

  it("keeps lifetime and daily aggregates outside the capped recent-job list", () => {
    const usage = parseOpenCodeUsageEvent(JSON.stringify({ type: "step_finish", part: { tokens: { input: 90, output: 10 } } }))!;
    const state: Pick<StudioState, "usageTotalsByModel" | "dailyTokenUsage"> = { usageTotalsByModel: {}, dailyTokenUsage: {} };
    recordUsageInState(state, { model: settings.localModel }, usage, "2026-12-09T03:00:00.000Z");
    recordUsageInState(state, { model: settings.localModel }, usage, "2026-12-09T04:00:00.000Z");
    assert.equal(state.usageTotalsByModel[settings.localModel].total, 200);
    assert.equal(state.dailyTokenUsage[new Date("2026-12-09T03:00:00.000Z").toLocaleDateString("sv-SE")][settings.localModel].events, 2);
  });
});
