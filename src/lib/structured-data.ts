/**
 * schema.org structured data (JSON-LD), helping search engines and AI recognize the brand, the website and the page content.
 * Each page emits one @graph: the organization and website are the same on every page and reference each other by @id; the home page adds the FAQ, legal pages add breadcrumbs and revision dates.
 * Everything comes from the UI copy and frontmatter; nothing that is not visible on the page is written.
 */
import { docParent, docPath, docsContent, docSlugs, type DocSlug } from "~/content/docs/index.ts";
import { helpArticles, helpPath, type HelpArticle } from "~/content/help/index.ts";
import type { LegalFrontmatter } from "~/content/legal/types.ts";
import { claudeContent } from "~/content/claude/index.ts";
import { compareReviewed } from "~/content/compare/index.ts";
import { securityContent } from "~/content/security/index.ts";
import {
  absoluteUrl,
  configuredVideo,
  desktopAppName,
  desktopDownloads,
  site,
  type Lang,
  type PromoVideo,
} from "~/data/site.ts";
import { copies } from "~/i18n/index.ts";
import { langs, localePath } from "~/i18n/paths.ts";
import { plainText, sectionId } from "./docs.ts";
import { socialImage } from "./metadata.ts";
import type { PlanView } from "./pricing.ts";
import { releaseDate, type DesktopReleases } from "./releases.ts";
import { copy as storeCopy, shopCopy, storeTitle, type StoreMarkdownPath } from "~/storefront/content.ts";

type Node = Record<string, unknown>;

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;
const absolute = (path: string) => `${site.url}${path}`;

function organization(): Node {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: site.name,
    alternateName: site.alternateNames,
    url: `${site.url}/`,
    sameAs: site.sameAs,
    logo: { "@type": "ImageObject", url: absolute("/icon.png"), width: 512, height: 512 },
    email: site.contact.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: site.contact.email,
      availableLanguage: langs.map((lang) => copies[lang].htmlLang),
    },
  };
}

function website(lang: Lang): Node {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url: `${site.url}/`,
    description: copies[lang].meta.description,
    inLanguage: langs.map((lang) => copies[lang].htmlLang),
    publisher: { "@id": organizationId },
  };
}

function webPage(lang: Lang, path: string, name: string, description: string) {
  const url = absolute(localePath(lang, path));
  return {
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: copies[lang].htmlLang,
    isPartOf: { "@id": websiteId },
    publisher: { "@id": organizationId },
    primaryImageOfPage: { "@type": "ImageObject", url: absolute(socialImage(lang).url), width: 1200, height: 630 },
  };
}

function graph(lang: Lang, nodes: Node[]) {
  return { "@context": "https://schema.org", "@graph": [organization(), website(lang), ...nodes] };
}

function breadcrumb(lang: Lang, ...items: { name: string; url: string }[]): Node {
  const home = { name: site.name, url: absolute(localePath(lang, "/")) };
  return {
    "@type": "BreadcrumbList",
    itemListElement: [home, ...items].map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: url,
    })),
  };
}

/** The home page's promo video (only when an address is configured): name and description from the section copy, poster and upload date from the configuration. */
function videoObject(lang: Lang, pageUrl: string, video: PromoVideo): Node {
  const t = copies[lang];
  return {
    "@type": "VideoObject",
    "@id": `${pageUrl}#video`,
    name: t.video.title,
    description: t.video.description,
    contentUrl: absoluteUrl(video.src),
    thumbnailUrl: absoluteUrl(video.poster),
    uploadDate: video.uploadDate,
    // The film in words, the same text as the page's disclosure under it.
    transcript: t.video.transcript.join("\n"),
    inLanguage: t.htmlLang,
    publisher: { "@id": organizationId },
  };
}

