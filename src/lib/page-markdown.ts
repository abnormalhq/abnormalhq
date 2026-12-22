/**
 * The Markdown of any page in the list (src/lib/pages.ts), for the /md/ routes and llms-full.txt. The pricing, comparison and
 * download pages take what they show from the live catalog and the release list, which the caller reads for the request; the rest are generated
 * from the copy and content alone. Kept out of markdown.ts because the legal sources are inlined by the bundler (as text modules).
 */
import { legalFrontmatters } from "~/content/legal/frontmatter";
import { legalSources } from "~/content/legal/sources";
import { docSlugOf } from "~/content/docs";
import { helpSlugOf } from "~/content/help";
import type { Lang } from "~/data/site";
import {
  claudeMarkdown,
  compareMarkdown,
  docMarkdown,
  docsHomeMarkdown,
  doppelDownloadMarkdown,
  doppelMarkdown,
  doppelPricingMarkdown,
  downloadMarkdown,
  helpArticleMarkdown,
  helpIndexMarkdown,
  homeMarkdown,
  legalMarkdown,
  mailMarkdown,
  pricingMarkdown,
  securityMarkdown,
  stripFrontmatter,
} from "./markdown";
import type { Page } from "./pages";
import type { DoppelCatalog } from "./doppel";
import type { DesktopReleases } from "./releases";
import type { ShopCatalog } from "~/storefront";
import { storeMarkdown, storeMarkdownPaths, type StoreMarkdownPath } from "~/storefront/content";

/** Public prices and releases read when serving the request. */
export interface LiveData {
  doppel: DoppelCatalog | null;
  catalogs: Record<Lang, ShopCatalog | null>;
  releases: DesktopReleases | undefined;
}

const isStorePage = (path: string): path is StoreMarkdownPath => storeMarkdownPaths.some((store) => store === path);

/** The pages whose Markdown is read for the request, each with a route of its own under src/app/md/. */
const livePaths: readonly Page["path"][] = [
  "/download/",
  "/pricing/",
  "/compare/",
  "/doppel/pricing/",
  "/doppel/download/",
];

/** The pages whose Markdown needs no live data, prerendered by src/app/md/[[...slug]]/route.ts. */
export const isPrerendered = (page: Page) => !livePaths.includes(page.path);

export function pageMarkdown({ lang, path }: Page, live?: LiveData): string {
  if (path === "/") return homeMarkdown(lang);
  if (path === "/mail/") return mailMarkdown(lang);
  if (path === "/doppel/") return doppelMarkdown(lang);
  if (isStorePage(path)) return storeMarkdown(lang, path);
  if (path === "/docs/") return docsHomeMarkdown(lang);
  const doc = docSlugOf(path);
  if (doc) return docMarkdown(lang, doc);
  if (path === "/help/") return helpIndexMarkdown(lang);
  if (path === "/security/") return securityMarkdown(lang);
  if (path === "/claude/") return claudeMarkdown(lang);
  const article = helpSlugOf(path);
  if (article) return helpArticleMarkdown(lang, article);
  if (path === "/privacy/" || path === "/terms/")
    return legalMarkdown(lang, legalFrontmatters[lang][path], stripFrontmatter(legalSources[lang][path]));
  if (!live) throw new Error(`the Markdown of ${path} needs the live catalog and release list`);
  if (path === "/pricing/") return pricingMarkdown(lang, live.catalogs[lang]);
  if (path === "/doppel/pricing/") return doppelPricingMarkdown(lang, live.doppel);
  if (path === "/doppel/download/") return doppelDownloadMarkdown(lang, live.doppel);
  if (path === "/compare/") return compareMarkdown(lang, live.catalogs[lang]);
  return downloadMarkdown(lang, live.releases);
}
