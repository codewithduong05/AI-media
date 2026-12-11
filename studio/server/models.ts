import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { promises as fs, readFileSync } from "node:fs";
import path from "node:path";
import type { Express } from "express";

export type ProviderId = "ollama" | "openrouter" | "302ai" | "gemini" | "openai-compatible" | "opencode";
export type VerificationStatus = "FREE_VERIFIED" | "PAID" | "UNKNOWN" | "UNAVAILABLE" | "ERROR";
export type ProviderStatus = "Connected" | "Disconnected" | "Invalid Key" | "Error";

export const ZERO_COST_POLICY = {
  zeroCostMode: true,
  allowPaidModels: false,
  allowUnknownPricing: false,
  allowPaidImageGeneration: false,
  allowPaidVideoGeneration: false,
  allowPaidTTS: false,
  maxAllowedCostUsd: 0,
  maxConcurrentHeavyJobs: 1,
  requireFreeVerification: true,
} as const;

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  baseUrl?: string;
  status: ProviderStatus;
  maskedKey?: string;
  modelCount: number;
  lastCheckedAt?: string;
  lastError?: string;
}

export interface CatalogModel {
  id: string;
  name: string;
  provider: ProviderId;
  verification: VerificationStatus;
  verificationReason: string;
  capabilities: string[];
  contextWindow?: number;
  pricing?: { prompt: string; completion: string };
  available: boolean;
  checkedAt: string;
}

export interface RouterConfig {
  defaultModel: string;
  fallbackModel: string;
  freeOnly: boolean;
  tasks: Record<string, string>;
}

export interface ModelUsageLog {
  id: string;
  provider: ProviderId;
  modelId: string;
  task: string;
  timestamp: string;
  status: "success" | "error";
  durationMs: number;
  error?: string;
}

interface StoredData {
  credentials: Record<string, { encryptedKey?: string; baseUrl?: string; status: ProviderStatus; lastCheckedAt?: string; lastError?: string }>;
  catalog: CatalogModel[];
  router: RouterConfig;
  usage: ModelUsageLog[];
}

const DEFAULT_PROVIDERS: Array<{ id: ProviderId; name: string; defaultBaseUrl?: string }> = [
  { id: "ollama", name: "Ollama Local", defaultBaseUrl: "http://127.0.0.1:11434" },
  { id: "opencode", name: "OpenCode CLI" },
  { id: "openrouter", name: "OpenRouter", defaultBaseUrl: "https://openrouter.ai/api/v1" },
  { id: "302ai", name: "302.AI", defaultBaseUrl: "https://api.302.ai/v1" },
  { id: "gemini", name: "Google Gemini", defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta" },
  { id: "openai-compatible", name: "OpenAI Compatible" },
];

const DEFAULT_ROUTER: RouterConfig = {
  defaultModel: "",
  fallbackModel: "",
  freeOnly: true,
  tasks: {
    idea_research: "",
    topic_analysis: "",
    script_generation: "",
    script_rewrite: "",
    storyboard_generation: "",
    seo_title_desc: "",
    seo_tags: "",
    image_generation: "",
  },
};

function getEncryptionKey(): Buffer {
  const secret = process.env.STUDIO_SECRET || "duthuhay-studio-local-secret-key-change-in-env";
  return createHash("sha256").update(secret).digest();
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string): string {
  const [ivHex, tagHex, dataHex] = payload.split(":");
  if (!ivHex || !tagHex || !dataHex) throw new Error("Invalid encrypted secret format");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, "hex")), decipher.final()]).toString("utf8");
}