/** Home page: organization, website, and the page itself with the FAQ; plus the video when a promo video is configured. */
export function homeStructuredData(lang: Lang, video: PromoVideo | null = configuredVideo(lang)) {
  const t = copies[lang];
  const page = webPage(lang, "/", t.meta.title, t.meta.description);
  const videoNode = video && videoObject(lang, page.url, video);
  return graph(lang, [
    {
      "@type": ["WebPage", "FAQPage"],
      ...page,
      about: { "@id": organizationId },
      ...(videoNode && { video: { "@id": videoNode["@id"] } }),
      mainEntity: t.faq.items.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
    ...(videoNode ? [videoNode] : []),
  ]);
}

/** Legal pages: effective and revision dates, plus a "Home > this page" breadcrumb. */
export function legalStructuredData(lang: Lang, path: string, frontmatter: LegalFrontmatter) {
  const page = webPage(lang, path, frontmatter.title, frontmatter.description);
  return graph(lang, [
    {
      "@type": "WebPage",
      ...page,
      datePublished: frontmatter.effective,
      dateModified: frontmatter.updated,
      breadcrumb: breadcrumb(lang, { name: frontmatter.title, url: page.url }),
    },
  ]);
}

/**
 * The pricing page: the page with a breadcrumb, and one Product with an Offer per plan that can be bought by card.
 * `plans` is what the page shows at this very render (src/lib/pricing.ts), so an offer is never a price the page does not carry.
 * A plan sold only for USDT gets no Product: schema.org's priceCurrency takes ISO 4217 codes, USDT is not one, and a
 * made-up currency would be a claim search engines cannot read. With the catalog unread or the shop closed there are none.
 */
export function pricingStructuredData(lang: Lang, plans: readonly PlanView[]) {
  const t = copies[lang];
  const page = webPage(lang, "/pricing/", t.pricing.metaTitle, t.pricing.metaDescription);
  const products = plans.flatMap(({ id, name, description, rows, offer, href }) => {
    if (!offer) return [];
    return [
      {
        "@type": "Product",
        "@id": `${page.url}#plan-${id}`,
        name,
        description: description || rows.mailboxes,
        brand: { "@id": organizationId },
        offers: {
          "@type": "Offer",
          // A plan sold per mailbox: the price is for one mailbox, stated as a unit price with how many can be bought, so the
          // offer never reads as the price of the whole plan.
          ...(offer.seats
            ? {
                priceSpecification: {
                  "@type": "UnitPriceSpecification",
                  price: offer.price,
                  priceCurrency: offer.currency,
                  unitText: offer.seats.unit,
                  referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText: offer.seats.unit },
                },
                eligibleQuantity: {
                  "@type": "QuantitativeValue",
                  minValue: offer.seats.min,
                  maxValue: offer.seats.max,
                  unitText: offer.seats.unit,
                },
              }
            : { price: offer.price, priceCurrency: offer.currency }),
          availability: "https://schema.org/InStock",
          url: absolute(href),
          seller: { "@id": organizationId },
        },
      },
    ];
  });
  return graph(lang, [
    {
      "@type": "WebPage",
      ...page,
      breadcrumb: breadcrumb(lang, { name: t.pricing.title, url: page.url }),
      ...(products.length > 0 && { mainEntity: products.map((product) => ({ "@id": product["@id"] })) }),
    },
    ...products,
  ]);
}

/** The documentation's home: a collection page with a breadcrumb, listing the documentation's own pages. */
export function docsHomeStructuredData(lang: Lang) {
  const { docs } = copies[lang];
  const page = webPage(lang, "/docs/", docs.metaTitle, docs.metaDescription);
  return graph(lang, [
    {
      "@type": "CollectionPage",
      ...page,
      breadcrumb: breadcrumb(lang, { name: docs.navLabel, url: page.url }),
      hasPart: docSlugs.map((slug) => ({
        "@type": "WebPage",
        name: docsContent[lang].pages[slug].title,
        url: absolute(localePath(lang, docPath(slug))),
      })),
    },
  ]);
}

