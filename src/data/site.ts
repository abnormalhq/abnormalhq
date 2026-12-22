/**
 * Language-independent site configuration: public contact details and the addresses of the linked sites. Copy for both languages is in src/i18n/.
 * Only public business contact details belong here; never put secrets or other sensitive information in it.
 */

export interface Contact {
  wechat: string;
  email: string;
  telegram: string;
}

export const site = {
  /** Brand name: og:site_name and the organization and website names in the structured data. */
  name: "Abnormal",
  /**
   * Other names the brand goes by, for the organization in the structured data. "Abnormal" alone is shared with an unrelated
   * email security company, so search engines and AI answers get the names that are this service's only: the desktop app's
   * and the domain's.
   */
  alternateNames: ["Abnormal Mail", "abnormalhq"],
  url: "https://abnormalhq.com",
  /** The brand's own profiles elsewhere (schema.org sameAs): the GitHub organization the website, mail and the desktop app are built in. */
  sameAs: ["https://github.com/abnormalhq"],
  /** Only redirects to the main domain; see the redirects in next.config.ts. */
  wwwHost: "www.abnormalhq.com",
  contact: {
    wechat: "",
    email: "support@abnormalhq.com",
    telegram: "",
  } satisfies Contact,
};

export type Lang = "zh" | "en";

/**
 * Where the buyer journey happens. The storefront (shop, redeem, buyer account, guide) is part of this site since the standalone onboard site was
 * retired (src/storefront/); webmail and the status page are mail's (abnormalhq/mail), switching with the browser language rather than by path.
 * The navigation, hero, product tour and footer share these addresses.
 */
export function linksFor(lang: Lang) {
  const root = lang === "en" ? "/" : `/${lang}/`;
  return {
    shop: `${root}shop/`,
    /** Plans and prices from the live catalog (src/components/Pricing.tsx). */
    pricing: `${root}pricing/`,
    doppel: `${root}doppel/`,
    doppelPricing: `${root}doppel/pricing/`,
    doppelDownload: `${root}doppel/download/`,
    redeem: `${root}redeem/`,
    account: `${root}shop/account/`,
    /** Opens the sign-up form on the account page directly. */
    register: `${root}shop/account/?mode=register`,
    guide: `${root}guide/`,
    /** The documentation's home (src/components/DocsHome.tsx): the way in for people and for agents. */
    docs: `${root}docs/`,
    /** The help center's index (src/components/HelpCenter.tsx); its articles are /help/<slug>/. */
    help: `${root}help/`,
    /** Abnormal Mail beside other mail services (src/content/compare/). */
    compare: `${root}compare/`,
    /** The security and privacy overview (src/content/security/). */
    security: `${root}security/`,
    /** How to connect Claude to the admin console's MCP server (src/content/claude/). */
    claude: `${root}claude/`,
    /** The developer documentation on its own site (developersSite below); this site's /developers/ redirects there. */
    developers: lang === "en" ? `${developersSite}/` : `${developersSite}/${lang}/`,
    webmail: "https://webmail.abnormalhq.com/",
    /** Abnormal Mail's own page (src/components/Mail.tsx). */
    mail: `${root}mail/`,
    /** The real WebMail on a sample mailbox. */
    demo: demoUrl(lang),
    status: "https://status.abnormalhq.com",
  } as const;
}

/** Webmail's sample mailbox, separate from the sign-in page. */
export function demoUrl(lang: Lang, theme?: "light" | "dark") {
  return `https://webmail.abnormalhq.com/demo?${new URLSearchParams(theme ? { lang, theme } : { lang })}`;
}

export type LinkKey = keyof ReturnType<typeof linksFor>;

/** The developer site (abnormalhq/mail apps/developers): the management API and MCP documentation, in both languages. */
export const developersSite = "https://developers.abnormalhq.com";
export const doppelConsole = "https://console.abnormalhq.com/doppel";

/**
 * The home page's promo video (the "Watch a short video" section under the hero), one per language, rendered by the video/ directory of
 * this repository (a Remotion project) into public/video/, deployed with the site and served from the same origin; see the "Promo
 * video" section of docs/home-page.md for re-rendering. With an empty src the home page does not show the section, and the Markdown version and the
 * structured data do not mention it either; once set, the poster and the upload date must be set with it.
 */
export interface PromoVideo {
  /** Address of an MP4 (H.264 + AAC) or WebM file: a site path (starting with /) or a full URL. */
  src: string;
  /** Poster image: 16:9, the film's title card (the poster-* compositions in video/, rendered with remotion still). */
  poster: string;
  /** Upload date, YYYY-MM-DD, written into the structured data (uploadDate of the schema.org VideoObject); update it after re-rendering. */
  uploadDate: string;
  /**
   * The same film drawn in the site's dark theme, which the player shows while the page is dark. The Markdown version, the structured
   * data and the download link keep to src and poster.
   */
  dark?: { src: string; poster: string };
}

export const promoVideos: Record<Lang, PromoVideo> = {
  en: {
    src: "/video/abnormal-en.mp4",
    poster: "/video/abnormal-en.jpg",
    uploadDate: "2026-12-12",
    dark: { src: "/video/abnormal-en-dark.mp4", poster: "/video/abnormal-en-dark.jpg" },
  },
  zh: {
    src: "/video/abnormal-zh.mp4",
    poster: "/video/abnormal-zh.jpg",
    uploadDate: "2026-12-12",
    dark: { src: "/video/abnormal-zh-dark.mp4", poster: "/video/abnormal-zh-dark.jpg" },
  },
};

/**
 * The configured promo video of a language; null when src is empty, and the home page, Markdown and structured data then treat it as no video.
 * null rather than undefined means "no video": passing undefined would fall through to the functions' default parameters and read this configuration again.
 */
export function configuredVideo(lang: Lang, videos: Record<Lang, PromoVideo> = promoVideos): PromoVideo | null {
  const video = videos[lang];
  return video.src.trim() ? video : null;
}

/** Prefixes a site path with the site address, for structured data and Markdown; a full URL is returned as is. */
export function absoluteUrl(path: string): string {
  return path.startsWith("/") ? `${site.url}${path}` : path;
}

/** <source type>: MP4 and WebM are told apart by extension; other extensions get no type and are left to the browser. */
export function videoMimeType(src: string): string | undefined {
  const extension = /\.(mp4|m4v|webm|mov)(?:[?#]|$)/i.exec(src)?.[1]?.toLowerCase();
  if (!extension) return undefined;
  return { mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", mov: "video/mp4" }[extension];
}

/**
 * Download addresses for the desktop client (desktop/ in abnormalhq/mail). On release the installers are uploaded to a public R2 bucket;
 * desktop/latest/ holds the latest version under fixed file names, linked directly here; latest.json lists the version number, SHA-256 and sizes.
 * releases.json lists every version; the download page's current and past releases are generated from it (see src/lib/releases.ts).
 */
const downloadsOrigin = "https://downloads.abnormalhq.com";

/** Name of the desktop client, as its installers and Homebrew cask call it; the download page's structured data names the app with it. */
export const desktopAppName = "Abnormal Mail";

export const desktopDownloads = {
  macos: `${downloadsOrigin}/desktop/latest/Abnormal-Mail-macos-universal.dmg`,
  manifest: `${downloadsOrigin}/desktop/latest.json`,
  releases: `${downloadsOrigin}/desktop/releases.json`,
  brew: "brew install --cask abnormalhq/tap/abnormal-mail",
} as const;
