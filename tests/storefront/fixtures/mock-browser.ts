import { vi } from "vitest";
import type { MockShopStore } from "~/storefront/mock/shop";

const ORIGIN = "http://localhost:4321";
const GET_ROUTES = ["catalog", "account", "account/mailboxes", "account/domains"];

/** A request to the dev mock as the storefront's client makes it: reads are GETs, everything else a same-origin POST. */
function mockRequest(route: string, options: { cookie?: string; body?: unknown; lang?: string } = {}): Request {
  const get = GET_ROUTES.includes(route) || route.startsWith("orders?");
  const headers = new Headers(options.lang ? { "Accept-Language": options.lang } : {});
  if (options.cookie) headers.set("Cookie", options.cookie);
  if (!get) {
    headers.set("Origin", ORIGIN);
    headers.set("Content-Type", route === "pay" ? "application/x-www-form-urlencoded" : "application/json");
  }
  return new Request(`${ORIGIN}/api/shop/${route}`, {
    method: get ? "GET" : "POST",
    headers,
    ...(get
      ? {}
      : {
          body:
            route === "pay"
              ? new URLSearchParams(options.body as Record<string, string>).toString()
              : JSON.stringify(options.body ?? {}),
        }),
  });
}

/**
 * Points the storefront's client (the global fetch) at a dev mock store, carrying cookies the way a browser would.
 * `send` asks the store directly, as a test does to set things up.
 */
export function mockBrowser(store: MockShopStore) {
  const jar = new Map<string, string>();
  const cookie = () => [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
  const send = async (route: string, options: { body?: unknown; lang?: string } = {}) => {
    const response = await store.fetch(route.split("?")[0]!, mockRequest(route, { ...options, cookie: cookie() }));
    for (const line of response.headers.getSetCookie()) {
      const [name, value] = line.split(";")[0]!.split("=");
      if (value) jar.set(name!, value);
      else jar.delete(name!);
    }
    return response;
  };
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) =>
    send(String(url).split("/api/shop/")[1]!, {
      body: init?.body === undefined ? undefined : JSON.parse(String(init.body)),
      lang: new Headers(init?.headers).get("Accept-Language") ?? undefined,
    }),
  );
  return { send, cookie };
}
