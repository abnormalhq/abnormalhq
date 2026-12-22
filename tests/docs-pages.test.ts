import { test } from "vitest";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { docPath, docsContent, docSlugOf, docSlugs } from "~/content/docs/index.ts";
import { helpPath, helpSlugs, type DocBlock } from "~/content/help/index.ts";
import { developersSite, linksFor, site } from "~/data/site.ts";
import { copies, langs, localePath } from "~/i18n/index.ts";
import { docsIndex, docsIndexPath } from "~/lib/docs-index.ts";
import { docsNav } from "~/lib/docs-nav.ts";
import { searchDocs } from "~/lib/docs-search.ts";
import { blockTexts, linkTargets, sectionId } from "~/lib/docs.ts";
import { docMarkdown, docsHomeMarkdown, helpArticleMarkdown, llmsTxt } from "~/lib/markdown.ts";
import { markdownAddress, pageFor, pages, pageUrls } from "~/lib/pages.ts";
import { docPageStructuredData, docsHomeStructuredData } from "~/lib/structured-data.ts";

const cjk = /[㐀-鿿]/;
/** Every page shown with the documentation's sidebar. */
const framedPaths = [
  "/docs/",
  ...docSlugs.map(docPath),
  "/help/",
  ...helpSlugs.map(helpPath),
  "/claude/",
  "/security/",
] as const;
const kind = (block: DocBlock) => Object.keys(block).toSorted().join();
const pageTexts = (lang: "en" | "zh", slug: (typeof docSlugs)[number]) =>
  docsContent[lang].pages[slug].sections.flatMap((section) => section.blocks.flatMap((block) => blockTexts(block)));

test("the two languages of the documentation match section by section and link to the same places", () => {
  const { en, zh } = docsContent;
  const shape = ({ home }: typeof en) => ({
    how: home.how.items.map((item) => item.art),
    setup: home.setup.tabs.map((tab) => tab.id),
    explore: home.explore.items.map((item) => item.href.replace("/zh/", "/")),
    agents: home.agents.items.map((item) => item.href.replace("/zh/", "/")),
  });
  assert.deepEqual(shape(zh), shape(en));
  for (const slug of docSlugs) {
    const [a, b] = [en.pages[slug], zh.pages[slug]];
    assert.equal(a.reviewed, b.reviewed, slug);
    assert.deepEqual(
      b.sections.map((section) => section.blocks.map(kind)),
      a.sections.map((section) => section.blocks.map(kind)),
      slug,
    );
    const targets = (lang: "en" | "zh") =>
      pageTexts(lang, slug)
        .flatMap(linkTargets)
        .map((target) => target.replace("/zh/", "/"))
        .toSorted();
    assert.deepEqual(targets("zh"), targets("en"), slug);
    assert.doesNotMatch(JSON.stringify(a), cjk, slug);
    assert.match(b.title, cjk, slug);
  }
});

test("links inside the documentation lead to pages that exist", () => {
  for (const lang of langs) {
    const known = new Set<string>(pageUrls.map((page) => page.url));
    const { home } = docsContent[lang];
    const hrefs = [
      ...home.explore.items.map((item) => item.href),
      ...home.agents.items.map((item) => item.href),
      ...home.setup.tabs.flatMap((tab) => linkTargets(tab.note)),
      ...docSlugs.flatMap((slug) => pageTexts(lang, slug).flatMap(linkTargets)),
    ];
    for (const href of hrefs.filter((target) => !/^(https?:|mailto:)/.test(target))) {
      const [path] = `${localePath(lang, "/")}${href}`.split("#");
      // Files for agents (llms.txt, a page's .md) are served beside the pages.
      if (/\.(txt|md|xml|json)$/.test(path!)) continue;
      assert.ok(known.has(path!), `${lang} ${href}`);
      const [, anchor] = href.split("#");
      const slug = docSlugs.find((entry) => localePath(lang, docPath(entry)) === path);
      if (anchor && slug)
        assert.ok(
          docsContent[lang].pages[slug].sections.some((section) => section.anchor === anchor),
          href,
        );
    }
  }
});

test("the documentation names no mail server, port or package that is not published", () => {
  for (const lang of langs) {
    const text = JSON.stringify(docsContent[lang]);
    assert.doesNotMatch(text, /\b(?:imap|smtp|mx|caldav)\.[a-z]|\b(?:993|995|465|587)\b/i, lang);
    assert.doesNotMatch(text, /@abnormalhq\/(?:sdk|cli)/, lang);
  }
});

test("the sidebar lists every page shown in its frame once, in the page's language", () => {
  const frame = readdirSync("src/app/[locale]/(docs)", { withFileTypes: true }).filter((entry) => entry.isDirectory());
  assert.deepEqual(frame.map((entry) => entry.name).toSorted(), ["claude", "docs", "help", "security"]);
  for (const lang of langs) {
    const nav = docsNav(lang);
    const links = [...nav.top, ...nav.groups.flatMap((group) => group.links)];
    const internal = links.filter((link) => !link.external).map((link) => link.href);
    assert.deepEqual(internal.toSorted(), framedPaths.map((path) => localePath(lang, path)).toSorted(), lang);
    for (const link of links.filter((entry) => entry.external))
      assert.ok(link.href.startsWith(developersSite), link.href);
    assert.equal(linksFor(lang).docs, localePath(lang, "/docs/"));
    assert.ok(copies[lang].header.nav.some((entry) => entry.path === "/docs/"));
  }
});