export function docPageStructuredData(lang: Lang, slug: DocSlug) {
  const { title, summary, reviewed, navLabel } = docsContent[lang].pages[slug];
  const { groups, navLabel: docsLabel } = copies[lang].docs;
  const parent = docParent(slug);
  const page = webPage(lang, docPath(slug), title, summary);
  return graph(lang, [
    {
      "@type": "WebPage",
      ...page,
      dateModified: reviewed,
      breadcrumb: breadcrumb(
        lang,
        { name: docsLabel, url: absolute(localePath(lang, "/docs/")) },
        ...(parent ? [{ name: groups[parent], url: absolute(localePath(lang, docPath(parent))) }] : []),
        { name: slug === "doppel" ? groups.doppel : navLabel, url: page.url },
      ),
    },
  ]);
}

/** The help center's index: a collection page with a breadcrumb, listing the articles the page links to. */
export function helpIndexStructuredData(lang: Lang) {
  const t = copies[lang];
  const page = webPage(lang, "/help/", t.help.metaTitle, t.help.metaDescription);
  return graph(lang, [
    {
      "@type": "CollectionPage",
      ...page,
      breadcrumb: breadcrumb(lang, { name: t.help.navLabel, url: page.url }),
      hasPart: helpArticles(lang).map((article) => ({
        "@type": "WebPage",
        name: article.title,
        url: absolute(localePath(lang, helpPath(article.slug))),
      })),
    },
  ]);
}

/**
 * A help article: the page with a "Home > Help center > article" breadcrumb. A section marked `howTo` in the content is a
 * numbered procedure that is on the page step for step, and is described as a schema.org HowTo with those steps as plain
 * text. Sections that are lists of facts get none, and no article is marked as an FAQ: none is written as questions and answers.
 */
export function helpArticleStructuredData(lang: Lang, article: HelpArticle) {
  const t = copies[lang];
  const page = webPage(lang, helpPath(article.slug), article.title, article.summary);
  const url = page.url;
  const howTos = article.sections.flatMap((section, index) => {
    const steps = section.howTo ? section.blocks.flatMap((block) => ("ol" in block ? block.ol : [])) : [];
    return steps.length > 0
      ? [
          {
            "@type": "HowTo",
            "@id": `${url}#${sectionId(index, section)}`,
            name: section.title,
            inLanguage: t.htmlLang,
            step: steps.map((step, position) => ({
              "@type": "HowToStep",
              position: position + 1,
              text: plainText(step),
            })),
          },
        ]
      : [];
  });
  return graph(lang, [
    {
      "@type": "WebPage",
      ...page,
      breadcrumb: breadcrumb(
        lang,
        { name: t.help.navLabel, url: absolute(localePath(lang, "/help/")) },
        { name: article.title, url },
      ),
      ...(howTos.length > 0 && { mainEntity: howTos.map((howTo) => ({ "@id": howTo["@id"] })) }),
    },
    ...howTos,
  ]);
}

/** Pages whose statements and sources have an explicit review date. */
function reviewedPage(lang: Lang, section: "security" | "compare" | "claude", dateModified: string) {
  const { metaTitle, metaDescription, navLabel } = copies[lang][section];
  const page = webPage(lang, `/${section}/`, metaTitle, metaDescription);
  return graph(lang, [
    { "@type": "WebPage", ...page, dateModified, breadcrumb: breadcrumb(lang, { name: navLabel, url: page.url }) },
  ]);
}

export function securityStructuredData(lang: Lang) {
  return reviewedPage(lang, "security", securityContent[lang].reviewed);
}

export function compareStructuredData(lang: Lang) {
  return reviewedPage(lang, "compare", compareReviewed);
}

export function mailStructuredData(lang: Lang) {
  const t = copies[lang].hero.mail;
  const page = webPage(lang, "/mail/", t.metaTitle, t.description);
  return graph(lang, [{ "@type": "WebPage", ...page, breadcrumb: breadcrumb(lang, { name: "Mail", url: page.url }) }]);
}

