import { test } from "vitest";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { absoluteUrl, configuredVideo, promoVideos, site, videoMimeType, type PromoVideo } from "~/data/site.ts";
import { copies, langs } from "~/i18n/index.ts";
import { homeMarkdown } from "~/lib/markdown.ts";
import { homeStructuredData } from "~/lib/structured-data.ts";
import { formatTime } from "~/lib/time.ts";
import { copies as filmCopies } from "~/../video/src/copy.ts";

const sample: PromoVideo = {
  src: "https://downloads.abnormalhq.com/video/abnormal-2026.mp4",
  poster: "https://downloads.abnormalhq.com/video/abnormal-2026.jpg",
  uploadDate: "2026-11-08",
};
const none: PromoVideo = { src: "", poster: "", uploadDate: "" };

type Node = Record<string, unknown>;
const nodes = (data: { "@graph": Node[] }) => data["@graph"];
const ofType = (graph: Node[], type: string) => graph.find((node) => [node["@type"]].flat().includes(type));

test("a language's video is configured only once it has an address", () => {
  assert.equal(configuredVideo("en", { en: none, zh: sample }), null);
  assert.equal(configuredVideo("en", { en: { ...sample, src: "  " }, zh: sample }), null);
  assert.equal(configuredVideo("zh", { en: none, zh: sample }), sample);
});

test("each configured video names its poster and upload date, and its files are in public/", () => {
  // The structured data needs poster and date; the files ship with the site, so a missing one would 404 in production.
  for (const lang of langs) {
    const video = configuredVideo(lang, promoVideos);
    if (!video) continue;
    assert.ok(video.poster, `${lang}: poster`);
    assert.match(video.uploadDate, /^\d{4}-\d{2}-\d{2}$/, `${lang}: uploadDate`);
    assert.ok(video.dark, `${lang}: the dark film`);
    for (const path of [video.src, video.poster, video.dark.src, video.dark.poster]) {
      if (path.startsWith("/")) assert.ok(existsSync(`public${path}`), `${lang}: public${path} is missing`);
    }
  }
});

test("site paths become absolute for Markdown and structured data; full addresses stay as they are", () => {
  assert.equal(absoluteUrl("/video/abnormal-en.mp4"), `${site.url}/video/abnormal-en.mp4`);
  assert.equal(absoluteUrl(sample.src), sample.src);
});

test("the <source> type follows the file's extension", () => {
  assert.equal(videoMimeType(sample.src), "video/mp4");
  assert.equal(videoMimeType("https://example.com/a.WEBM?v=2"), "video/webm");
  assert.equal(videoMimeType("https://example.com/stream"), undefined);
});

test("the section renders nothing without a video, and plays it in the site's player", () => {
  const source = readFileSync("src/components/PromoVideo.tsx", "utf8");
  assert.match(source, /if \(!video\) return null;/);
  assert.match(source, /<VideoPlayer\b/);
  assert.doesNotMatch(source, /^\s*<video$/m, "the <video> lives in VideoPlayer");
});