test("every page's Markdown address is its own address with .md, rewritten to the version under /md/", async () => {
  assert.equal(markdownAddress("/"), "/index.md");
  assert.equal(markdownAddress("/zh/"), "/zh.md");
  assert.equal(pageFor("en", "/docs/start/").markdownFile, "/docs/start.md");
  assert.equal(pageFor("zh", "/docs/doppel/install/").markdownFile, "/zh/docs/doppel/install.md");
  assert.equal(pageFor("zh", "/help/outlook/").markdownFile, "/zh/help/outlook.md");
  assert.equal(new Set(pages.map((page) => page.markdownFile)).size, pages.length);

  const { default: config } = await import("../next.config.ts");
  const rewrites = await config("phase-production-build").rewrites!();
  const rules = Array.isArray(rewrites) ? rewrites : [...(rewrites.beforeFiles ?? []), ...(rewrites.afterFiles ?? [])];
  for (const page of pages) {
    const rule = rules.find((entry) => entry.source === page.markdownFile);
    assert.equal(rule?.destination.replace(/\/$/, ""), page.markdown.replace(/\/$/, ""), page.markdownFile);
  }
});

for (const lang of langs) {
  test(`${lang} documentation Markdown carries the whole page and leads on with .md addresses`, () => {
    const { home, pages: docs } = docsContent[lang];
    const index = docsHomeMarkdown(lang);
    assert.ok(index.startsWith(`# ${home.title}\n`));
    assert.ok(index.includes(`${site.url}${pageFor(lang, "/docs/start/").markdownFile}`));
    for (const tab of home.setup.tabs) assert.ok(index.includes(tab.code), tab.id);
    for (const slug of docSlugs) {
      const markdown = docMarkdown(lang, slug);
      assert.ok(markdown.startsWith(`# ${docs[slug].title}\n`), slug);
      for (const section of docs[slug].sections) assert.ok(markdown.includes(`## ${section.title}`), section.title);
      assert.doesNotMatch(markdown, /\]\((?!https:\/\/|mailto:)/, slug);
    }
    // An agent that follows a link from one page's Markdown gets Markdown again.
    assert.doesNotMatch(
      helpArticleMarkdown(lang, "getting-started"),
      /\]\(https:\/\/abnormalhq\.com\/(?:zh\/)?help\/[^)]*\/\)/,
    );
  });

  test(`${lang} documentation pages are in llms.txt and describe their place on the site`, () => {
    for (const slug of docSlugs) {
      const page = docsContent[lang].pages[slug];
      const { url, markdownFile } = pageFor(lang, docPath(slug));
      assert.ok(llmsTxt().includes(`[${page.title}](${site.url}${markdownFile})`), slug);
      assert.ok(JSON.stringify(docPageStructuredData(lang, slug)).includes(`${site.url}${url}`), slug);
      assert.equal(docSlugOf(docPath(slug)), slug);
    }
    assert.ok(JSON.stringify(docsHomeStructuredData(lang)).includes(`${site.url}${localePath(lang, "/docs/")}`));
  });

  test(`${lang} search index covers every page and its sections`, () => {
    const index = docsIndex(lang);
    assert.equal(docsIndexPath(lang), `/search-index/${lang}.json`);
    const hrefs = index.map((entry) => entry.href);
    assert.equal(new Set(hrefs).size, hrefs.length);
    for (const path of framedPaths) assert.ok(hrefs.includes(localePath(lang, path)), path);
    for (const slug of docSlugs) {
      for (const [at, section] of docsContent[lang].pages[slug].sections.entries())
        assert.ok(hrefs.includes(`${localePath(lang, docPath(slug))}#${sectionId(at, section)}`), section.title);
    }
  });
}

test("the search finds pages by title first, then sections by their text, and nothing for a word no page has", () => {
  const en = docsIndex("en");
  assert.equal(searchDocs(en, "outlook")[0]?.href, "/help/outlook/");
  assert.equal(searchDocs(en, "claude connector")[0]?.href, "/claude/");
  assert.equal(searchDocs(en, "install doppel")[0]?.href, "/docs/doppel/install/");
  assert.ok(searchDocs(en, "api key").some((entry) => entry.href.startsWith("/docs/")));
  assert.equal(searchDocs(docsIndex("zh"), "outlook")[0]?.href, "/zh/help/outlook/");
  assert.ok(searchDocs(docsIndex("zh"), "连接器").length > 0);
  assert.deepEqual(searchDocs(en, "   "), []);
  assert.deepEqual(searchDocs(en, "outlook zzzz"), []);
});
