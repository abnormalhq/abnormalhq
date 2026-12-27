import { test } from "vitest";
import assert from "node:assert/strict";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Hero, MailIntro } from "~/components/Hero";
import { Doppel, DoppelIntro } from "~/components/Doppel";
import { DoppelDownload } from "~/components/DoppelDownload";
import { DoppelPricing } from "~/components/DoppelPricing";
import { doppelConsole, linksFor } from "~/data/site.ts";
import { copies, langs } from "~/i18n/index.ts";
import { readDoppelCatalog, type DoppelCatalog } from "~/lib/doppel.ts";
import { doppelDownloadMarkdown, doppelMarkdown, doppelPricingMarkdown, homeMarkdown } from "~/lib/markdown.ts";

const sha256 = "a".repeat(64);
const worker = "doppel-worker-0.5.0.tgz";
const kernel = `doppel-kernel-159.0.1.2-${sha256.slice(0, 16)}-mac-arm64.tar.gz`;
const origin = "https://downloads.abnormalhq.com/doppel/0.5.0";
const data: DoppelCatalog = {
  available: true,
  prices: { solo: 1634, team: 5730 },
  downloads: [
    { id: "worker", name: worker, sha256, url: `${origin}/${worker}` },
    { id: "mac-arm64", name: kernel, sha256, url: `${origin}/${kernel}` },
  ],
};
const render = (catalog: DoppelCatalog | null) =>
  langs.flatMap((lang) => [
    {
      lang,
      pricing: renderToStaticMarkup(createElement(DoppelPricing, { lang, catalog })),
      download: renderToStaticMarkup(createElement(DoppelDownload, { lang, catalog })),
    },
    { lang, pricing: doppelPricingMarkdown(lang, catalog), download: doppelDownloadMarkdown(lang, catalog) },
  ]);

