export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });
  const body = await res.text();
  let data: unknown;

  const contentType = res.headers.get("content-type") ?? "";
  if (body && !contentType.toLowerCase().includes("application/json")) {
    if (body.trimStart().startsWith("<")) {
      throw new Error(`Studio API ${url} returned an HTML page instead of JSON (HTTP ${res.status}). Restart the local Studio server, then reload this page.`);
    }
    throw new Error(`Studio API ${url} returned ${contentType || "an unknown content type"}, not JSON (HTTP ${res.status}).`);
  }

  try {
    data = body ? JSON.parse(body) as unknown : {};
  } catch {
    throw new Error(`Studio API ${url} returned an invalid response (HTTP ${res.status}).`);
  }

  if (!res.ok) {
    const message = data && typeof data === "object" && "error" in data
      ? String((data as { error: unknown }).error)
      : `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}
