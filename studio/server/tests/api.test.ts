import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { api } from "../../src/api.ts";

describe("Studio API response handling", () => {
  it("returns decoded JSON and requests JSON responses", async () => {
    const originalFetch = globalThis.fetch;
    let accept = "";
    globalThis.fetch = async (_input, init) => {
      accept = new Headers(init?.headers).get("Accept") ?? "";
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    };
    try {
      assert.deepEqual(await api("/api/status"), { ok: true });
      assert.equal(accept, "application/json");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("explains an HTML fallback instead of exposing a JSON parser error", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response("<!DOCTYPE html><html></html>", { status: 200, headers: { "Content-Type": "text/html" } });
    try {
      await assert.rejects(api("/api/episodes"), /returned an HTML page instead of JSON/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("preserves JSON API error messages", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(JSON.stringify({ error: "Stage unavailable" }), {
      status: 409,
      headers: { "Content-Type": "application/json" },
    });
    try {
      await assert.rejects(api("/api/episodes/x/run-pipeline"), /^Error: Stage unavailable$/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
