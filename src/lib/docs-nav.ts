/**
 * The documentation's sidebar: its own pages, the help center's articles by topic, the Claude connector guide, the security overview and
 * the developer site's guides. Every page shown in the frame (src/app/[locale]/(docs)/) is listed here; tests/docs-pages.test.ts checks it.
 */
import { developerGuide } from "~/content/docs/snippets.ts";
import { docPath, docsContent, doppelSlugs, type DocSlug } from "~/content/docs/index.ts";
import { helpArticles, helpCategoryIds, helpContent, helpPath } from "~/content/help/index.ts";
import type { Lang } from "~/data/site.ts";
import { copies } from "~/i18n/index.ts";
import { localePath } from "~/i18n/paths.ts";

export interface DocsNavLink {
  href: string;
  label: string;
  /** On the developer site: opens there. */
  external?: true;
}

interface DocsNavGroup {
  id: string;
  title: string;
  links: readonly DocsNavLink[];
}

export interface DocsNav {
  top: readonly (DocsNavLink & { icon: "book" | "chat" })[];
  groups: readonly DocsNavGroup[];
}

export function docsNav(lang: Lang): DocsNav {
  const t = copies[lang];
  const page = (path: string, label: string): DocsNavLink => ({ href: localePath(lang, path), label });
  const doc = (slug: DocSlug) => page(docPath(slug), docsContent[lang].pages[slug].navLabel);
  const guide = (slug: string, label: string): DocsNavLink => ({
    href: developerGuide(lang, slug),
    label,
    external: true,
  });
  const topic = (category: (typeof helpCategoryIds)[number]) =>
    helpArticles(lang)
      .filter((article) => article.category === category)
      .map((article) => page(helpPath(article.slug), article.title));
  const { groups, external } = t.docs;
  return {
    top: [
      { ...page("/docs/", t.docs.home), icon: "book" },
      { ...page("/help/", t.help.navLabel), icon: "chat" },
    ],
    groups: [
      { id: "start", title: groups.start, links: [doc("start"), ...topic("start")] },
      {
        id: "agents",
        title: groups.agents,
        links: [
          doc("agents"),
          page("/claude/", t.claude.navLabel),
          guide("mcp", external.mcp),
          guide("api-agent-mailboxes", external.mailboxes),
        ],
      },
      { id: "doppel", title: groups.doppel, links: doppelSlugs.map(doc) },
      {
        id: "build",
        title: groups.build,
        links: [guide("api", external.api), guide("api-browser-workers", external.workers)],
      },
      // The help center's first topic is part of "Get started" above.
      ...helpCategoryIds
        .filter((category) => category !== "start")
        .map((category) => ({ id: category, title: helpContent[lang].categories[category], links: topic(category) })),
      { id: "trust", title: groups.trust, links: [page("/security/", t.security.navLabel)] },
    ],
  };
}