test("the localized home shows both products, the studio's mailbox by day and the personal browser by night", () => {
  for (const lang of langs) {
    const { products, doppel } = copies[lang];
    const markup = renderToStaticMarkup(
      createElement(
        QueryClientProvider,
        { client: new QueryClient() },
        ...[Hero, MailIntro, DoppelIntro].map((part) => createElement(part, { lang, key: part.name })),
      ),
    );
    const markdown = homeMarkdown(lang);
    const links = linksFor(lang);
    for (const { link, action } of products.items) {
      assert.ok(markup.includes(`href="${links[link]}"`));
      assert.ok(markdown.includes(`[${action}](https://abnormalhq.com${links[link]})`));
    }
    for (const { role, task } of products.examples) assert.ok(markup.includes(role) && markdown.includes(task));
    assert.ok(markup.includes(products.examples[0]!.address) && markup.includes(products.examples[1]!.page));
    // The night side repeats the title over the same spot: a screen reader and the keyboard get the day side only.
    assert.equal(markup.match(/<h1\b/g)?.length, 1);
    assert.match(markup, /aria-hidden="true" inert=""/);
    const detail = renderToStaticMarkup(createElement(Doppel, { lang }));
    assert.ok(detail.includes(`href="${links.mail}"`));
    // Plans and downloads are pages, not sections to jump to.
    assert.ok(detail.includes(`href="${links.doppelPricing}"`) && detail.includes(`href="${links.doppelDownload}"`));
    assert.doesNotMatch(detail, /href="#/);
    assert.match(markdown, /24 hours|24 小时/);
    assert.match(doppelPricingMarkdown(lang, null), lang === "en" ? /Standard site access/ : /标准网站访问权限/);
    assert.match(doppelPricingMarkdown(lang, null), lang === "en" ? /current list of blocked domains/ : /当前受限域名/);
    for (const output of [detail, doppelMarkdown(lang)]) {
      assert.ok(output.includes("Doppel Worker 0.5.0"));
      assert.ok(output.includes(doppel.pairing.body));
      assert.ok(output.includes(doppelConsole));
      assert.ok(output.includes(doppel.pairing.manage));
      assert.match(output, /temporary session|临时会话/);
      assert.match(output, /10 minutes|10 分钟/);
    }
  }
});

test("Doppel reads current console prices and public files without forwarding credentials", async () => {
  let received: Request | undefined;
  const catalog = await readDoppelCatalog(
    {
      async fetch(request) {
        received = request;
        return Response.json(data);
      },
    },
    "https://console.example.org",
  );
  assert.equal(received?.url, "https://console.example.org/api/public/doppel");
  assert.equal(received?.method, "GET");
  assert.equal(received?.redirect, "manual");
  assert.equal(received?.headers.has("authorization"), false);
  assert.equal(received?.headers.has("cookie"), false);
  assert.deepEqual(catalog, data);

  for (const { pricing, download } of render(catalog)) {
    assert.ok(pricing.includes("$16.34") && pricing.includes("$57.30"));
    for (const plan of ["solo", "team"]) assert.ok(pricing.includes(`${doppelConsole}?plan=${plan}`));
    assert.ok(download.includes("/docs/doppel/install"));
    for (const file of data.downloads) assert.ok(download.includes(file.url) && download.includes(file.sha256));
  }
  for (const lang of langs) {
    for (const text of [renderToStaticMarkup(createElement(Doppel, { lang })), doppelMarkdown(lang)]) {
      assert.ok(text.includes(`${linksFor(lang).developers}guides/api-browser-workers/#use-an-agent`));
      assert.ok(text.includes("browser-tasks") && text.includes("MCP"));
    }
  }
});

test("a full release shows the Worker and all five kernels in both languages and formats", async () => {
  const version = "0.5.2";
  const root = `https://downloads.abnormalhq.com/doppel/${version}`;
  const targets = ["worker", "mac-arm64", "linux-arm64", "linux-x64", "windows-arm64", "windows-x64"] as const;
  const downloads = targets.map((id) => {
    const name =
      id === "worker"
        ? `doppel-worker-${version}.tgz`
        : `doppel-kernel-160.0.8195.45-${sha256.slice(0, 16)}-${id}.tar.gz`;
    return { id, name, sha256, url: `${root}/${name}` };
  });
  const catalog = await readDoppelCatalog({ fetch: async () => Response.json({ ...data, downloads }) }, doppelConsole);
  assert.deepEqual(catalog?.downloads, downloads);
  for (const { lang, download } of render(catalog)) {
    for (const file of downloads) {
      assert.ok(download.includes(file.url));
      assert.ok(download.includes(copies[lang].doppel.platforms[file.id]));
    }
  }
});

test("Doppel keeps downloads public while checkout is closed, and displays no stale price on errors", async () => {
  const unavailable = await readDoppelCatalog(
    { fetch: async () => new Response(null, { status: 503 }) },
    doppelConsole,
  );
  assert.equal(unavailable, null);
  for (const { pricing } of render(unavailable)) {
    assert.ok(pricing.includes(doppelConsole));
    assert.doesNotMatch(pricing, /doppel\?plan=|\$\d/);
  }
  for (const { pricing, download } of render({ ...data, available: false })) {
    assert.ok(download.includes(`${origin}/${worker}`));
    assert.doesNotMatch(pricing, /doppel\?plan=/);
  }
});

test("Doppel rejects obsolete releases, unsafe download addresses, bad digests and incorrect prices", async () => {
  const oldWorker = "doppel-worker-0.4.9.tgz";
  for (const invalid of [
    { prices: { solo: 2.5, team: 1550 } },
    { downloads: [{ ...data.downloads[0], url: `https://other.example/doppel/0.5.0/${worker}` }] },
    { downloads: [{ ...data.downloads[0], name: oldWorker, url: `${origin}/${oldWorker}` }] },
    { downloads: [{ ...data.downloads[1], url: `https://downloads.abnormalhq.com/doppel/0.4.9/${kernel}` }] },
    { downloads: [{ ...data.downloads[0], url: `${origin}/${worker}?redirect=1` }] },
    { downloads: [{ ...data.downloads[0], sha256: "bad" }] },
    { downloads: [{ ...data.downloads[1], id: "unsupported" }] },
  ]) {
    const result = await readDoppelCatalog(
      { fetch: async () => Response.json({ ...data, ...invalid }) },
      doppelConsole,
    );
    assert.equal(result, null);
  }
});