test("the player never autoplays, loads only metadata, and is a native <video controls> until it hydrates", () => {
  const source = readFileSync("src/components/VideoPlayer.tsx", "utf8");
  assert.ok(source.startsWith('"use client"'));
  assert.doesNotMatch(source, /autoPlay/);
  // JSX elements only (an opening tag on its own line, its props up to the closing ">"), not prose in comments.
  const videos = [...source.matchAll(/^(\s*)<video\n[\s\S]*?\n\1>/gm)].map(([tag]) => tag);
  assert.equal(videos.length, 2, "one prerendered, one enhanced");
  for (const tag of videos) {
    assert.match(tag, /preload="metadata"/);
    assert.match(tag, /\bplaysInline\b/);
  }
  // Without JavaScript (and while hydrating) the prerendered element keeps the browser's own controls.
  assert.match(source, /if \(!enhanced\) \{[\s\S]*?<video\n[^>]*\bcontrols\b/);
  assert.match(source, /useSyncExternalStore\(subscribe, enhancedOnClient, notEnhancedOnServer\)/);
});

test("a video that has only just mounted is not taken for a failed one", () => {
  // After a client-side navigation the element is new, and the browser reports NETWORK_NO_SOURCE until it has picked a
  // <source>: marking that as failed showed "can't play this video" on every return to the home page.
  const source = readFileSync("src/components/VideoPlayer.tsx", "utf8");
  assert.doesNotMatch(source, /NETWORK_NO_SOURCE[^\n]*\n\s*setFailed\(true\)/);
  assert.match(source, /NETWORK_NO_SOURCE && video\.readyState === video\.HAVE_NOTHING\) \{\n\s*video\.load\(\);/);
  assert.match(source, /const onLoaded = \(\) => setFailed\(false\);/);
});

test("the player shows times as m:ss, or h:mm:ss past an hour", () => {
  assert.equal(formatTime(0), "0:00");
  assert.equal(formatTime(7.9), "0:07");
  assert.equal(formatTime(83), "1:23");
  assert.equal(formatTime(3723), "1:02:03");
  for (const missing of [Number.NaN, Number.POSITIVE_INFINITY, -3]) assert.equal(formatTime(missing), "0:00");
});

for (const lang of ["zh", "en"] as const) {
  test(`${lang} home Markdown and structured data carry the video only when it is configured`, () => {
    const t = copies[lang];
    // null, not undefined: undefined would fall back to the configured promoVideos and fail once one is published.
    const without = homeMarkdown(lang, null);
    assert.ok(!without.includes(t.video.title));
    assert.equal(ofType(nodes(homeStructuredData(lang, null)), "VideoObject"), undefined);

    const local: PromoVideo = { ...sample, src: "/video/a.mp4", poster: "/video/a.jpg" };
    const markdown = homeMarkdown(lang, local);
    assert.ok(markdown.includes(`## ${t.video.title}`));
    assert.ok(markdown.includes(`[${t.video.label}](${site.url}/video/a.mp4)`));
    assert.ok(markdown.indexOf(t.video.title) < markdown.indexOf(t.start.title), "the video comes before Start");

    const graph = nodes(homeStructuredData(lang, local));
    const video = ofType(graph, "VideoObject")!;
    assert.equal(video.name, t.video.title);
    assert.equal(video.description, t.video.description);
    assert.equal(video.contentUrl, `${site.url}/video/a.mp4`);
    assert.equal(video.thumbnailUrl, `${site.url}/video/a.jpg`);
    assert.equal(video.uploadDate, sample.uploadDate);
    assert.equal(video.inLanguage, t.htmlLang);
    const page = ofType(graph, "WebPage")!;
    assert.deepEqual(page.video, { "@id": video["@id"] });
    assert.ok((video["@id"] as string).startsWith(page.url as string));
  });
}

test("the promo uses the homepage headline and actions in each language", () => {
  for (const lang of langs) {
    const film = filmCopies[lang];
    const hero = copies[lang].hero.mail;
    assert.deepEqual(film.titleLines, hero.titleLines);
    assert.equal(film.description, hero.description);
    assert.equal(film.buy, hero.buy);
    assert.equal(film.explore, hero.explore);
  }
});

test("the film's text version carries every line the film shows, in both languages", () => {
  // video/src/copy.ts is the film's own copy; the page's text version (PromoVideo) is written from it and must follow it.
  for (const lang of langs) {
    const film = filmCopies[lang];
    const words = copies[lang].video.transcript.join("\n").toLowerCase();
    const space = lang === "en" ? " " : "";
    const shown = [
      film.tagline,
      film.titleLines.join(space),
      film.description,
      film.buy,
      film.explore,
      film.fact,
      film.check.title,
      `${film.check.name}@abnormalhq.com`,
      film.chaptersTitle,
      ...film.chapters.flatMap((chapter) => [chapter.title, chapter.description.replace(/[.。]$/, "")]),
      film.inbox.search,
      film.stepsTitle,
      ...film.steps.map((step) => step.title),
      film.statementTitle,
      film.statement,
      film.closingLines.join(space),
      film.custom,
    ];
    for (const line of shown) assert.ok(words.includes(line.toLowerCase()), `${lang}: ${line}`);
  }
});

test("the video's structured data and Markdown carry its text version", () => {
  for (const lang of langs) {
    const t = copies[lang].video;
    const node = ofType(nodes(homeStructuredData(lang, sample)), "VideoObject")!;
    assert.equal(node.transcript, t.transcript.join("\n"));
    const markdown = homeMarkdown(lang, sample);
    assert.ok(markdown.includes(`### ${t.transcriptTitle}`));
    for (const line of t.transcript) assert.ok(markdown.includes(line), `${lang}: ${line}`);
  }
});
