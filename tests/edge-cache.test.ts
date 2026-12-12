import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  cacheableLivePage,
  isLivePageRequest,
  livePageCacheControl,
  livePageEdgeCacheControl,
  serveLivePage,
  type EdgeCache,
} from "~/lib/edge-cache.ts";
import openNext from "./support/open-next-worker.ts";
import { fetchSite } from "./support/site-worker.ts";

const page = (path: string, headers: Record<string, string> = {}, method = "GET") =>
  new Request(`https://abnormalhq.com${path}`, { method, headers });

const html = (init: ResponseInit = {}) =>
  new Response("<html>prices</html>", {
    status: 200,
    ...init,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
      Vary: "RSC, Accept",
      ...(init.headers as Record<string, string>),
    },
  });

/** caches.default as far as it is used: what was stored, keyed by address. */
function memoryCache() {
  const entries = new Map<string, Response>();
  const cache: EdgeCache = {
    async match(request) {
      return entries.get(request.url)?.clone();
    },
    async put(request, response) {
      entries.set(request.url, response);
    },
  };
  return { cache, entries };
}

test("only whole-page loads of the pages rendered on every request are cached", () => {
  for (const path of ["/pricing/", "/zh/pricing/", "/download/", "/zh/download/", "/pricing/?plan=a"]) {
    assert.equal(isLivePageRequest(page(path)), true, path);
  }
  for (const request of [
    page("/"),
    page("/shop/"),
    page("/md/pricing/"),
    page("/pricing/", {}, "HEAD"),
    page("/pricing/", { RSC: "1" }),
    page("/pricing/", { "Next-Router-Prefetch": "1" }),
    page("/pricing/", { "Next-Router-State-Tree": "[]" }),
    page("/pricing/", { "Next-Router-Segment-Prefetch": "/_tree" }),
    page("/pricing/?_rsc="),
    page("/pricing/?_rsc=abc"),
  ]) {
    assert.equal(isLivePageRequest(request), false, `${request.method} ${request.url} ${[...request.headers.keys()]}`);
  }
});

test("browsers revalidate a live page every time, and it varies on what decides the language", () => {
  const response = cacheableLivePage(html())!;
  assert.equal(response.headers.get("cache-control"), livePageCacheControl);
  assert.equal(response.headers.get("vary"), "RSC, Accept, Cookie, Accept-Language");
  // Anything visitor-specific, failed or not HTML is never stored.
  assert.equal(cacheableLivePage(html({ headers: { "Set-Cookie": "a=b" } })), null);
  assert.equal(cacheableLivePage(html({ status: 500 })), null);
  assert.equal(cacheableLivePage(new Response("{}", { headers: { "Content-Type": "application/json" } })), null);
});

test("the edge copy is served until it expires, and never across deployments", async () => {
  const { cache, entries } = memoryCache();
  let renders = 0;
  const render = async () => {
    renders += 1;
    return html();
  };
  const waited: Promise<unknown>[] = [];
  const options = { cache, version: "v1", waitUntil: (promise: Promise<unknown>) => void waited.push(promise) };

  const first = await serveLivePage(page("/pricing/"), render, options);
  await Promise.all(waited);
  assert.equal(await first.text(), "<html>prices</html>");
  const second = await serveLivePage(page("/pricing/"), render, options);
  assert.equal(await second.text(), "<html>prices</html>");
  assert.equal(second.headers.get("cache-control"), livePageCacheControl);
  assert.equal(renders, 1);
  assert.equal(entries.size, 1);
  assert.match([...entries.keys()][0]!, /__deployment=v1/);
  // Only the edge copy is kept for a minute; browsers revalidate, so no browser copy outlives a deployment.
  assert.equal([...entries.values()][0]!.headers.get("cache-control"), livePageEdgeCacheControl);
  assert.equal(first.headers.get("cache-control"), livePageCacheControl);

  // A new deployment renders afresh: the old HTML names files it no longer has.
  await serveLivePage(page("/pricing/"), render, { ...options, version: "v2" });
  assert.equal(renders, 2);

  // Without the version binding nothing is stored, but browsers still get the short rule.
  const uncached = await serveLivePage(page("/pricing/"), render, { cache });
  assert.equal(renders, 3);
  assert.equal(uncached.headers.get("cache-control"), livePageCacheControl);

  // A failed render passes as it is and is not stored.
  const failed = await serveLivePage(page("/download/"), async () => new Response("down", { status: 502 }), options);
  assert.equal(failed.status, 502);
  assert.equal(entries.size, 2);
});

test("a cached English page never overrides a visitor's language redirect", async () => {
  const { cache } = memoryCache();
  const path = "/pricing/?plan=monthly";
  vi.stubGlobal("caches", { default: cache });
  const render = vi.spyOn(openNext, "fetch").mockResolvedValueOnce(html());
  const first = await fetchSite(page(path));
  assert.equal(await first.text(), "<html>prices</html>");
  const match = vi.spyOn(cache, "match");

  const redirect = await fetchSite(page(path, { "Accept-Language": "zh-CN" }));
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get("location"), "/zh/pricing/?plan=monthly");
  assert.equal(redirect.headers.get("cache-control"), "private, no-store");
  assert.equal(match.mock.calls.length, 0);

  const hit = await fetchSite(page(path, { "Accept-Language": "zh-CN", Cookie: "abnormal_lang=en" }));
  assert.equal(hit.status, 200);
  assert.equal(await hit.text(), "<html>prices</html>");
  assert.equal(hit.headers.get("cache-control"), livePageCacheControl);
  assert.equal(match.mock.calls.length, 1);
  assert.equal(render.mock.calls.length, 1);
});

test("a failure to read or store a page leaves the rendered response usable", async () => {
  const unavailable = async () => {
    throw new Error("Cache unavailable");
  };
  const cache = { match: vi.fn(unavailable), put: vi.fn(unavailable) };
  const pending: Promise<unknown>[] = [];
  const response = await serveLivePage(page("/download/"), async () => html(), {
    cache,
    version: "v1",
    waitUntil: (promise) => void pending.push(promise),
  });
  assert.equal(cache.match.mock.calls.length, 1);
  assert.equal(cache.put.mock.calls.length, 1);
  assert.equal(pending.length, 1);
  await Promise.all(pending);
  assert.equal(await response.text(), "<html>prices</html>");
  assert.equal(response.headers.get("cache-control"), livePageCacheControl);
});

test("Wrangler exposes the deployment version used for live page cache keys", () => {
  assert.match(readFileSync("wrangler.jsonc", "utf8"), /"version_metadata": \{\s*"binding": "CF_VERSION_METADATA"/);
});
