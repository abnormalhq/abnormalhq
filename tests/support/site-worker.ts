import assert from "node:assert/strict";
import worker from "../../worker.ts";

/** Exercise the deployed entry point with local bindings, including any background cache writes. */
export async function fetchSite(
  request: Request,
  fetchAsset: (request: Request) => Promise<Response> = async () => assert.fail("Unexpected asset request"),
) {
  const pending: Promise<unknown>[] = [];
  const response = await worker.fetch(
    request,
    {
      ASSETS: { fetch: fetchAsset },
      MAIL: { fetch: async () => assert.fail("Unexpected mail request") },
      MAIL_ORIGIN: "https://console.abnormalhq.com",
      CF_VERSION_METADATA: { id: "v1" },
    },
    { waitUntil: (promise) => void pending.push(promise) },
  );
  await Promise.all(pending);
  return response;
}
