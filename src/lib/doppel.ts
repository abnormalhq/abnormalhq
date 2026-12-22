import { z } from "zod";
import { doppelConsole, type Lang } from "~/data/site.ts";
import { docPath } from "~/content/docs/types.ts";
import { getCopy } from "~/i18n/index.ts";
import { localePath } from "~/i18n/paths.ts";

// The console verifies the DPLK3 release manifest. Only link to versions that accept signed domain lists.
const releaseUrl = /^https:\/\/downloads\.abnormalhq\.com\/doppel\/((\d+)\.(\d+)\.\d+)\/[a-z0-9.-]+$/;
const download = z
  .object({
    id: z.enum(["worker", "mac-arm64", "linux-arm64", "linux-x64", "windows-arm64", "windows-x64"]),
    name: z.string().regex(/^doppel-[a-z0-9.-]+\.(tgz|tar\.gz)$/),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    url: z.string(),
  })
  .refine(({ id, name, url }) => {
    const match = releaseUrl.exec(url);
    if (!match || !url.endsWith(`/${name}`)) return false;
    const [, version, major, minor] = match;
    if (Number(major) === 0 && Number(minor) < 5) return false;
    return id !== "worker" || name === `doppel-worker-${version}.tgz`;
  });

const catalog = z.object({
  available: z.boolean(),
  prices: z.object({ solo: z.int().positive(), team: z.int().positive() }),
  downloads: z.array(download),
});

export type DoppelCatalog = z.infer<typeof catalog>;

/** Only the public catalog travels through the MAIL binding. Checkout and code redemption stay in the console. */
export async function readDoppelCatalog(
  source: { fetch(request: Request): Promise<Response> },
  origin: string,
): Promise<DoppelCatalog | null> {
  try {
    const response = await source.fetch(
      new Request(new URL("/api/public/doppel", origin), {
        headers: { Accept: "application/json" },
        redirect: "manual",
        // The console allows up to four seconds for the release manifest and file checks.
        signal: AbortSignal.timeout(5_000),
      }),
    );
    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }
    return catalog.safeParse(await response.json()).data ?? null;
  } catch {
    return null;
  }
}

/** The worker's API guide on the developer site. */
export const doppelGuide = (lang: Lang) => `${getCopy(lang).links.developers}guides/api-browser-workers/`;

export function doppelView(lang: Lang, data: DoppelCatalog | null) {
  const t = getCopy(lang).t.doppel;
  const format = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  return {
    t,
    guide: localePath(lang, docPath("doppel/install")),
    notice: !data ? t.unavailable : data.available ? null : t.closed,
    plans: (["solo", "team"] as const).map((id) => ({
      name: id === "solo" ? "Solo" : "Team",
      price: data ? format.format(data.prices[id] / 100) : null,
      capacity: t.capacity[id],
      label: t.checkout[id],
      href: data?.available ? `${doppelConsole}?plan=${id}` : null,
    })),
    files: (data?.downloads ?? []).map((file) => ({ ...file, label: t.platforms[file.id] })),
  };
}
