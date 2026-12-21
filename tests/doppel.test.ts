import { test } from "vitest";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Hero } from "~/components/Hero";
import { Doppel } from "~/components/Doppel";
import { doppelConsole, linksFor } from "~/data/site.ts";
import { copies, langs } from "~/i18n/index.ts";
import { readDoppelCatalog, type DoppelCatalog } from "~/lib/doppel.ts";
import { doppelMarkdown, homeMarkdown } from "~/lib/markdown.ts";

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
    { lang, text: renderToStaticMarkup(Doppel({ lang, catalog })) },
    { lang, text: doppelMarkdown(lang, catalog) },
  ]);

test("the localized home shows both product paths and pairs a mailbox with each browser task", () => {
  for (const lang of langs) {
    const { products, doppel } = copies[lang];
    const markup = renderToStaticMarkup(Hero({ lang }));
    const markdown = homeMarkdown(lang);
    const links = linksFor(lang);
    for (const { link, action } of products.items) {
      assert.ok(markup.includes(`href="${links[link]}"`));
      assert.ok(markdown.includes(`[${action}](https://abnormalhq.com${links[link]})`));
    }
    for (const { role, address, page, task } of products.examples) {
      assert.ok(markup.includes(role) && markup.includes(address) && markup.includes(page));
      assert.ok(markdown.includes(task));
    }
    const detail = renderToStaticMarkup(Doppel({ lang, catalog: null }));
    assert.ok(detail.includes(`href="${links.mail}"`));
    assert.match(markdown, /24 hours|24 小时/);
    for (const output of [detail, doppelMarkdown(lang, null)]) {
      assert.ok(output.includes("Doppel Worker 0.5.0"));
      assert.match(output, lang === "en" ? /Standard site access/ : /标准网站访问权限/);
      assert.match(output, lang === "en" ? /current list of blocked domains/ : /当前受限域名/);
      assert.ok(output.includes(doppel.pairing.body));
      assert.ok(output.includes(`${doppelConsole}#identities`));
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

  for (const { lang, text } of render(catalog)) {
    assert.ok(text.includes("$16.34") && text.includes("$57.30"));
    for (const plan of ["solo", "team"]) assert.ok(text.includes(`${doppelConsole}?plan=${plan}`));
    assert.ok(text.includes(`${linksFor(lang).developers}guides/api-browser-workers/`));
    assert.ok(text.includes(`${linksFor(lang).developers}guides/api-browser-workers/#use-an-agent`));
    assert.ok(text.includes("browser-tasks") && text.includes("MCP"));
    for (const file of data.downloads) assert.ok(text.includes(file.url) && text.includes(file.sha256));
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
  for (const { lang, text } of render(catalog)) {
    for (const file of downloads) {
      assert.ok(text.includes(file.url));
      assert.ok(text.includes(copies[lang].doppel.platforms[file.id]));
    }
  }
});

test("Doppel keeps downloads public while checkout is closed, and displays no stale price on errors", async () => {
  const unavailable = await readDoppelCatalog(
    { fetch: async () => new Response(null, { status: 503 }) },
    doppelConsole,
  );
  assert.equal(unavailable, null);
  for (const { text } of render(unavailable)) {
    assert.ok(text.includes(doppelConsole));
    assert.doesNotMatch(text, /doppel\?plan=|\$\d/);
  }
  for (const { text } of render({ ...data, available: false })) {
    assert.ok(text.includes(`${origin}/${worker}`));
    assert.doesNotMatch(text, /doppel\?plan=/);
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
