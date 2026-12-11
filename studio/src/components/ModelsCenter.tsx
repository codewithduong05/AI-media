import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Cpu, KeyRound, RefreshCw, Search, ShieldAlert, Trash2, XCircle } from "lucide-react";
import { api } from "../api";
import { Card } from "./ui";

interface ProviderInfo {
  id: string;
  name: string;
  baseUrl?: string;
  status: "Connected" | "Disconnected" | "Invalid Key" | "Error";
  maskedKey?: string;
  modelCount: number;
  lastCheckedAt?: string;
  lastError?: string;
}

interface CatalogModel {
  id: string;
  name: string;
  provider: string;
  verification: "FREE_VERIFIED" | "PAID" | "UNKNOWN" | "UNAVAILABLE" | "ERROR";
  verificationReason: string;
  capabilities: string[];
  contextWindow?: number;
  pricing?: { prompt: string; completion: string };
}

interface RouterConfig {
  defaultModel: string;
  fallbackModel: string;
  freeOnly: boolean;
  tasks: Record<string, string>;
}

const TASK_LABELS: Record<string, string> = {
  idea_research: "AI Idea Research",
  topic_analysis: "Phân tích chủ đề",
  script_generation: "Viết kịch bản",
  script_rewrite: "Viết lại kịch bản",
  storyboard_generation: "Tạo Storyboard",
  seo_title_desc: "SEO Title & Mô tả",
  seo_tags: "SEO Tags",
  image_generation: "Tạo hình ảnh",
};

