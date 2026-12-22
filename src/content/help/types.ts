/**
 * The help center's articles (/help/<slug>/) and the security overview (/security/): long-form content kept apart from the UI
 * copy in src/i18n, one file per language, both typed here. tests/help.test.ts compares the two languages block by block.
 * This file is imported by src/lib/pages.ts (and through it by next.config.ts), so it must stay free of runtime side effects
 * and of TypeScript syntax Node cannot run directly.
 *
 * Text may use the two markup forms of the storefront copy (src/components/RichText.tsx): **bold** and
 * [text](link). A link without a protocol is a site path relative to the language root: (shop/account/) is /shop/account/ on
 * the English pages and /zh/shop/account/ on the Chinese ones.
 */

/** Every article, in the order the index, the sitemap and llms.txt list them. */
export const helpSlugs = [
  "getting-started",
  "apple-mail",
  "outlook",
  "thunderbird",
  "gmail-android",
  "imap-smtp",
  "two-step-verification",
  "import-and-export",
  "labels-filters-forwarding",
  "calendar",
  "renewals",
  "discount-codes",
  "team-mailboxes",
  "own-domain",
  "delete-mailbox",
  "ai-features",
] as const;
export type HelpSlug = (typeof helpSlugs)[number];

/** The groups of the index page. */
export const helpCategoryIds = ["start", "apps", "security", "mail", "billing", "privacy"] as const;
type HelpCategoryId = (typeof helpCategoryIds)[number];

/**
 * A local illustration or screenshot, with localized alternative text and a visible caption.
 * Dimensions reserve its space before loading; srcSet is for screenshots saved at more than one resolution.
 */
export interface DocImage {
  src: `/help/images/${string}.svg` | `/screens/${string}.webp`;
  width: number;
  height: number;
  alt: string;
  caption: string;
  srcSet?: string;
  /** The same screenshot in the dark theme, shown instead while the page is dark. */
  dark?: { src: `/screens/${string}.webp`; srcSet: string };
}

export type TextBlock = { p: string } | { ol: readonly string[] } | { ul: readonly string[] };

/**
 * Paragraphs, lists, captioned images, or commands with a copy button (`label` says where to type them). `language: "text"` is for
 * words to paste, such as a prompt, which wrap instead of scrolling; without it the code is a shell command.
 */
export type DocBlock = TextBlock | { image: DocImage } | { code: string; label: string; language?: "text" };

export interface DocSection {
  title: string;
  blocks: readonly DocBlock[];
  /**
   * The section's numbered list is a procedure that does what the section title says: the page then also describes it as
   * a schema.org HowTo. Only for real step-by-step instructions, never for a list of facts.
   */
  howTo?: true;
  /**
   * The section's fixed anchor on its page, used instead of its position (section-1, section-2, …). A page whose sections were
   * shared by anchor gives them their old one when a section is inserted before them, so saved links still land on the same heading.
   */
  anchor?: string;
}

export interface HelpArticle {
  slug: HelpSlug;
  category: HelpCategoryId;
  /** The page's h1, its entry on the index and the link text in llms.txt. */
  title: string;
  /** One or two sentences: the lead under the h1, the meta description and the index entry. */
  summary: string;
  /** Extra words the index search matches, beyond title and summary: names people type that the title does not contain. */
  keywords: readonly string[];
  sections: readonly DocSection[];
}

export interface HelpContent {
  categories: Readonly<Record<HelpCategoryId, string>>;
  articles: readonly HelpArticle[];
}

/** The security overview and the Claude connector guide both record when their sources were last checked. */
export interface ReviewedContent {
  title: string;
  summary: string;
  /** YYYY-MM-DD. */
  reviewed: string;
  sections: readonly DocSection[];
}

/** The page path of an article, without the language prefix. */
export function helpPath(slug: HelpSlug): `/help/${HelpSlug}/` {
  return `/help/${slug}/`;
}
