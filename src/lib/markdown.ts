/**
 * Markdown for agents: the home page is generated from the UI copy, the pricing page from the copy and the live catalog, the help center from its articles (src/content/help/), the security overview and the Claude connector page from src/content/security/ and src/content/claude/, the legal pages use the MDX body, the storefront pages (redeem, guide, shop)
 * come from src/storefront/lib/markdown.ts, and llms.txt is the index of all of them.
 * The copy exists only once, in src/i18n; change the UI copy and this follows.
 */
import {
  absoluteUrl,
  configuredVideo,
  desktopDownloads,
  doppelConsole,
  developersSite,
  linksFor,
  site,
  type Lang,
  type LinkKey,
  type PromoVideo,
} from "~/data/site.ts";
import {
  helpArticle,
  helpArticles,
  helpCategoryIds,
  helpContent,
  helpPath,
  type HelpSlug,
} from "~/content/help/index.ts";
import { docPath, docsContent, docSlugs, type DocSlug } from "~/content/docs/index.ts";
import { claudeContent } from "~/content/claude/index.ts";
import { compareContent, compareRows } from "~/content/compare/index.ts";
import { securityContent } from "~/content/security/index.ts";
import { copies, langs, localePath, marketingTranslator } from "~/i18n/index.ts";
import type { LegalFrontmatter } from "~/content/legal/types.ts";
import { sectionsMarkdown, withAbsoluteLinks } from "./docs.ts";
import { contactChannels } from "./inquiry.ts";
import { markdownResponse } from "./markdown-response.ts";
import { fetchDesktopReleases, fileLabel, formatSize, releaseDate, type DesktopReleases } from "./releases.ts";
import { pageFor, pagePaths, pages } from "./pages.ts";
import { compareTranslator, compareView } from "./compare.ts";
import { doppelGuide, doppelView, type DoppelCatalog } from "./doppel.ts";
import { planRowsFor, planViews, trialText } from "./pricing.ts";
import type { ShopCatalog } from "~/storefront/index.ts";
import { storeMarkdownPaths, storeTitle } from "~/storefront/content.ts";

const absolute = (path: string) => `${site.url}${path}`;
/** linksFor gives site paths for the storefront pages; Markdown needs full addresses. */
const absoluteLinks = (lang: Lang) =>
  Object.fromEntries(Object.entries(linksFor(lang)).map(([key, href]) => [key, absoluteUrl(href)])) as Record<
    LinkKey,
    string
  >;
const paragraphs = (lines: readonly string[]) => lines.join("\n\n");
const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");

