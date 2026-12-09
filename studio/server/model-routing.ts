import type { PipelineStageId } from "./episodes.ts";
import type { StudioSettings } from "./store.ts";

export type ModelTier = "local" | "strong";

export const MODEL_TIER_BY_STAGE: Partial<Record<PipelineStageId, ModelTier>> = {
  research: "strong",
  script_writing: "local",
  script_review: "strong",
  visual_direction: "local",
  scene_generation: "local",
  remotion_implementation: "strong",
  quality_assurance: "strong",
  seo_generation: "local",
};

export function modelForStage(stage: PipelineStageId, settings: StudioSettings): { model: string; tier: ModelTier } {
  const tier = MODEL_TIER_BY_STAGE[stage] ?? "strong";
  return { model: tier === "local" ? settings.localModel : settings.selectedModel, tier };
}

export function modelContextLimit(model: string, settings: StudioSettings): number {
  return model === settings.localModel ? settings.localContextWindowTokens : settings.strongContextWindowTokens;
}
