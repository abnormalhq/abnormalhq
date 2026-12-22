import type { Lang } from "~/data/site.ts";
import { docsEn } from "./en.ts";
import { docPath, docSlugs, type DocsContent, type DocSlug } from "./types.ts";
import { docsZh } from "./zh.ts";

export { docParent, docPath, docSlugs, doppelSlugs } from "./types.ts";
export type { DocLink, DocSlug } from "./types.ts";

export const docsContent: Record<Lang, DocsContent> = { en: docsEn, zh: docsZh };

/** The slug in a page path such as /docs/start/, or undefined when the path is not a documentation page's. */
export function docSlugOf(path: string): DocSlug | undefined {
  return docSlugs.find((slug) => docPath(slug) === path);
}
