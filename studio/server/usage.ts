import type { JobRecord, StudioState, TokenUsage } from "./store.ts";

export interface UsageDelta extends Omit<TokenUsage, "updatedAt"> {}

const numeric = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;

export function parseOpenCodeUsageEvent(line: string): UsageDelta | undefined {
  let event: Record<string, any>;
  try {
    event = JSON.parse(line) as Record<string, any>;
  } catch {
    return undefined;
  }
  if (!/step[_-]finish/i.test(String(event.type ?? event.event ?? ""))) return undefined;
  const part = event.part ?? event.properties?.part ?? event.properties?.info ?? event.info ?? {};
  const tokens = part.tokens ?? event.tokens ?? event.properties?.tokens;
  if (!tokens || typeof tokens !== "object") return undefined;
  const input = numeric(tokens.input);
  const output = numeric(tokens.output);
  const reasoning = numeric(tokens.reasoning);
  const cacheRead = numeric(tokens.cache?.read ?? tokens.cacheRead);
  const cacheWrite = numeric(tokens.cache?.write ?? tokens.cacheWrite);
  if (!(input || output || reasoning || cacheRead || cacheWrite)) return undefined;
  return {
    input,
    output,
    reasoning,
    cacheRead,
    cacheWrite,
    total: numeric(tokens.total) || input + output,
    costUsd: numeric(part.cost ?? event.cost ?? event.properties?.cost),
    events: 1,
    contextTokens: input + output,
  };
}

export function mergeTokenUsage(current: TokenUsage | undefined, delta: UsageDelta, now = new Date().toISOString()): TokenUsage {
  return {
    input: (current?.input ?? 0) + delta.input,
    output: (current?.output ?? 0) + delta.output,
    reasoning: (current?.reasoning ?? 0) + delta.reasoning,
    cacheRead: (current?.cacheRead ?? 0) + delta.cacheRead,
    cacheWrite: (current?.cacheWrite ?? 0) + delta.cacheWrite,
    total: (current?.total ?? 0) + delta.total,
    costUsd: (current?.costUsd ?? 0) + delta.costUsd,
    events: (current?.events ?? 0) + delta.events,
    // Context is a snapshot from the latest model turn; unlike total usage, it is not cumulative.
    contextTokens: delta.contextTokens,
    updatedAt: now,
  };
}

export function recordUsageInState(state: Pick<StudioState, "usageTotalsByModel" | "dailyTokenUsage">, job: Pick<JobRecord, "model" | "tokenUsage">, delta: UsageDelta, now = new Date().toISOString()) {
  const model = job.model ?? "unknown";
  state.usageTotalsByModel[model] = mergeTokenUsage(state.usageTotalsByModel[model], delta, now);
  const day = new Date(now).toLocaleDateString("sv-SE");
  state.dailyTokenUsage[day] ??= {};
  state.dailyTokenUsage[day][model] = mergeTokenUsage(state.dailyTokenUsage[day][model], delta, now);
}

export function sumTokenUsage(items: TokenUsage[]) {
  return items.reduce((sum, usage) => {
    sum.input += usage.input;
    sum.output += usage.output;
    sum.total += usage.total;
    sum.costUsd += usage.costUsd;
    sum.calls += usage.events;
    return sum;
  }, { input: 0, output: 0, total: 0, costUsd: 0, calls: 0 });
}
