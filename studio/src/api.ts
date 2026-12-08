export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = await res.text();
  let data: any;
  try {
    data = body ? JSON.parse(body) : {};
  } catch {
    if (body.trimStart().startsWith("<")) {
      throw new Error(`Studio API ${url} returned an HTML page instead of JSON (HTTP ${res.status}). Restart the local Studio server, then reload this page.`);
    }
    throw new Error(`Studio API ${url} returned an invalid response (HTTP ${res.status}).`);
  }
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data as T;
}
