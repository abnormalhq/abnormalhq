/** The documentation's search index, one static file per language (src/app/search-index/[file]/route.ts): every page and its sections. */
import { claudeContent } from "~/content/claude/index.ts";
import { docPath, docsContent, docSlugs } from "~/content/docs/index.ts";
import { helpArticles, helpPath, type DocSection } from "~/content/help/index.ts";
import { securityContent } from "~/content/security/index.ts";
import type { Lang } from "~/data/site.ts";
import { copies } from "~/i18n/index.ts";
import { localePath } from "~/i18n/paths.ts";
import { docsNav } from "./docs-nav.ts";
import type { DocsSearchEntry } from "./docs-search.ts";
import { blockTexts, plainText, sectionId } from "./docs.ts";

export const docsIndexPath = (lang: Lang) => `/search-index/${lang}.json`;

interface Source {
  path: string;
  title: string;
  summary: string;
  keywords?: readonly string[];
  sections?: readonly DocSection[];
}

export function docsIndex(lang: Lang): DocsSearchEntry[] {
  const t = copies[lang];
  const { home, pages } = docsContent[lang];
  const sources: Source[] = [
    { path: "/docs/", title: home.title, summary: home.summary },
    ...docSlugs.map((slug) => ({ path: docPath(slug), ...pages[slug] })),
    { path: "/help/", title: t.help.navLabel, summary: t.help.intro },
    ...helpArticles(lang).map((article) => ({ path: helpPath(article.slug), ...article })),
    { path: "/claude/", ...claudeContent[lang] },
    { path: "/security/", ...securityContent[lang] },
  ];
  const guides = docsNav(lang).groups.flatMap((group) => group.links.filter((link) => link.external));
  return [
    ...sources.flatMap(({ path, title, summary, keywords = [], sections = [] }) => {
      const href = localePath(lang, path);
      return [
        { title, detail: summary, href, text: keywords.join(" ") },
        ...sections.map((section, index) => ({
          title: section.title,
          detail: title,
          href: `${href}#${sectionId(index, section)}`,
          text: section.blocks.flatMap(blockTexts).map(plainText).join(" "),
          section: true as const,
        })),
      ];
    }),
    ...guides.map(({ href, label }) => ({ title: label, detail: t.developers.navLabel, href, text: "" })),
  ];
}
