import { test } from "vitest";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { langs } from "~/i18n/index.ts";
import { screens, screenSrc, screenSrcSet, screenThemes, screenWidths } from "~/lib/screens.ts";

/** Every file the pages use: each language, picture, theme and width. */
const files = langs.flatMap((lang) =>
  screens.flatMap((screen) =>
    screenThemes.flatMap((theme) =>
      screenWidths(screen).map((width) => ({
        lang,
        screen,
        theme,
        width,
        src: screenSrc(lang, screen.key, width, theme),
      })),
    ),
  ),
);

test("every screenshot is in public/ for every language, theme and width", () => {
  // The files ship with the site; a missing one would be a broken picture on the home page.
  assert.equal(files.length, 24);
  for (const { src } of files) assert.ok(existsSync(`public${src}`), `public${src} is missing`);
});

test("public/screens/ holds no picture the page does not use", () => {
  const used = new Set(files.map(({ src }) => src));
  for (const file of readdirSync("public/screens"))
    assert.ok(used.has(`/screens/${file}`), `unused: public/screens/${file}`);
});

// VP8X (extended) WebP stores width-1 and height-1 as 24-bit little-endian at bytes 24 and 27; VP8L and VP8 differ, so all three are read.
function webpSize(bytes: Buffer) {
  const chunk = bytes.toString("ascii", 12, 16);
  if (chunk === "VP8X") return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
  if (chunk === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}

test("the WebP files are as wide as their names say", () => {
  for (const { src, screen, width } of files) {
    const actual = webpSize(readFileSync(`public${src}`));
    assert.equal(actual.width, width, src);
    assert.ok(
      Math.abs(actual.height - (width * screen.height) / screen.width) <= 1,
      `${src}: the aspect ratio differs from the ${screen.width}×${screen.height} the layout reserves`,
    );
  }
});

test("srcset lists both widths, of the theme asked for", () => {
  assert.equal(screenSrcSet("zh", screens[2]), "/screens/zh-phone-390.webp 390w, /screens/zh-phone-780.webp 780w");
  assert.equal(
    screenSrcSet("en", screens[0], "dark"),
    "/screens/en-inbox-dark-1440.webp 1440w, /screens/en-inbox-dark-2880.webp 2880w",
  );
});

test("a picture with a dark version shows one per theme, both lazy, so only the one on show is fetched", () => {
  const source = readFileSync("src/components/ThemedImage.tsx", "utf8");
  assert.match(source, /"dark:hidden"\)\}\s+loading="lazy"/);
  assert.match(source, /"hidden dark:block"\)\}\s+loading="lazy"/);
});

test("both layouts ship a pair of equal-sized day and night backgrounds", () => {
  for (const [suffix, portrait] of [
    ["", false],
    ["-mobile", true],
  ] as const) {
    const size = (theme: string) => {
      const data = readFileSync(`public/coast/${theme}${suffix}.webp`);
      assert.equal(data.toString("ascii", 8, 12), "WEBP");
      return webpSize(data);
    };
    const dimensions = size("day");
    assert.equal(dimensions.width < dimensions.height, portrait);
    assert.deepEqual(size("night"), dimensions);
  }
});

test("the homepage and film crop the coast without stretching the artwork", () => {
  const css = readFileSync("src/styles/home.css", "utf8");
  const scenes = [...css.matchAll(/\.seaside(?:::before)?\s*\{([^}]+)\}/g)].map((match) => match[1]!);
  const sizes = scenes.flatMap((rule) =>
    [...rule.matchAll(/background-size:\s*([^;]+)|background:[^;]*?\/\s*([^;]+)/g)].map((match) =>
      (match[1] ?? match[2]!).trim(),
    ),
  );
  assert.ok(sizes.length > 0);
  for (const size of sizes) assert.match(size, /^(?:cover|contain)\b|\bauto\b/);
  const film = readFileSync("video/src/Coast.tsx", "utf8");
  assert.match(film, /<Img\b[^>]*objectFit: "cover"/);
});
