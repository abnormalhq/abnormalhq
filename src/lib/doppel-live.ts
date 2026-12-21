import { getCloudflareContext } from "@opennextjs/cloudflare";
import { readDoppelCatalog, type DoppelCatalog } from "./doppel";

export async function liveDoppelCatalog(): Promise<DoppelCatalog | null> {
  if (process.env.NODE_ENV === "development") {
    // next dev has no service bindings. A local console can supply the catalog for integration tests.
    return process.env.MAIL_ORIGIN
      ? readDoppelCatalog({ fetch: (request) => fetch(request, { cache: "no-store" }) }, process.env.MAIL_ORIGIN)
      : null;
  }
  try {
    const { env } = await getCloudflareContext({ async: true });
    const { MAIL, MAIL_ORIGIN } = env as { MAIL?: Parameters<typeof readDoppelCatalog>[0]; MAIL_ORIGIN?: string };
    return MAIL && MAIL_ORIGIN ? readDoppelCatalog(MAIL, MAIL_ORIGIN) : null;
  } catch {
    return null;
  }
}