export function ModelsCenter({ notify }: { notify: (message: string, error?: boolean) => void }) {
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [baseUrlInput, setBaseUrlInput] = useState("");
  const [busyProvider, setBusyProvider] = useState<string | null>(null);

  const [models, setModels] = useState<CatalogModel[]>([]);
  const [total, setTotal] = useState(0);
  const [totalUnfiltered, setTotalUnfiltered] = useState(0);
  const [freeVerifiedCount, setFreeVerifiedCount] = useState(0);
  const [diagnostic, setDiagnostic] = useState("SYNC_NOT_RUN");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("");
  const [capabilityFilter, setCapabilityFilter] = useState("");
  const [freeOnly, setFreeOnly] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [discoveringLocal, setDiscoveringLocal] = useState(false);
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ model: string; ok: boolean; text: string; durationMs?: number } | null>(null);

  const [router, setRouter] = useState<RouterConfig>({ defaultModel: "", fallbackModel: "", freeOnly: true, tasks: {} });

  const loadProvidersAndRouter = useCallback(async () => {
    try {
      const [pRes, rRes] = await Promise.all([
        api<{ providers: ProviderInfo[] }>("/api/models/providers"),
        api<{ router: RouterConfig }>("/api/models/router"),
      ]);
      setProviders(pRes.providers);
      setRouter(rRes.router);
    } catch (err) {
      notify((err as Error).message, true);
    }
  }, [notify]);

  const loadCatalog = useCallback(async (targetPage = page) => {
    setLoadingCatalog(true);
    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: "15",
        freeOnly: String(freeOnly),
      });
      if (search.trim()) params.set("search", search.trim());
      if (providerFilter) params.set("provider", providerFilter);
      if (capabilityFilter) params.set("capability", capabilityFilter);
      const res = await api<{ items: CatalogModel[]; total: number; totalUnfiltered?: number; freeVerifiedCount?: number; diagnostic?: string; page: number; totalPages: number }>(`/api/models/catalog?${params.toString()}`);
      setModels(res.items);
      setTotal(res.total);
      setTotalUnfiltered(res.totalUnfiltered ?? res.total);
      setFreeVerifiedCount(res.freeVerifiedCount ?? 0);
      setDiagnostic(res.diagnostic ?? "SYNC_SUCCESS");
      setPage(res.page);
      setTotalPages(res.totalPages);
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setLoadingCatalog(false);
    }
  }, [page, freeOnly, search, providerFilter, capabilityFilter, notify]);

  useEffect(() => {
    void loadProvidersAndRouter();
  }, [loadProvidersAndRouter]);

  useEffect(() => {
    void loadCatalog(1);
  }, [freeOnly, providerFilter, capabilityFilter]);

  const handleConnect = async (id: string) => {
    setBusyProvider(id);
    try {
      await api(`/api/models/providers/${id}/connect`, {
        method: "POST",
        body: JSON.stringify({ apiKey: apiKeyInput, baseUrl: baseUrlInput || undefined }),
      });
      notify(`Đã kết nối ${id} và tải danh sách model.`);
      setEditingProvider(null);
      setApiKeyInput("");
      await loadProvidersAndRouter();
      await loadCatalog(1);
    } catch (err) {
      notify((err as Error).message, true);
      await loadProvidersAndRouter();
    } finally {
      setBusyProvider(null);
    }
  };

  const handleRefresh = async (id: string) => {
    setBusyProvider(id);
    try {
      await api(`/api/models/providers/${id}/refresh`, { method: "POST" });
      notify(`Đã làm mới danh sách model từ ${id}.`);
      await loadProvidersAndRouter();
      await loadCatalog(page);
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setBusyProvider(null);
    }
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm(`Xóa API key và danh sách model của ${id}?`)) return;
    setBusyProvider(id);
    try {
      await api(`/api/models/providers/${id}`, { method: "DELETE" });
      notify(`Đã ngắt kết nối ${id}.`);
      await loadProvidersAndRouter();
      await loadCatalog(1);
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setBusyProvider(null);
    }
  };

  const handleDiscoverLocal = async () => {
    setDiscoveringLocal(true);
    try {
      const res = await api<{ discovered: Record<string, number>; totalCatalog: number }>("/api/models/discover-local", { method: "POST" });
      notify(`Đã quét Local: Ollama (${res.discovered.ollama ?? 0}), OpenCode (${res.discovered.opencode ?? 0}).`);
      await loadProvidersAndRouter();
      await loadCatalog(1);
    } catch (err) {
      notify((err as Error).message, true);
    } finally {
      setDiscoveringLocal(false);
    }
  };

  const handleTestModel = async (provider: string, modelId: string) => {
    const key = `${provider}:${modelId}`;
    setTestingKey(key);
    try {
      const res = await api<{ ok: boolean; output: string; durationMs: number }>("/api/models/test", {
        method: "POST",
        body: JSON.stringify({ provider, modelId }),
      });
      setTestResult({ model: key, ok: true, text: res.output, durationMs: res.durationMs });
      notify(`Model ${modelId} phản hồi thành công (${res.durationMs}ms).`);
    } catch (err) {
      const msg = (err as Error).message;
      setTestResult({ model: key, ok: false, text: msg });
      notify(msg, true);
    } finally {
      setTestingKey(null);
    }
  };

  const saveRouter = async (next: RouterConfig) => {
    setRouter(next);
    try {
      await api("/api/models/router", { method: "PUT", body: JSON.stringify(next) });
      notify("Đã lưu cấu hình Model Router.");
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  return (
    <div className="settings-stack" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <h2 style={{ margin: 0, fontSize: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <KeyRound size={16} /> Nhà cung cấp AI (Providers)
            <span style={{ fontSize: "0.72rem", padding: "0.15rem 0.5rem", borderRadius: "99px", background: "rgba(45,212,191,0.15)", color: "#2dd4bf" }}>
              ZERO COST MODE: BẬT (0 USD)
            </span>
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <button className="btn-primary" disabled={discoveringLocal} onClick={() => void handleDiscoverLocal()}>
              {discoveringLocal ? "Đang quét..." : "Quét Local (Ollama + OpenCode)"}
            </button>
            <small style={{ color: "var(--muted)" }}>Key mã hóa AES-256-GCM</small>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.75rem" }}>
          {providers.map((p) => (
            <div key={p.id} style={{ border: "1px solid var(--border)", borderRadius: "8px", padding: "0.75rem", background: "var(--surface-2, rgba(255,255,255,0.02))" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{p.name}</strong>
                <span style={{ fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: "0.25rem", color: p.status === "Connected" ? "var(--accent, #2dd4bf)" : p.status === "Disconnected" ? "var(--muted)" : "#f87171" }}>
                  {p.status === "Connected" ? <CheckCircle2 size={13} /> : p.status === "Disconnected" ? null : <XCircle size={13} />}
                  {p.status}
                </span>
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: "0.35rem" }}>
                {p.maskedKey ? `Key: ${p.maskedKey} · ` : ""}Models: {p.modelCount}
              </div>
              {p.lastError && <div style={{ fontSize: "0.75rem", color: "#f87171", marginTop: "0.25rem" }}>{p.lastError}</div>}

              {editingProvider === p.id ? (
                <div style={{ marginTop: "0.6rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {p.id === "openai-compatible" && (
                    <input
                      type="url"
                      placeholder="Base URL (vd: https://api.openai.com/v1)"
                      value={baseUrlInput}
                      onChange={(e) => setBaseUrlInput(e.target.value)}
                      style={{ padding: "0.4rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
                    />
                  )}
                  {p.id !== "opencode" && p.id !== "ollama" && (
                    <input
                      type="password"
                      placeholder="Nhập API Key..."
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      style={{ padding: "0.4rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
                    />
                  )}
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button className="btn-primary" disabled={busyProvider === p.id} onClick={() => void handleConnect(p.id)}>
                      {busyProvider === p.id ? "Đang kiểm tra..." : "Lưu & Test"}
                    </button>
                    <button className="btn-secondary" onClick={() => setEditingProvider(null)}>Hủy</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.6rem", flexWrap: "wrap" }}>
                  <button className="btn-secondary" onClick={() => { setEditingProvider(p.id); setBaseUrlInput(p.baseUrl ?? ""); setApiKeyInput(""); }}>
                    {p.status === "Connected" ? "Đổi Key" : "Kết nối"}
                  </button>
                  {p.status === "Connected" && (
                    <button className="btn-secondary" disabled={busyProvider === p.id} onClick={() => void handleRefresh(p.id)} title="Làm mới danh sách model">
                      <RefreshCw size={13} />
                    </button>
                  )}
                  {p.status !== "Disconnected" && (
                    <button className="btn-secondary" disabled={busyProvider === p.id} onClick={() => void handleRemove(p.id)} title="Xóa provider">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <h2 style={{ margin: 0, fontSize: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Cpu size={16} /> Model Catalog ({total}/{totalUnfiltered} models · {freeVerifiedCount} Free verified)
          </h2>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "6px", padding: "0 0.5rem" }}>
              <Search size={14} />
              <input
                type="text"
                placeholder="Tìm model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void loadCatalog(1); }}
                style={{ border: "none", background: "transparent", padding: "0.35rem", color: "var(--text)", outline: "none" }}
              />
            </div>
            <select value={providerFilter} onChange={(e) => setProviderFilter(e.target.value)} style={{ padding: "0.35rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}>
              <option value="">Tất cả provider</option>
              {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select value={capabilityFilter} onChange={(e) => setCapabilityFilter(e.target.value)} style={{ padding: "0.35rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}>
              <option value="">Tất cả khả năng</option>
              <option value="Text">Text</option>
              <option value="Vision">Vision</option>
              <option value="Reasoning">Reasoning</option>
              <option value="Embedding">Embedding</option>
            </select>
            <button className={freeOnly ? "btn-primary" : "btn-secondary"} onClick={() => setFreeOnly(!freeOnly)}>
              {freeOnly ? "Đang lọc: FREE_VERIFIED" : "Chỉ hiện model Free"}
            </button>
            <button className="btn-secondary" onClick={() => void loadCatalog(1)}>Tìm</button>
          </div>
        </div>

        {testResult && (
          <div style={{ marginBottom: "0.75rem", padding: "0.65rem", borderRadius: "6px", border: "1px solid var(--border)", background: testResult.ok ? "rgba(45,212,191,0.08)" : "rgba(248,113,113,0.08)", fontSize: "0.84rem" }}>
            <strong>Test {testResult.model}{testResult.durationMs ? ` (${testResult.durationMs}ms)` : ""}:</strong>{" "}
            <span>{testResult.text}</span>
          </div>
        )}

        {loadingCatalog ? (
          <p style={{ color: "var(--muted)" }}>Đang tải danh sách model…</p>
        ) : models.length === 0 ? (
          <div style={{ color: "var(--muted)", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <span>
              {diagnostic === "FILTER_NO_RESULTS"
                ? `Không có model nào khớp bộ lọc (có ${totalUnfiltered} model trong catalog).`
                : "Chưa có model nào được đồng bộ. Nhấn \"Quét Local (Ollama + OpenCode)\" hoặc kết nối provider ở trên."}
            </span>
            {diagnostic === "FILTER_NO_RESULTS" && (
              <button className="btn-secondary" onClick={() => { setSearch(""); setProviderFilter(""); setCapabilityFilter(""); setFreeOnly(false); }}>
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left", color: "var(--muted)" }}>
                  <th style={{ padding: "0.45rem" }}>Model</th>
                  <th style={{ padding: "0.45rem" }}>Provider</th>
                  <th style={{ padding: "0.45rem" }}>Xác minh</th>
                  <th style={{ padding: "0.45rem" }}>Khả năng</th>
                  <th style={{ padding: "0.45rem" }}>Context</th>
                  <th style={{ padding: "0.45rem" }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {models.map((m) => (
                  <tr key={`${m.provider}:${m.id}`} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "0.45rem" }}>
                      <div><strong>{m.name}</strong></div>
                      <small style={{ color: "var(--muted)" }}>{m.id}</small>
                    </td>
                    <td style={{ padding: "0.45rem" }}>{m.provider}</td>
                    <td style={{ padding: "0.45rem" }} title={m.verificationReason}>
                      <span style={{
                        padding: "0.15rem 0.45rem",
                        borderRadius: "4px",
                        fontSize: "0.72rem",
                        background: m.verification === "FREE_VERIFIED" ? "rgba(45,212,191,0.15)" : m.verification === "PAID" ? "rgba(250,204,21,0.15)" : "rgba(148,163,184,0.15)",
                        color: m.verification === "FREE_VERIFIED" ? "#2dd4bf" : m.verification === "PAID" ? "#facc15" : "var(--muted)",
                      }}>
                        {m.verification}
                      </span>
                    </td>
                    <td style={{ padding: "0.45rem" }}>{m.capabilities.join(", ")}</td>
                    <td style={{ padding: "0.45rem" }}>{m.contextWindow ? m.contextWindow.toLocaleString() : "—"}</td>
                    <td style={{ padding: "0.45rem", display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      {m.provider !== "opencode" && <button className="btn-secondary" disabled={testingKey === `${m.provider}:${m.id}`} onClick={() => void handleTestModel(m.provider, m.id)} title={m.provider === "opencode" ? "OpenCode chỉ test qua chạy pipeline" : undefined}>
                        {testingKey === `${m.provider}:${m.id}` ? "Testing..." : "Test"}
                      </button>}
                      <button className="btn-secondary" onClick={() => void saveRouter({ ...router, defaultModel: `${m.provider}:${m.id}` })}>
                        Đặt mặc định
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem" }}>
          <small style={{ color: "var(--muted)" }}>Trang {page} / {totalPages}</small>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button className="btn-secondary" disabled={page <= 1} onClick={() => void loadCatalog(page - 1)}>Trang trước</button>
            <button className="btn-secondary" disabled={page >= totalPages} onClick={() => void loadCatalog(page + 1)}>Trang sau</button>
          </div>
        </div>
      </Card>

      <Card>
        <h2 style={{ margin: "0 0 0.75rem 0", fontSize: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ShieldAlert size={16} /> Model Router theo tác vụ
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.75rem" }}>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Model mặc định</label>
            <input
              type="text"
              value={router.defaultModel}
              placeholder="provider:model-id"
              onChange={(e) => setRouter({ ...router, defaultModel: e.target.value })}
              onBlur={() => void saveRouter(router)}
              style={{ width: "100%", padding: "0.4rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
            />
          </div>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--muted)" }}>Fallback model</label>
            <input
              type="text"
              value={router.fallbackModel}
              placeholder="provider:model-id"
              onChange={(e) => setRouter({ ...router, fallbackModel: e.target.value })}
              onBlur={() => void saveRouter(router)}
              style={{ width: "100%", padding: "0.4rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
            />
          </div>
          {Object.entries(TASK_LABELS).map(([key, label]) => (
            <div key={key}>
              <label style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{label}</label>
              <input
                type="text"
                value={router.tasks[key] ?? ""}
                placeholder={router.defaultModel || "Dùng mặc định"}
                onChange={(e) => setRouter({ ...router, tasks: { ...router.tasks, [key]: e.target.value } })}
                onBlur={() => void saveRouter(router)}
                style={{ width: "100%", padding: "0.4rem", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--bg)", color: "var(--text)" }}
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
