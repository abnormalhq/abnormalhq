/**
 * Capture the localized headline and paired Mail and Doppel examples at card size. Run against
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
      // Tailwind scans this script too. Fit the hero to the 1200 × 630 card without the interactive controls.
      const apply = (selector: string, classes: string) => {
        const elements = document.querySelectorAll(selector);
        if (!elements.length) throw new Error(`Missing preview element: ${selector}`);
        for (const element of elements) element.classList.add(...classes.split(" "));
      };
      apply("header:has([data-slot=brand-mark])", "static! border-none!");
      apply("header > div:has([data-slot=brand-mark])", "h-auto! pt-12.5!");
      apply("header nav, header nav + div, #products [data-slot=page-lead] + div, #mail", "hidden!");
      apply("header [data-slot=brand-name]", "text-3xl!");
      apply("header [data-slot=brand-mark]", "size-10.5!");
      apply("#main", "p-0!");
      apply("#products", "pt-9! pb-25!");
      // abnormal-allow: fixed headline size for the 1200 × 630 Open Graph image.
      apply("#hero-title", "text-[68px]!");
      // abnormal-allow: fixed caption size for the same image.
      apply("#hero-title + p", "text-[22px]!");
      const scene = document.querySelector("#products > div:has(fieldset)");
      if (!scene) throw new Error("No identity example found. Start pnpm dev on port 4320.");
      const coast = new Image();
      coast.src = getComputedStyle(scene).backgroundImage.slice(5, -2);
      await Promise.all([document.fonts.ready, coast.decode()]);
    });
    const path = fileURLToPath(new URL(`${lang}.png`, outDir));
    await page.screenshot({ path, type: "png", caret: "initial" });
    console.log(path);
  }
} finally {
  await browser.close();
}
