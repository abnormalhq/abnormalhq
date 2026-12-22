import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProductTour } from "~/components/Features";
import { demoUrl } from "~/data/site";
import { copies, langs } from "~/i18n/index.ts";

for (const lang of langs) {
  test(`${lang} tour starts with the localized inbox, switches views without links and defers live content`, () => {
    const markup = renderToStaticMarkup(createElement(ProductTour, { lang }));
    // Links shared while the tabs were anchors still open their view.
    for (const fragment of ["screens", "calendar", "demo", "video"]) {
      assert.ok(markup.includes(`id="${fragment}"`));
    }
    // The tabs are buttons: none of them moves the page or changes the address.
    assert.doesNotMatch(markup, /href="#/);
    assert.equal(markup.match(/aria-pressed="true"/g)?.length, 1);
    assert.equal(markup.match(/aria-pressed="false"/g)?.length, 3);
    for (const screen of ["inbox", "phone"] as const) {
      const alt = renderToStaticMarkup(copies[lang].screens[screen].alt);
      assert.ok(markup.includes(`alt="${alt}"`));
    }
    assert.ok(markup.includes(`/screens/${lang}-inbox-1440.webp`));
    assert.ok(markup.includes(`/screens/${lang}-inbox-dark-1440.webp`));
    assert.ok(markup.includes(`/screens/${lang}-phone-390.webp`));
    assert.ok(markup.includes(`/screens/${lang}-phone-dark-390.webp`));
    assert.doesNotMatch(markup, /<iframe|<video|calendar-1440.webp|\/coast\//);
    assert.ok(markup.includes(`href="${demoUrl(lang)}"`));
  });

  test(`${lang} WebMail demo links carry only language and optional theme`, () => {
    const expected = `https://webmail.abnormalhq.com/demo?lang=${lang}`;
    assert.equal(demoUrl(lang), expected);
    for (const mode of ["light", "dark"] as const) {
      assert.equal(demoUrl(lang, mode), `${expected}&theme=${mode}`);
    }
  });
}

test("the demo is WebMail's own demo page in a frame, and this site sends it nothing", () => {
  const source = readFileSync("src/components/WebmailDemo.tsx", "utf8");
  assert.match(source, /^"use client";/);
  // The one WebMail page that may be framed by this site (abnormalhq/mail, docs/webmail-demo.md).
  assert.match(source, /demoUrl\(lang, theme\)/);
  assert.match(source, /<iframe\b/);
  assert.doesNotMatch(source, /\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|postMessage/);
  // It takes its title through props, so the bundle does not carry the copy module.
  assert.doesNotMatch(source, /from "~\/i18n"(?!\/types)/);
});
