/**
 * The documentation's own pages (/docs/…): the way in for people and for agents. The help articles, the Claude connector guide and the
 * security overview keep their addresses and are shown in the same frame (src/app/[locale]/(docs)/layout.tsx).
 * This file is imported by src/lib/pages.ts (and through it by next.config.ts), so it must stay free of runtime side effects.
 */
import type { ReviewedContent } from "~/content/help/types.ts";

/** The pages about Doppel: its overview, then the pages under it. */
export const doppelSlugs = [
  "doppel",
  "doppel/install",
  "doppel/identities",
  "doppel/tasks",
  "doppel/agents",
  "doppel/license",
  "doppel/troubleshooting",
] as const;
export type DoppelSlug = (typeof doppelSlugs)[number];
/** The pages under /docs/ beside its home, in the order the sidebar and llms.txt list them. */
export const docSlugs = ["start", "agents", ...doppelSlugs] as const;
export type DocSlug = (typeof docSlugs)[number];

/** The page path of a documentation page, without the language prefix. */
export function docPath(slug: DocSlug): `/docs/${DocSlug}/` {
  return `/docs/${slug}/`;
}

/** The page a documentation page belongs under: the Doppel overview for the pages after it. */
export function docParent(slug: DocSlug): "doppel" | undefined {
  return slug.startsWith("doppel/") ? "doppel" : undefined;
}

/** A documentation page: written like the help articles, with the date its statements were last checked. */
export interface DocPage extends ReviewedContent {
  /** Its short name in the sidebar and the breadcrumb. */
  navLabel: string;
  /** Extra words the search matches. */
  keywords: readonly string[];
}

/** A link on the documentation's home. `href` is written as in the articles: a site path relative to the language root, or a full address. */
export interface DocLink {
  title: string;
  body: string;
  href: string;
}

interface DocsHomeContent {
  title: string;
  summary: string;
  /** Before the address of the start page that an agent reads first. */
  teach: string;
  how: { title: string; items: readonly { art: "mail" | "browser" | "agent"; title: string; body: string }[] };
  setup: {
    title: string;
    body: string;
    /** One tab each: a prompt for any agent, then a command per way to connect. `note` is what the reader needs before using it. */
    tabs: readonly { id: "prompt" | "claude" | "api"; label: string; code: string; note: string }[];
  };
  explore: { title: string; items: readonly DocLink[] };
  agents: { title: string; body: string; more: string; items: readonly DocLink[] };
}

export interface DocsContent {
  home: DocsHomeContent;
  pages: Readonly<Record<DocSlug, DocPage>>;
}
