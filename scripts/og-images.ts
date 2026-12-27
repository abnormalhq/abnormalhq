/**
 * Capture the home page's first screen, the coast by day and by night with the line between them, at card size. Run against
 * pnpm dev with Playwright in NODE_PATH (see docs/agents-and-seo.md).
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { langs, localePath } from "~/i18n/paths.ts";

interface Page {
  goto(url: string): Promise<unknown>;
  evaluate(fn: () => Promise<unknown>): Promise<unknown>;
  screenshot(options: { path: string; type: "png"; caret: "initial" }): Promise<unknown>;
}
interface Browser {
  newPage(options: {
    viewport: { width: number; height: number };
    colorScheme: "light";
    reducedMotion: "reduce";
    javaScriptEnabled: false;
  }): Promise<Page>;
  close(): Promise<void>;
}

const { chromium } = createRequire(import.meta.url)("playwright-core") as {
  chromium: { launch(options: { args: string[]; executablePath?: string }): Promise<Browser> };
};
const outDir = new URL("../public/og/", import.meta.url);
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ["--force-color-profile=srgb"],
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: "light",
    reducedMotion: "reduce",
    // Keep React hydration from racing the layout changes for this static card.
    javaScriptEnabled: false,
  });
  for (const lang of langs) {
    await page.goto(`http://localhost:4320${localePath(lang, "/")}`);
    await page.evaluate(async () => {
      // Tailwind scans this script too. Fit the hero to the 1200 × 630 card without the navigation.
      const apply = (selector: string, classes: string) => {
        const elements = document.querySelectorAll(selector);
        if (!elements.length) throw new Error(`Missing preview element: ${selector}`);
        for (const element of elements) element.classList.add(...classes.split(" "));
      };
      apply("header nav, header nav + div", "hidden!");
      apply("header [data-slot=brand-name]", "text-3xl!");
      apply("header [data-slot=brand-mark]", "size-10.5!");
      apply("header div:has(> [data-slot=brand-mark]), header div:has(> a > [data-slot=brand-mark])", "pt-6!");
      // The line and its handle are hidden without JavaScript, but the card shows them.
      apply("#products [data-split] > div:has(> input)", "block!");
      const pictures = [...document.querySelectorAll<HTMLImageElement>("#products img")];
      await Promise.all([document.fonts.ready, ...pictures.map((picture) => picture.decode())]);
    });
    const path = fileURLToPath(new URL(`${lang}.png`, outDir));
    await page.screenshot({ path, type: "png", caret: "initial" });
    console.log(path);
  }
} finally {
  await browser.close();
}