export function homeMarkdown(lang: Lang, video: PromoVideo | null = configuredVideo(lang)): string {
  const t = copies[lang];
  const links = absoluteLinks(lang);
  const email = site.contact.email;

  return `${paragraphs([
    `# ${t.meta.title}`,
    t.meta.description,
    `## ${t.products.titleLines.join(t.space)}`,
    list(t.products.items.map(({ action, link, description }) => `${description} [${action}](${links[link]})`)),
    `### ${t.products.exampleLabel}`,
    list(t.products.examples.map(({ role, mail, task }) => `**${role}** · ${mail} · ${task}`)),
    `## ${t.hero.mail.titleLines.join(t.space)}`,
    t.hero.mail.description,
    `[${t.hero.mail.buy}](${links.shop}) · [${t.hero.mail.explore}](${links.demo}) · [${t.hero.loginLink}](${links.account}) · [${t.hero.webmailLink}](${links.webmail})`,
    // The demo is a frame on the page; here it is the link to it.
    `## ${t.demo.title}`,
    `${t.demo.description} [${t.demo.label}](${links.demo})`,
    `## ${t.features.title}`,
    `${t.features.intro.join(t.space)} [${t.products.items[0]!.action}](${links.mail})`,
    `[${t.products.status}](${links.status})`,
    // Prices are live and this page is prerendered, so they are on the pricing page's own Markdown, linked here.
    `## ${t.pricing.calculator.title}`,
    `${t.pricing.intro.join(t.space)} [${t.pricing.compareLink}](${links.pricing})`,
    `### ${t.pricing.included.title}`,
    t.pricing.included.intro,
    list(t.pricing.included.items.map((item) => `${item.title}: ${item.description}`)),
    // The promo video appears only when an address is configured (promoVideos in src/data/site.ts).
    ...(video
      ? [
          `## ${t.video.title}`,
          `${t.video.description} [${t.video.label}](${absoluteUrl(video.src)})`,
          `### ${t.video.transcriptTitle}`,
          ...t.video.transcript,
        ]
      : []),
    `## ${t.start.title}`,
    list([
      ...t.start.entries.map((entry) => `[${entry.title}](${links[entry.link]}): ${entry.description}`),
      ...t.start.secondary.map((item) => `[${item.label}](${links[item.link]})`),
    ]),
    `## ${t.faq.title}`,
    ...t.faq.items.flatMap((item) => [`### ${item.question}`, item.answer]),
    `[${t.faq.help}](${links.help})`,
    `## ${t.footer.contactLabel}`,
    `${t.start.support}: [${email}](mailto:${email})`,
    // The footer's support column: the help center, the account and registering, status, security and the Claude connector.
    list(t.footer.supportLinks.map((entry) => `[${entry.label}](${links[entry.link]})`)),
    `[${t.developers.navLabel}](${links.developers})`,
    `[${t.doppel.metaTitle}](${links.doppel})`,
    list([
      `[${t.doppel.plansMetaTitle}](${links.doppelPricing})`,
      `[${t.doppel.downloadsMetaTitle}](${links.doppelDownload})`,
    ]),
    `[${t.features.compareLink}](${links.compare})`,
    `## ${t.footer.legalLabel}`,
    list(t.legalPages.map((page) => `[${page.label}](${absolute(pageFor(lang, toPagePath(page.path)).markdownFile)})`)),
  ])}\n`;
}

/** Markdown response for the download page: reads the release list on every request, called by the /md/download/ and /md/zh/download/ routes. */
export async function downloadMarkdownResponse(lang: Lang): Promise<Response> {
  return markdownResponse(pageFor(lang, "/download/"), downloadMarkdown(lang, await fetchDesktopReleases()));
}

/** Abnormal Mail's own page: what it is, the demo, its features, privacy and apps. */
export function mailMarkdown(lang: Lang): string {
  const t = copies[lang];
  const links = absoluteLinks(lang);
  const mail = t.hero.mail;

  return `${paragraphs([
    `# ${mail.metaTitle}`,
    mail.description,
    `[${mail.buy}](${links.shop}) · [${mail.explore}](${links.demo}) · [${t.hero.webmailLink}](${links.webmail})`,
    `## ${t.features.title}`,
    t.features.intro.join(t.space),
    list(t.features.items.map((item) => `${item.title}: ${item.description}`)),
    `### ${t.features.more.title}`,
    list(t.features.more.items),
    `[${t.features.compareLink}](${links.compare})`,
    `### ${t.features.privacy.title}`,
    list(t.features.privacy.items.map((item) => `${item.title}: ${item.description}`)),
    `[${t.features.privacy.action}](${links.security})`,
    `### ${t.features.platformsTitle}`,
    list(
      t.features.platforms.map(
        (platform) =>
          `[${platform.name}](${platform.link ? links[platform.link] : absolute(localePath(lang, platform.path ?? "/"))}): ${platform.description}`,
      ),
    ),
  ])}\n`;
}

export function downloadMarkdown(lang: Lang, releases: DesktopReleases | undefined): string {
  const t = copies[lang];
  const d = t.download;
  const history = releases
    ? [
        `## ${d.historyTitle}`,
        releases.previous.length > 0 ? d.historyIntro : d.historyEmpty,
        ...(releases.previous.length > 0
          ? [
              list(
                releases.previous.map((release) =>
                  [
                    `${release.version} (${releaseDate(release)})`,
                    ...release.files.map((file) => `[${fileLabel(file)}, ${formatSize(file.size)}](${file.url})`),
                    `[${d.historyChecksums}](${release.manifestUrl})`,
                  ].join(" · "),
                ),
              ),
            ]
          : []),
      ]
    : [];
  return `${paragraphs([
    `# ${d.title}`,
    d.intro,
    ...(releases
      ? [`${d.currentLabel} ${releases.current.version} · ${d.releasedLabel} ${releaseDate(releases.current)}`]
      : []),
    `## ${d.macos.name}`,
    d.macos.requirement,
    `[${d.macos.download}](${desktopDownloads.macos})`,
    `${d.macos.brewLabel}\n\n\`\`\`sh\n${desktopDownloads.brew}\n\`\`\``,
    d.macos.firstLaunch,
    `## ${d.signInTitle}`,
    d.signInSteps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    ...history,
    `[${d.checksums}](${desktopDownloads.manifest})`,
    `${d.webmailNote}${t.space}[${d.webmailLink}](${linksFor(lang).webmail})`,
  ])}\n`;
}

/**
 * Markdown of the pricing page: the plans on sale with the same values the page shows (src/lib/pricing.ts), the comparison as a table,
 * and what every mailbox gets. `catalog` is read per request by the /md/pricing/ routes (src/lib/pricing-markdown.ts); null means it
 * could not be read, and the text then says so and points at the catalog endpoint instead of listing prices.
 */
export function pricingMarkdown(lang: Lang, catalog: ShopCatalog | null): string {
  const t = copies[lang];
  const p = t.pricing;
  const links = absoluteLinks(lang);
  const plans = catalog ? planViews(catalog, lang, p, linksFor(lang).shop, marketingTranslator(lang)) : [];
  const rows = planRowsFor(plans);
  const cell = (text: string) => text.replace(/[\\|]/g, "\\$&").replace(/\s*\n\s*/g, " ");
  return `${paragraphs([
    `# ${p.title}`,
    p.pageIntro,
    ...(!catalog
      ? [`${p.errorTitle}${t.dot}${t.space}${p.errorBody}`]
      : plans.length === 0
        ? [`${p.closedTitle}${t.dot}${t.space}${p.closedBody}`]
        : [
            ...plans.flatMap((plan) => [
              `## ${plan.name}`,
              ...(plan.description ? [plan.description] : []),
              // A plan sold per mailbox: the amounts below are for one mailbox.
              ...(plan.note ? [plan.note] : []),
              list([...rows.map((row) => `${p.compare.rows[row]}${t.legal.colon}${plan.rows[row]}`)]),
              `[${plan.chooseLabel}](${absoluteUrl(plan.href)})`,
            ]),
            p.priceNote,
            ...(plans.length > 1
              ? [
                  `## ${p.compare.title}`,
                  [
                    `| ${[p.compare.feature, ...plans.map((plan) => cell(plan.name))].join(" | ")} |`,
                    `| ${["---", ...plans.map(() => "---")].join(" | ")} |`,
                    ...rows.map(
                      (row) => `| ${[p.compare.rows[row], ...plans.map((plan) => cell(plan.rows[row]))].join(" | ")} |`,
                    ),
                  ].join("\n"),
                ]
              : []),
          ]),
    // The trial is its own offer: the shop shows it even when no paid plan is on sale, and so does this page.
    ...(() => {
      const trial = catalog && trialText(catalog.trial, p.trial, marketingTranslator(lang));
      return trial ? [`## ${trial.title}`, `${trial.body} [${p.trial.action}](${links.account})`] : [];
    })(),
    `## ${p.included.title}`,
    p.included.intro,
    list(p.included.items.map((item) => `${item.title}: ${item.description}`)),
    `[${p.shopLink}](${links.shop})`,
  ])}\n`;
}

/** The documentation's home: the same parts as the page, with each tab's prompt or command under its own heading. */
export function docsHomeMarkdown(lang: Lang): string {
  const { home } = docsContent[lang];
  const entries = (items: typeof home.explore.items) =>
    list(items.map((item) => withAbsoluteLinks(`[${item.title}](${item.href}): ${item.body}`, lang)));
  return `${paragraphs([
    `# ${home.title}`,
    home.summary,
    `${home.teach} ${absolute(pageFor(lang, "/docs/start/").markdownFile)}`,
    `## ${home.how.title}`,
    list(home.how.items.map((item) => `**${item.title}**: ${item.body}`)),
    `## ${home.setup.title}`,
    home.setup.body,
    ...home.setup.tabs.flatMap((tab) => [
      `### ${tab.label}`,
      withAbsoluteLinks(tab.note, lang),
      `\`\`\`${tab.id === "prompt" ? "text" : "sh"}\n${tab.code}\n\`\`\``,
    ]),
    `## ${home.explore.title}`,
    entries(home.explore.items),
    `## ${home.agents.title}`,
    home.agents.body,
    entries(home.agents.items),
  ])}\n`;
}

/** A documentation page (src/content/docs/): its sections as written, and the date they were last checked. */
export function docMarkdown(lang: Lang, slug: DocSlug): string {
  const t = copies[lang];
  const page = docsContent[lang].pages[slug];
  return `${paragraphs([
    `# ${page.title}`,
    page.summary,
    `${t.claude.reviewedLabel}${t.legal.colon}${page.reviewed}`,
    ...sectionsMarkdown(page.sections, lang),
  ])}\n`;
}

/** The help center's index: every article by topic, linking to the articles' own Markdown. */
export function helpIndexMarkdown(lang: Lang): string {
  const h = copies[lang].help;
  const { categories } = helpContent[lang];
  const articles = helpArticles(lang);
  return `${paragraphs([
    `# ${h.title}`,
    h.intro,
    ...helpCategoryIds.flatMap((category) => [
      `## ${categories[category]}`,
      list(
        articles
          .filter((article) => article.category === category)
          .map(
            (article) =>
              `[${article.title}](${absolute(pageFor(lang, helpPath(article.slug)).markdownFile)}): ${article.summary}`,
          ),
      ),
    ]),
    `## ${h.ask.title}`,
    `${h.ask.body} [${site.contact.email}](mailto:${site.contact.email})`,
  ])}\n`;
}

/** One help article: its sections as written, then the way back to the index and on to support, as on the page. */
export function helpArticleMarkdown(lang: Lang, slug: HelpSlug): string {
  const h = copies[lang].help;
  const article = helpArticle(lang, slug);
  return `${paragraphs([
    `# ${article.title}`,
    article.summary,
    ...sectionsMarkdown(article.sections, lang),
    `## ${h.wrong.title}`,
    h.wrong.body,
    list([
      `[${h.wrong.index}](${absolute(pageFor(lang, "/help/").markdownFile)})`,
      `[${h.wrong.contact}](mailto:${site.contact.email})`,
    ]),
  ])}\n`;
}

/** The security and privacy overview: its sections as written, the date they were last checked, and the way on to the policy. */
export function securityMarkdown(lang: Lang): string {
  const t = copies[lang];
  const content = securityContent[lang];
  return `${paragraphs([
    `# ${content.title}`,
    content.summary,
    `${t.security.reviewedLabel}${t.legal.colon}${content.reviewed}`,
    ...sectionsMarkdown(content.sections, lang),
    list([
      `[${t.security.policyLink}](${absolute(pageFor(lang, "/privacy/").markdownFile)})`,
      `[${t.security.helpLink}](${absolute(pageFor(lang, "/help/").markdownFile)})`,
    ]),
  ])}\n`;
}

/**
 * The comparison with other mail services: who it suits and who it does not, the table with each mark spelled out in words
 * ("Partly: with iCloud+"), how it was made and every source. Abnormal Mail's storage and trial come from the live catalog,
 * as on the HTML page.
 */
export function compareMarkdown(lang: Lang, catalog: ShopCatalog | null): string {
  const t = copies[lang];
  const content = compareContent[lang];
  const view = compareView(lang, catalog);
  const cell = (text: string) => text.replace(/[\\|]/g, "\\$&").replace(/\s*\n\s*/g, " ");
  const email = site.contact.email;
  return `${paragraphs([
    `# ${content.title}`,
    content.summary,
    `${t.compare.reviewedLabel}${t.legal.colon}${content.reviewed}`,
    `## ${content.fit.title}`,
    list(content.fit.items),
    `## ${content.notFit.title}`,
    list(view.notFit),
    `## ${content.tableTitle}`,
    content.tableCaption,
    [
      `| ${["", ...view.columns.map((column) => cell(`${column.name} (${column.plan})`))].join(" | ")} |`,
      `| ${["---", ...view.columns.map(() => "---")].join(" | ")} |`,
      ...compareRows.map(
        (row) =>
          `| ${[
            content.rows[row],
            ...view.columns.map((column) => {
              const { text, mark } = column.cells[row];
              return cell(mark ? `${content.marks[mark]}${t.legal.colon}${text}` : text);
            }),
          ].join(" | ")} |`,
      ),
    ].join("\n"),
    `## ${content.method.title}`,
    ...content.method.body,
    compareTranslator(lang).markup("method.report", { email, link: (label) => `[${label}](mailto:${email})` }),
    `## ${content.sourcesTitle}`,
    ...view.sources.map(
      (source) => `### ${source.name}\n\n${list(source.links.map((link) => `[${link.label}](${link.url})`))}`,
    ),
    content.trademarks,
    list([
      `[${t.compare.pricingLink}](${absolute(pageFor(lang, "/pricing/").markdownFile)})`,
      `[${t.compare.buy}](${absoluteUrl(linksFor(lang).shop)})`,
    ]),
  ])}\n`;
}

/** The Claude connector page: its sections as written, the date they were last checked, and the way on to the policy. */
export function claudeMarkdown(lang: Lang): string {
  const t = copies[lang];
  const content = claudeContent[lang];
  return `${paragraphs([
    `# ${content.title}`,
    content.summary,
    `${t.claude.reviewedLabel}${t.legal.colon}${content.reviewed}`,
    ...sectionsMarkdown(content.sections, lang),
    list([
      `[${t.claude.policyLink}](${absolute(pageFor(lang, "/privacy/").markdownFile)})`,
      `[${t.claude.securityLink}](${absolute(pageFor(lang, "/security/").markdownFile)})`,
    ]),
  ])}\n`;
}

/** Legal page paths in the copy are plain strings; this confirms the path really is a page in the list. */
function toPagePath(path: string) {
  const match = pagePaths.find((pagePath) => pagePath === path);
  if (!match) throw new Error(`Unknown page path: ${path}`);
  return match;
}

/** Strips the frontmatter at the top of the MDX, leaving the body. The legal documents contain no JSX, so the body is plain Markdown. */
export function stripFrontmatter(source: string): string {
  return source.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
}

export function legalMarkdown(lang: Lang, frontmatter: LegalFrontmatter, body: string): string {
  const l = copies[lang].legal;
  const contacts = contactChannels(site.contact, l.contactLabels);
  return `${paragraphs([
    `# ${frontmatter.title}`,
    frontmatter.summary,
    list([`${l.effective}: ${frontmatter.effective}`, `${l.updated}: ${frontmatter.updated}`]),
    `## ${l.highlights}`,
    list(frontmatter.highlights),
    l.highlightsNote,
    body,
    // In the HTML version this section is rendered by LegalDocument rather than in the MDX body, and the body tells readers to refer to it.
    `## ${l.contactTitle}`,
    marketingTranslator(lang)("legal.contactBody", { title: frontmatter.title }),
    contacts.length > 0
      ? list(contacts.map(({ label, value, href }) => `${label}${l.colon}${href ? `[${value}](${href})` : value}`))
      : l.contactPending,
  ])}\n`;
}

export function doppelMarkdown(lang: Lang): string {
  const t = copies[lang].doppel;
  const links = absoluteLinks(lang);
  return `${paragraphs([
    `# ${t.metaTitle}`,
    t.lead,
    `[${t.plans}](${links.doppelPricing}) · [${t.downloads}](${links.doppelDownload})`,
    `## ${t.pairing.title}`,
    t.pairing.body,
    `[${t.pairing.manage}](${doppelConsole})`,
    `[${t.pairing.action}](${links.mail})`,
    ...t.details.map((item) => `## ${item.title}\n\n${item.body}`),
    t.agent,
    `[${t.agentGuide}](${doppelGuide(lang)}#use-an-agent)`,
  ])}\n`;
}

export function doppelPricingMarkdown(lang: Lang, data: DoppelCatalog | null): string {
  const { t, plans, notice } = doppelView(lang, data);
  return `${paragraphs([
    `# ${t.plansMetaTitle}`,
    t.billing,
    notice ?? "",
    list(
      plans.map(({ name, capacity, price, label, href }) =>
        [name, capacity, price && `${price} ${t.period}`, href && `[${label}](${href})`].filter(Boolean).join(" · "),
      ),
    ),
    `[${t.activate}](${doppelConsole})`,
    `[${t.metaTitle}](${absoluteLinks(lang).doppel})`,
  ])}\n`;
}

export function doppelDownloadMarkdown(lang: Lang, data: DoppelCatalog | null): string {
  const { t, files } = doppelView(lang, data);
  return `${paragraphs([
    `# ${t.downloadsMetaTitle}`,
    t.setup,
    files.length
      ? list(files.map((file) => `[${file.label}](${file.url}) · SHA-256 \`${file.sha256}\``))
      : data
        ? t.empty
        : t.unavailable,
    `[${t.guide}](${absolute(pageFor(lang, docPath("doppel/install")).markdownFile)})`,
    `[${t.metaTitle}](${absoluteLinks(lang).doppel})`,
  ])}\n`;
}

function llmsSection(lang: Lang, heading: string): string {
  const t = copies[lang];
  const links = absoluteLinks(lang);
  return paragraphs([
    `## ${heading}`,
    list([
      `[${t.meta.title}](${absolute(pageFor(lang, "/").markdownFile)})`,
      `[${t.hero.mail.metaTitle}](${absolute(pageFor(lang, "/mail/").markdownFile)})`,
      `[${t.demo.title}](${links.demo})`,
      `[${t.pricing.metaTitle}](${absolute(pageFor(lang, "/pricing/").markdownFile)})`,
      `[${t.compare.metaTitle}](${absolute(pageFor(lang, "/compare/").markdownFile)})`,
      ...storeMarkdownPaths.map((path) => `[${storeTitle(lang, path)}](${absolute(pageFor(lang, path).markdownFile)})`),
      `[${t.docs.home}](${absolute(pageFor(lang, "/docs/").markdownFile)}): ${docsContent[lang].home.summary}`,
      ...docSlugs.map((slug) => {
        const { title, summary } = docsContent[lang].pages[slug];
        return `[${title}](${absolute(pageFor(lang, docPath(slug)).markdownFile)}): ${summary}`;
      }),
      `[${t.help.navLabel}](${absolute(pageFor(lang, "/help/").markdownFile)}): ${t.help.intro}`,
      ...helpArticles(lang).map(
        (article) =>
          `[${article.title}](${absolute(pageFor(lang, helpPath(article.slug)).markdownFile)}): ${article.summary}`,
      ),
      `[${t.security.navLabel}](${absolute(pageFor(lang, "/security/").markdownFile)})`,
      `[${t.claude.navLabel}](${absolute(pageFor(lang, "/claude/").markdownFile)})`,
      `[${t.doppel.metaTitle}](${absolute(pageFor(lang, "/doppel/").markdownFile)})`,
      `[${t.doppel.plansMetaTitle}](${absolute(pageFor(lang, "/doppel/pricing/").markdownFile)})`,
      `[${t.doppel.downloadsMetaTitle}](${absolute(pageFor(lang, "/doppel/download/").markdownFile)})`,
      `[${t.developers.navLabel}](${developersSite}/md/${lang === "en" ? "" : `${lang}/`})`,
      `[${t.download.title}](${absolute(pageFor(lang, "/download/").markdownFile)})`,
      ...t.legalPages.map((page) => `[${page.label}](${absolute(pageFor(lang, toPagePath(page.path)).markdownFile)})`),
      ...[...t.footer.productLinks, ...t.footer.supportLinks].map((item) => `[${item.label}](${links[item.link]})`),
    ]),
  ]);
}

