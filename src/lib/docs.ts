/**
 * Shared by the documentation's pages, the help center's articles, the security overview and the Claude connector page: their text as Markdown and as plain text.
 * The content uses the storefront copy's two markup forms, **bold** and [text](link), which are already Markdown; only site
 * links need work, since in the content they are relative to the language root (the page resolves them the same way through
 * RichText). Runs in Node as is: the tests, the Markdown routes and the structured data all use it.
 */
import { site, type Lang } from "~/data/site.ts";
import { localePath } from "~/i18n/paths.ts";
import type { DocBlock, DocSection } from "~/content/help/types.ts";
import { pages } from "./pages.ts";

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const external = (href: string) => /^(https?:|mailto:|#)/.test(href);

/** The language root that site links in the content are relative to: "/" or "/zh/". */
export function docBase(lang: Lang): string {
  return localePath(lang, "/");
}

/** Every link target in a text, as written. */
export function linkTargets(text: string): string[] {
  return [...text.matchAll(LINK)].map((match) => match[2]!);
}

const markdownByUrl = new Map(pages.map((page) => [page.url, page.markdownFile]));

/**
 * Markdown needs full addresses: (shop/account/) becomes (https://abnormalhq.com/zh/shop/account/) on a Chinese page. A page that has
 * a Markdown version is linked there, so an agent stays in text: (help/outlook/) becomes (https://abnormalhq.com/help/outlook.md).
 */
export function withAbsoluteLinks(text: string, lang: Lang): string {
  return text.replace(LINK, (link, label: string, href: string) => {
    if (external(href)) return link;
    const [, path = "", anchor = ""] = /^([^#]*)(#.*)?$/.exec(`${docBase(lang)}${href}`) ?? [];
    return `[${label}](${site.url}${markdownByUrl.get(path) ?? path}${anchor})`;
  });
}

/** The text without its markup, for structured data and search: links keep their label, bold keeps its words. */
export function plainText(text: string): string {
  return text.replace(LINK, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
}

/** Every text of a block, in order. For a command only its label is prose. */
export function blockTexts(block: DocBlock): readonly string[] {
  if ("image" in block) return [block.image.alt, block.image.caption];
  if ("code" in block) return [block.label];
  if ("p" in block) return [block.p];
  return "ol" in block ? block.ol : block.ul;
}

export function blockMarkdown(block: DocBlock, lang: Lang): string {
  if ("image" in block) {
    const { src, alt, caption } = block.image;
    return `![${alt}](${site.url}${src})\n\n${withAbsoluteLinks(caption, lang)}`;
  }
  if ("code" in block)
    return `${withAbsoluteLinks(block.label, lang)}\n\n\`\`\`${block.language ?? "sh"}\n${block.code}\n\`\`\``;
  if ("p" in block) return withAbsoluteLinks(block.p, lang);
  if ("ol" in block) return block.ol.map((item, index) => `${index + 1}. ${withAbsoluteLinks(item, lang)}`).join("\n");
  return block.ul.map((item) => `- ${withAbsoluteLinks(item, lang)}`).join("\n");
}

/** The sections as Markdown parts (second-level headings and their blocks), to join with blank lines. */
export function sectionsMarkdown(sections: readonly DocSection[], lang: Lang): string[] {
  return sections.flatMap((section) => [
    `## ${section.title}`,
    ...section.blocks.map((block) => blockMarkdown(block, lang)),
  ]);
}

/**
 * The anchor of a section on its page: sections are numbered, so the anchor does not depend on the language. A section with
 * a fixed anchor (DocSection.anchor) keeps that one wherever it now sits.
 */
export function sectionId(index: number, section?: DocSection): string {
  return section?.anchor || `section-${index + 1}`;
}