export function maskSecret(plain: string): string {
  const trimmed = plain.trim();
  if (trimmed.length <= 8) return "****";
  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

export function verifyOpenRouterPricing(pricing?: { prompt?: string | number; completion?: string | number }): { status: VerificationStatus; reason: string } {
  if (!pricing || pricing.prompt === undefined || pricing.completion === undefined) {
    return { status: "UNKNOWN", reason: "Thiếu dữ liệu pricing từ OpenRouter" };
  }
  const p = Number(pricing.prompt);
  const c = Number(pricing.completion);
  if (Number.isFinite(p) && Number.isFinite(c) && p === 0 && c === 0) {
    return { status: "FREE_VERIFIED", reason: "OpenRouter pricing xác nhận prompt=0 và completion=0" };
  }
  if (Number.isFinite(p) && Number.isFinite(c) && (p > 0 || c > 0)) {
    return { status: "PAID", reason: `OpenRouter pricing: prompt=${pricing.prompt}, completion=${pricing.completion}` };
  }
  return { status: "UNKNOWN", reason: "Không thể xác minh pricing" };
}

function dataFile(repoRoot: string): string {
  return path.join(repoRoot, "studio", ".data", "models-center.json");
}

async function loadData(repoRoot: string): Promise<StoredData> {
  try {
    const raw = await fs.readFile(dataFile(repoRoot), "utf8");
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    return {
      credentials: parsed.credentials ?? {},
      catalog: parsed.catalog ?? [],
      router: { ...DEFAULT_ROUTER, ...(parsed.router ?? {}), tasks: { ...DEFAULT_ROUTER.tasks, ...(parsed.router?.tasks ?? {}) } },
      usage: parsed.usage ?? [],
    };
  } catch {
    return { credentials: {}, catalog: [], router: { ...DEFAULT_ROUTER, tasks: { ...DEFAULT_ROUTER.tasks } }, usage: [] };
  }
}

async function saveData(repoRoot: string, data: StoredData): Promise<void> {
  const file = dataFile(repoRoot);
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await fs.rename(tmp, file);
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 12_000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function discoverProviderModels(providerId: ProviderId, apiKey: string, baseUrl?: string): Promise<CatalogModel[]> {
  const now = new Date().toISOString();
  if (providerId === "openrouter") {
    const res = await fetchWithTimeout("https://openrouter.ai/api/v1/models?output_modalities=all", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.status === 401 || res.status === 403) throw new Error("INVALID_KEY");
    if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}`);
    const body = (await res.json()) as { data?: Array<Record<string, any>> };
    return (body.data ?? []).map((m) => {
      const { status, reason } = verifyOpenRouterPricing(m.pricing);
      const inputMods: string[] = Array.isArray(m.architecture?.input_modalities) ? m.architecture.input_modalities : [];
      const outputMods: string[] = Array.isArray(m.architecture?.output_modalities) ? m.architecture.output_modalities : [];
      const caps = ["Text"];
      if (inputMods.includes("image") || String(m.architecture?.modality ?? "").toLowerCase().includes("image")) caps.push("Vision");
      if (outputMods.includes("image")) caps.push("Image Generation");
      if (Array.isArray(m.supported_parameters) && m.supported_parameters.includes("reasoning")) caps.push("Reasoning");
      return {
        id: String(m.id),
        name: String(m.name || m.id),
        provider: "openrouter",
        verification: status,
        verificationReason: reason,
        capabilities: [...new Set(caps)],
        contextWindow: typeof m.context_length === "number" ? m.context_length : undefined,
        pricing: m.pricing ? { prompt: String(m.pricing.prompt ?? "?"), completion: String(m.pricing.completion ?? "?") } : undefined,
        available: true,
        checkedAt: now,
      };
    });
  }

  if (providerId === "302ai") {
    const res = await fetchWithTimeout("https://api.302.ai/v1/models?llm=1&include_custom_models=1", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.status === 401 || res.status === 403) throw new Error("INVALID_KEY");
    if (!res.ok) throw new Error(`302.AI HTTP ${res.status}`);
    const body = (await res.json()) as { data?: Array<Record<string, any>> };
    return (body.data ?? []).map((m) => ({
      id: String(m.id),
      name: String(m.id),
      provider: "302ai",
      verification: "UNKNOWN",
      verificationReason: "302.AI không trả về thông tin giá miễn phí qua /v1/models",
      capabilities: ["Text"],
      available: true,
      checkedAt: now,
    }));
  }

  if (providerId === "gemini") {
    const res = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`, {});
    if (res.status === 400 || res.status === 401 || res.status === 403) throw new Error("INVALID_KEY");
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const body = (await res.json()) as { models?: Array<Record<string, any>> };
    return (body.models ?? []).map((m) => {
      const id = String(m.name || "").replace(/^models\//, "");
      const methods: string[] = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
      const caps = ["Text"];
      if (methods.includes("embedContent")) caps.push("Embedding");
      return {
        id,
        name: String(m.displayName || id),
        provider: "gemini",
        verification: "UNKNOWN",
        verificationReason: "Gemini API không xác nhận free-tier qua endpoint /models (phụ thuộc quota tài khoản)",
        capabilities: caps,
        contextWindow: typeof m.inputTokenLimit === "number" ? m.inputTokenLimit : undefined,
        available: true,
        checkedAt: now,
      };
    });
  }

  if (providerId === "openai-compatible") {
    if (!baseUrl) throw new Error("Base URL là bắt buộc cho OpenAI Compatible");
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const res = await fetchWithTimeout(`${cleanBase}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.status === 401 || res.status === 403) throw new Error("INVALID_KEY");
    if (!res.ok) throw new Error(`Endpoint HTTP ${res.status}`);
    const body = (await res.json()) as { data?: Array<Record<string, any>> };
    return (body.data ?? []).map((m) => ({
      id: String(m.id),
      name: String(m.id),
      provider: "openai-compatible",
      verification: "UNKNOWN",
      verificationReason: "OpenAI Compatible mặc định Unknown khi không có metadata giá",
      capabilities: ["Text"],
      available: true,
      checkedAt: now,
    }));
  }

  if (providerId === "ollama") {
    const endpoint = (baseUrl || "http://127.0.0.1:11434").replace(/\/+$/, "");
    let names: string[] = [];
    try {
      const res = await fetchWithTimeout(`${endpoint}/api/tags`, {}, 4_000);
      if (res.ok) {
        const json = (await res.json()) as { models?: Array<{ name?: string }> };
        names = (json.models ?? []).map((m) => String(m.name || "")).filter(Boolean);
      }
    } catch {
      const cli = spawnSync("ollama", ["list"], { encoding: "utf8", timeout: 5_000 });
      if (cli.status === 0) {
        names = (cli.stdout ?? "").split(/\r?\n/).slice(1).map((l) => l.trim().split(/\s+/)[0]).filter(Boolean);
      }
    }
    if (names.length === 0) throw new Error("Không tìm thấy model Ollama local đang chạy");
    return names.map((id) => ({
      id,
      name: id,
      provider: "ollama" as ProviderId,
      verification: "FREE_VERIFIED" as VerificationStatus,
      verificationReason: "Local Ollama inference (0 USD, chạy cục bộ trên Mac)",
      capabilities: id.toLowerCase().includes("vl") ? ["Text", "Vision"] : ["Text", "Reasoning"],
      available: true,
      checkedAt: now,
    }));
  }

  if (providerId === "opencode") {
    const which = spawnSync("which", ["opencode"], { encoding: "utf8" });
    if (which.status !== 0) throw new Error("Không tìm thấy OpenCode CLI trên hệ thống");
    const list = spawnSync("opencode", ["models"], { encoding: "utf8", timeout: 10_000 });
    const lines = (list.stdout ?? "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    if (list.status !== 0 || lines.length === 0) {
      throw new Error(list.stderr?.trim() || "OpenCode CLI không trả về danh sách model");
    }
    return lines.map((id) => {
      const isOllama = id.startsWith("ollama/");
      const isFreeChannel = /^opencode\/.*-free$/i.test(id) || /^kilo\/.*:free$/i.test(id) || /^aihubmix(_custom)?\/.*-free$/i.test(id);
      const verification: VerificationStatus = isOllama || isFreeChannel ? "FREE_VERIFIED" : "UNKNOWN";
      const reason = isOllama
        ? "OpenCode định tuyến về Ollama local (0 USD)"
        : isFreeChannel
          ? "Endpoint OpenCode free-tier (-free / :free); kiểm tra quota khi chạy"
          : "Chưa xác minh giá miễn phí trong OpenCode; bị chặn khi ZERO_COST_MODE=true";
      return {
        id,
        name: id,
        provider: "opencode" as ProviderId,
        verification,
        verificationReason: reason,
        capabilities: id.toLowerCase().includes("-vl") ? ["Text", "Vision"] : ["Text"],
        available: true,
        checkedAt: now,
      };
    });
  }

  return [];
}

export function registerModelsRoutes(app: Express, repoRoot: string) {
  app.get("/api/models/providers", async (_req, res, next) => {
    try {
      const data = await loadData(repoRoot);
      const providers: ProviderConfig[] = DEFAULT_PROVIDERS.map((p) => {
        const cred = data.credentials[p.id];
        const count = data.catalog.filter((m) => m.provider === p.id).length;
        return {
          id: p.id,
          name: p.name,
          baseUrl: cred?.baseUrl ?? p.defaultBaseUrl,
          status: cred?.status ?? "Disconnected",
          maskedKey: cred?.encryptedKey ? maskSecret(decryptSecret(cred.encryptedKey)) : undefined,
          modelCount: count,
          lastCheckedAt: cred?.lastCheckedAt,
          lastError: cred?.lastError,
        };
      });
      res.json({ providers });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/models/providers/:id/connect", async (req, res, next) => {
    try {
      const id = req.params.id as ProviderId;
      if (!DEFAULT_PROVIDERS.some((p) => p.id === id)) {
        res.status(404).json({ error: "Provider không được hỗ trợ." });
        return;
      }
      const body = (req.body ?? {}) as { apiKey?: string; baseUrl?: string };
      const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
      const baseUrl = typeof body.baseUrl === "string" ? body.baseUrl.trim() : undefined;
      if (id !== "opencode" && id !== "ollama" && !apiKey) {
        res.status(400).json({ error: "API Key không được để trống." });
        return;
      }
      const data = await loadData(repoRoot);
      const now = new Date().toISOString();
      try {
        const models = await discoverProviderModels(id, apiKey, baseUrl);
        data.credentials[id] = {
          encryptedKey: apiKey ? encryptSecret(apiKey) : undefined,
          baseUrl,
          status: "Connected",
          lastCheckedAt: now,
        };
        data.catalog = [...data.catalog.filter((m) => m.provider !== id), ...models];
        await saveData(repoRoot, data);
        res.json({ ok: true, status: "Connected", modelCount: models.length });
      } catch (err) {
        const msg = (err as Error).message;
        const status: ProviderStatus = msg === "INVALID_KEY" ? "Invalid Key" : "Error";
        data.credentials[id] = {
          encryptedKey: apiKey ? encryptSecret(apiKey) : undefined,
          baseUrl,
          status,
          lastCheckedAt: now,
          lastError: msg === "INVALID_KEY" ? "API Key không hợp lệ hoặc bị từ chối." : msg,
        };
        await saveData(repoRoot, data);
        res.status(400).json({ error: data.credentials[id].lastError, status });
      }
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/models/providers/:id/refresh", async (req, res, next) => {
    try {
      const id = req.params.id as ProviderId;
      const data = await loadData(repoRoot);
      const cred = data.credentials[id];
      if (!cred && id !== "opencode" && id !== "ollama") {
        res.status(400).json({ error: "Provider chưa được kết nối." });
        return;
      }
      const apiKey = cred?.encryptedKey ? decryptSecret(cred.encryptedKey) : "";
      const now = new Date().toISOString();
      try {
        const models = await discoverProviderModels(id, apiKey, cred?.baseUrl);
        data.credentials[id] = { ...(cred ?? {}), status: "Connected", lastCheckedAt: now, lastError: undefined };
        data.catalog = [...data.catalog.filter((m) => m.provider !== id), ...models];
        await saveData(repoRoot, data);
        res.json({ ok: true, modelCount: models.length });
      } catch (err) {
        const msg = (err as Error).message;
        const status: ProviderStatus = msg === "INVALID_KEY" ? "Invalid Key" : "Error";
        if (data.credentials[id]) {
          data.credentials[id].status = status;
          data.credentials[id].lastCheckedAt = now;
          data.credentials[id].lastError = msg;
          await saveData(repoRoot, data);
        }
        res.status(400).json({ error: msg, status });
      }
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/models/providers/:id", async (req, res, next) => {
    try {
      const id = req.params.id as ProviderId;
      const data = await loadData(repoRoot);
      delete data.credentials[id];
      data.catalog = data.catalog.filter((m) => m.provider !== id);
      await saveData(repoRoot, data);
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/models/catalog", async (req, res, next) => {
    try {
      const data = await loadData(repoRoot);
      const search = String(req.query.search ?? "").trim().toLowerCase();
      const provider = String(req.query.provider ?? "").trim();
      const freeOnly = req.query.freeOnly === "true";
      const capability = String(req.query.capability ?? "").trim();
      const page = Math.max(1, Number(req.query.page ?? 1));
      const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));

      let filtered = data.catalog;
      if (search) {
        filtered = filtered.filter((m) => m.name.toLowerCase().includes(search) || m.id.toLowerCase().includes(search) || m.provider.toLowerCase().includes(search));
      }
      if (provider) filtered = filtered.filter((m) => m.provider === provider);
      if (freeOnly) filtered = filtered.filter((m) => m.verification === "FREE_VERIFIED");
      if (capability) filtered = filtered.filter((m) => m.capabilities.includes(capability));

      const total = filtered.length;
      const start = (page - 1) * limit;
      const items = filtered.slice(start, start + limit);
      const providerCounts: Record<string, number> = {};
      let freeVerifiedCount = 0;
      for (const m of data.catalog) {
        providerCounts[m.provider] = (providerCounts[m.provider] ?? 0) + 1;
        if (m.verification === "FREE_VERIFIED") freeVerifiedCount++;
      }
      const diagnostic = data.catalog.length === 0 ? "SYNC_NOT_RUN" : total === 0 ? "FILTER_NO_RESULTS" : "SYNC_SUCCESS";
      res.json({ items, total, totalUnfiltered: data.catalog.length, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)), providerCounts, freeVerifiedCount, diagnostic });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/models/discover-local", async (_req, res, next) => {
    try {
      const data = await loadData(repoRoot);
      const now = new Date().toISOString();
      const discovered: Record<string, number> = {};
      for (const localId of ["ollama", "opencode"] as const) {
        try {
          const models = await discoverProviderModels(localId, "");
          data.credentials[localId] = { status: "Connected", lastCheckedAt: now };
          data.catalog = [...data.catalog.filter((m) => m.provider !== localId), ...models];
          discovered[localId] = models.length;
        } catch (err) {
          data.credentials[localId] = { status: "Error", lastCheckedAt: now, lastError: (err as Error).message };
          discovered[localId] = 0;
        }
      }
      await saveData(repoRoot, data);
      res.json({ ok: true, discovered, totalCatalog: data.catalog.length });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/models/test", async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as { provider?: ProviderId; modelId?: string; prompt?: string };
      const provider = body.provider;
      const modelId = typeof body.modelId === "string" ? body.modelId.trim() : "";
      const prompt = typeof body.prompt === "string" && body.prompt.trim() ? body.prompt.trim() : "Trả lời ngắn gọn bằng tiếng Việt: 1 + 1 bằng mấy?";
      if (!provider || !modelId) {
        res.status(400).json({ error: "provider và modelId là bắt buộc." });
        return;
      }
      const data = await loadData(repoRoot);
      const entry = data.catalog.find((m) => m.provider === provider && m.id === modelId);
      if (ZERO_COST_POLICY.zeroCostMode) {
        if (entry && entry.verification !== "FREE_VERIFIED") {
          res.status(403).json({ error: `ZERO_COST_MODE đang bật: chặn model ${modelId} (trạng thái ${entry.verification}).` });
          return;
        }
        if (!entry && provider !== "ollama") {
          res.status(403).json({ error: `ZERO_COST_MODE đang bật: model ${modelId} chưa được xác minh miễn phí.` });
          return;
        }
      }
      const cred = data.credentials[provider];
      if (!cred?.encryptedKey && provider !== "opencode" && provider !== "ollama") {
        res.status(400).json({ error: `Provider ${provider} chưa được cấu hình API Key.` });
        return;
      }
      const apiKey = cred?.encryptedKey ? decryptSecret(cred.encryptedKey) : "";
      const started = Date.now();
      try {
        let output = "";
        if (provider === "ollama") {
          const endpoint = (cred?.baseUrl || "http://127.0.0.1:11434").replace(/\/+$/, "");
          const r = await fetchWithTimeout(`${endpoint}/api/generate`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            // qwen3.5 là thinking model: phải tắt think nếu không `response` sẽ rỗng.
            body: JSON.stringify({ model: modelId, prompt, stream: false, think: false, options: { num_predict: 300, temperature: 0.3 } }),
          }, 120_000);
          const json = (await r.json()) as Record<string, any>;
          if (!r.ok) throw new Error(json?.error || `Ollama HTTP ${r.status}`);
          output = String(json?.response ?? "").trim() || String(json?.thinking ?? "").trim();
          if (!output) throw new Error("Ollama trả nội dung rỗng (kiểm tra think/thinking)");
        } else if (provider === "openrouter" || provider === "302ai" || provider === "openai-compatible") {
          const base = provider === "openrouter" ? "https://openrouter.ai/api/v1" : provider === "302ai" ? "https://api.302.ai/v1" : (cred?.baseUrl ?? "").replace(/\/+$/, "");
          const r = await fetchWithTimeout(`${base}/chat/completions`, {
            method: "POST",
            headers: { "content-type": "application/json", Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ model: modelId, messages: [{ role: "user", content: prompt }], max_tokens: 120 }),
          }, 20_000);
          const json = (await r.json()) as Record<string, any>;
          if (!r.ok) throw new Error(json?.error?.message || `HTTP ${r.status}`);
          output = String(json?.choices?.[0]?.message?.content ?? "");
        } else if (provider === "gemini") {
          const r = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }, 20_000);
          const json = (await r.json()) as Record<string, any>;
          if (!r.ok) throw new Error(json?.error?.message || `HTTP ${r.status}`);
          output = String(json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
        } else {
          throw new Error("Test trực tiếp chưa hỗ trợ provider này.");
        }
        const durationMs = Date.now() - started;
        data.usage.push({ id: randomBytes(6).toString("hex"), provider, modelId, task: "test_model", timestamp: new Date().toISOString(), status: "success", durationMs });
        await saveData(repoRoot, data);
        res.json({ ok: true, output, durationMs });
      } catch (err) {
        const durationMs = Date.now() - started;
        const msg = (err as Error).message;
        data.usage.push({ id: randomBytes(6).toString("hex"), provider, modelId, task: "test_model", timestamp: new Date().toISOString(), status: "error", durationMs, error: msg });
        await saveData(repoRoot, data);
        res.status(400).json({ error: msg, durationMs });
      }
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/models/router", async (_req, res, next) => {
    try {
      const data = await loadData(repoRoot);
      res.json({ router: data.router, policy: ZERO_COST_POLICY, usage: data.usage.slice(-30).reverse() });
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/models/router", async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Partial<RouterConfig>;
      const data = await loadData(repoRoot);
      data.router = {
        defaultModel: typeof body.defaultModel === "string" ? body.defaultModel : data.router.defaultModel,
        fallbackModel: typeof body.fallbackModel === "string" ? body.fallbackModel : data.router.fallbackModel,
        freeOnly: ZERO_COST_POLICY.zeroCostMode ? true : typeof body.freeOnly === "boolean" ? body.freeOnly : data.router.freeOnly,
        tasks: { ...data.router.tasks, ...(body.tasks ?? {}) },
      };
      await saveData(repoRoot, data);
      res.json({ router: data.router, policy: ZERO_COST_POLICY });
    } catch (error) {
      next(error);
    }
  });
}

export interface OpenCodeUsageDelta {
  input: number;
  output: number;
  reasoning: number;
  cacheRead: number;
  cacheWrite: number;
  total: number;
  costUsd: number;
}

export function parseOpenCodeUsageEvent(line: string): OpenCodeUsageDelta | undefined {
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
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
  const input = num(tokens.input);
  const output = num(tokens.output);
  const reasoning = num(tokens.reasoning);
  const cacheRead = num(tokens.cache?.read ?? tokens.cacheRead);
  const cacheWrite = num(tokens.cache?.write ?? tokens.cacheWrite);
  if (!(input || output || reasoning || cacheRead || cacheWrite)) return undefined;
  return {
    input,
    output,
    reasoning,
    cacheRead,
    cacheWrite,
    total: num(tokens.total) || input + output,
    costUsd: num(part.cost ?? event.cost ?? event.properties?.cost),
  };
}

/** Endpoint Ollama đang cấu hình (mặc định localhost:11434). */
export function getOllamaBaseUrl(): string {
  // Đọc đồng bộ từ file cấu hình đã lưu để pipeline dùng cùng endpoint với Models Center.
  try {
    const raw = readFileSync(dataFile(process.cwd()), "utf8") as string;
    const parsed = JSON.parse(raw) as StoredData;
    const base = parsed.credentials?.ollama?.baseUrl;
    if (typeof base === "string" && base.trim()) return base.trim().replace(/\/+$/, "");
  } catch {
    // Không có cấu hình -> dùng mặc định.
  }
  return "http://127.0.0.1:11434";
}

export async function resolveZeroCostModelForTask(repoRoot: string, task: string): Promise<CatalogModel | null> {
  const data = await loadData(repoRoot);
  const candidates = [data.router.tasks[task], data.router.defaultModel, data.router.fallbackModel].filter(Boolean);
  for (const spec of candidates) {
    const [prov, ...rest] = spec.split(":");
    const id = rest.join(":");
    const found = data.catalog.find((m) => m.provider === prov && m.id === id && m.available && m.verification === "FREE_VERIFIED");
    if (found) return found;
  }
  const localQwen = data.catalog.find((m) => m.provider === "ollama" && m.id.includes("qwen") && m.verification === "FREE_VERIFIED");
  if (localQwen) return localQwen;
  return data.catalog.find((m) => m.verification === "FREE_VERIFIED" && m.available) ?? null;
}