/** Heading of each language's section in llms.txt, in that language's own name. */
const languageNames: Record<Lang, string> = { en: "English", zh: "中文" };

/** Where llms-full.txt is served (src/app/llms-full.txt/route.ts). */
const llmsFullPath = "/llms-full.txt";

/** The opening of llms.txt and llms-full.txt: the brand, then each language's description. */
const llmsIntro = () => ["# Abnormal", ...langs.map((lang) => `> ${copies[lang].meta.description}`)];

/** Format per https://llmstxt.org/. Languages are listed in the order of langs, default language (English) first. */
export function llmsTxt(): string {
  return `${paragraphs([
    ...llmsIntro(),
    `If you are an agent, read this first: ${langs.map((lang) => `[${docsContent[lang].pages.start.title}](${absolute(pageFor(lang, "/docs/start/").markdownFile)})`).join(" · ")}`,
    `The full text of every page below, in one file: [llms-full.txt](${absolute(llmsFullPath)})`,
    ...langs.map((lang) => llmsSection(lang, languageNames[lang])),
  ])}\n`;
}

/**
 * llms-full.txt: every page's Markdown in one file, in the order of llms.txt's sections (pages in the order of src/lib/pages.ts,
 * default language first), so an agent can read the whole site in one request. Each page keeps its own headings and ends with the
 * address of its HTML page. `markdownOf` gives a page's Markdown (src/lib/page-markdown.ts, with the live catalog and release list).
 */
export function llmsFullTxt(markdownOf: (page: (typeof pages)[number]) => string): string {
  return `${[
    paragraphs([...llmsIntro(), `The index of these pages is [llms.txt](${absolute("/llms.txt")}).`]),
    ...pages.map((page) => `${markdownOf(page).trimEnd()}\n\nSource: ${absolute(page.url)}`),
  ].join("\n\n---\n\n")}\n`;
}
