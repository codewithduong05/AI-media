"use client";

import { useCallback, useEffect, useState } from "react";
import type { NewsItem } from "@/lib/news";

interface ResponseShape {
  categories: string[];
  items: NewsItem[];
  researchFiles: Array<{ date: string; count: number; updated: string }>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  note: string;
}

const WINDOWS = ["6h", "24h", "48h", "7 ngày"];
const PAGE_SIZES = [5, 10, 20, 50];

export default function NewsDeskPage() {
  const [data, setData] = useState<ResponseShape | null>(null);
  const [category, setCategory] = useState("all");
  const [windowValue, setWindowValue] = useState("24h");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      category,
      window: windowValue,
      page: String(page),
      pageSize: String(pageSize),
    });
    if (query) params.set("q", query);
    try {
      const res = await fetch(`/api/news?${params.toString()}`);
      const d = await res.json();
      if (d.error) throw new Error(d.error);
      setData(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setLoading(false);
    }
  }, [category, windowValue, page, pageSize, query]);

  useEffect(() => {
    void load();
  }, [load]);

  function go(next: number) {
    if (!data) return;
    setPage(Math.min(Math.max(1, next), data.totalPages));
  }

  const total = data?.total ?? 0;
  const from = total === 0 ? 0 : (data!.page - 1) * pageSize + 1;
  const to = Math.min(total, data!.page * pageSize);

  return (
    <>
      <div className="topbar">
        <div>
          <span className="tagline">News Desk</span>
          <h1>Bảng tin Việt Nam &amp; quốc tế</h1>
          <p>RSS chỉ để phát hiện tin. Nguồn đối chiếu được lấy từ hồ sơ nghiên cứu thực tế.</p>
        </div>
      </div>

      {error && <div className="card error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="card">
        <div className="row">
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Lĩnh vực">
            <option value="all">Tất cả lĩnh vực</option>
            {(data?.categories ?? []).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={windowValue} onChange={(e) => { setWindowValue(e.target.value); setPage(1); }} aria-label="Bộ lọc thời gian">
            {WINDOWS.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Tìm tiêu đề / nguồn…"
            style={{ minWidth: 200 }}
          />
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} aria-label="Số tin mỗi trang">
            {PAGE_SIZES.map((s) => <option key={s} value={s}>{s} tin/trang</option>)}
          </select>
          <div className="spacer" />
          <span className="muted small">{loading ? "Đang tải…" : `${from}–${to} / ${total}`}</span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        {(data?.items ?? []).length === 0 ? (
          <div className="empty">Không có tin trong dữ liệu hiện hữu. Hãy chạy quét tin từ Overview trước.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tiêu đề gốc / tiếng Việt</th><th>Nguồn</th><th>Lĩnh vực</th>
                  <th>UTC</th><th>Độ mới</th><th>Ảnh hưởng</th><th>Liên quan VN</th><th>Đối chiếu</th><th>Xác minh</th>
                </tr>
              </thead>
              <tbody>
                {(data?.items ?? []).map((item) => (
                  <tr key={item.id}>
                    <td style={{ maxWidth: 330 }}>
                      {item.url ? <a className="link" href={item.url} target="_blank" rel="noreferrer">{item.headline}</a> : item.headline}
                      {item.headline_vi && <div className="muted small">{item.headline_vi}</div>}
                      <div className="muted small mono">{item.id}</div>
                    </td>
                    <td>{item.source ?? "—"}{item.country && <div className="muted small">{item.country}</div>}</td>
                    <td><span className="pill blue">{item.category}</span></td>
                    <td className="small mono">{item.published_utc ?? "—"}</td>
                    <td>{item.freshness ?? "—"}</td>
                    <td>{item.impact ?? "—"}</td>
                    <td>{item.vietnam_relevance ?? "—"}</td>
                    <td className="small">{item.corroboration.length ? item.corroboration.join(", ") : <span className="muted">1 nguồn gốc</span>}</td>
                    <td>
                      <span className={`pill ${item.verification === "confirmed" ? "green" : item.verification === "disputed" ? "red" : "amber"}`}>
                        {item.verification}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="pager">
          <button className="btn small" disabled={!data || data.page <= 1} onClick={() => go(data!.page - 1)}>← Trước</button>
          <span className="small muted">
            Trang {data?.page ?? 1} / {data?.totalPages ?? 1}
          </span>
          <button className="btn small" disabled={!data || data.page >= data.totalPages} onClick={() => go(data!.page + 1)}>Sau →</button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h3>Hồ sơ nghiên cứu theo ngày</h3>
        <div className="row">
          {(data?.researchFiles ?? []).map((f) => (
            <span key={f.date} className="pill">{f.date} · {f.count} ứng viên</span>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>{data?.note}</p>
      </div>
    </>
  );
}