/** Doppel's overview, or its plans or downloads page under it. */
export function doppelStructuredData(lang: Lang, path: "/doppel/" | "/doppel/pricing/" | "/doppel/download/") {
  const t = copies[lang].doppel;
  const [title, description, name] = {
    "/doppel/": [t.metaTitle, t.lead, undefined] as const,
    "/doppel/pricing/": [t.plansMetaTitle, t.billing, t.plans] as const,
    "/doppel/download/": [t.downloadsMetaTitle, t.setup, t.downloads] as const,
  }[path];
  const page = webPage(lang, path, title, description);
  const trail = [
    { name: "Doppel", url: absolute(localePath(lang, "/doppel/")) },
    ...(name ? [{ name, url: page.url }] : []),
  ];
  return graph(lang, [{ "@type": "WebPage", ...page, breadcrumb: breadcrumb(lang, ...trail) }]);
}

export function claudeStructuredData(lang: Lang) {
  return reviewedPage(lang, "claude", claudeContent[lang].reviewed);
}

/**
 * The download page: the page with a breadcrumb, and the desktop app as a SoftwareApplication with the systems and installers the
 * page offers. The version and its date come from the release list read at this render; without it they are left out, as on the
 * page. No price or rating is claimed.
 */
export function downloadStructuredData(lang: Lang, releases: DesktopReleases | undefined) {
  const t = copies[lang];
  const d = t.download;
  const page = webPage(lang, "/download/", d.metaTitle, d.metaDescription);
  const url = page.url;
  const app: Node = {
    "@type": "SoftwareApplication",
    "@id": `${url}#app`,
    name: desktopAppName,
    description: d.metaDescription,
    applicationCategory: "CommunicationApplication",
    operatingSystem: d.macos.name,
    downloadUrl: desktopDownloads.macos,
    ...(releases && { softwareVersion: releases.current.version, datePublished: releaseDate(releases.current) }),
    inLanguage: langs.map((lang) => copies[lang].htmlLang),
    publisher: { "@id": organizationId },
  };
  return graph(lang, [
    {
      "@type": "WebPage",
      ...page,
      breadcrumb: breadcrumb(lang, { name: d.navLabel, url }),
      mainEntity: { "@id": app["@id"] },
    },
    app,
  ]);
}

/** The storefront pages' title and description, the same as their metadata (src/storefront/metadata.ts). */
function storePage(lang: Lang, path: StoreMarkdownPath): { title: string; description: string } {
  if (path === "/guide/") return storeCopy[lang].guide;
  if (path === "/shop/") return { title: storeTitle(lang, path), description: shopCopy[lang].description };
  return storeCopy[lang];
}

/**
 * The numbered steps a storefront page shows, as plain text: the redeem form's four steps (label and hint, as the form shows them)
 * and the shop's three steps from paying to a mailbox. The guide is a set of topics rather than one procedure, and gets none.
 */
function storeSteps(lang: Lang, path: StoreMarkdownPath): { name: string; steps: string[] } | undefined {
  if (path === "/redeem/") {
    const { ui, steps } = storeCopy[lang];
    return {
      name: ui.formTitle,
      steps: [steps.code, steps.options, steps.accounts, steps.notify].map((step) => `${step.label}: ${step.hint}`),
    };
  }
  if (path === "/shop/") return { name: shopCopy[lang].processTitle, steps: [...shopCopy[lang].steps] };
  return undefined;
}

/**
 * A storefront page (redeem, guide, shop): the page with a "Home > page" breadcrumb, and where the page walks through numbered
 * steps, those steps as a HowTo. Plans and prices are on the pricing page's own structured data, read from the live catalog;
 * the shop page is prerendered and claims none.
 */
export function storeStructuredData(lang: Lang, path: StoreMarkdownPath) {
  const t = copies[lang];
  const { title, description } = storePage(lang, path);
  const page = webPage(lang, path, title, description);
  const url = page.url;
  const procedure = storeSteps(lang, path);
  const howTo: Node | undefined = procedure && {
    "@type": "HowTo",
    "@id": `${url}#steps`,
    name: procedure.name,
    inLanguage: t.htmlLang,
    step: procedure.steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
  };
  return graph(lang, [
    {
      "@type": "WebPage",
      ...page,
      breadcrumb: breadcrumb(lang, { name: title.replace(` · ${site.name}`, ""), url }),
      ...(howTo && { mainEntity: { "@id": howTo["@id"] } }),
    },
    ...(howTo ? [howTo] : []),
  ]);
}
