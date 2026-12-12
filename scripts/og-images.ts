/**
 * Render the live hero artwork and localized headline at card size. Run against
 * pnpm dev with Playwright in NODE_PATH (see docs/agents-and-seo.md).
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { langs, localePath } from "~/i18n/paths.ts";

interface Page {
  goto(url: string): Promise<unknown>;
  addStyleTag(options: { content: string }): Promise<unknown>;
  evaluate(fn: () => Promise<unknown>): Promise<unknown>;
  screenshot(options: { path: string; type: "png" }): Promise<unknown>;
}
interface Browser {
  newPage(options: {
    viewport: { width: number; height: number };
    colorScheme: "light";
    reducedMotion: "reduce";
  }): Promise<Page>;
  close(): Promise<void>;
}

const { chromium } = createRequire(import.meta.url)("playwright-core") as {
  chromium: { launch(options: { args: string[] }): Promise<Browser> };
};
const outDir = new URL("../public/og/", import.meta.url);
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  for (const lang of langs) {
    await page.goto(`http://localhost:4320${localePath(lang, "/")}`);
    await page.addStyleTag({
      content: `
        .masthead-links, .masthead-tools, .seaside-actions, .scroll-coast, .trial-note { display: none; }
        .masthead-row { justify-content: center; height: 110px; }
        .wordmark [data-slot=brand-name] { font-size: 34px; }
        .seaside { height: 630px; min-height: 0; padding: 90px 0 240px; }
        .seaside h1 { font-size: 92px; }
        .seaside-lead { font-size: 24px; margin: 20px 0 0; }
      `,
    });
    await page.evaluate(async () => {
      const art = new Image();
      art.src = "/coast/day.webp";
      await Promise.all([document.fonts.ready, art.decode()]);
      if (!document.querySelector(".seaside h1")) throw new Error("No homepage found. Start pnpm dev on port 4320.");
    });
    const path = fileURLToPath(new URL(`${lang}.png`, outDir));
    await page.screenshot({ path, type: "png" });
    console.log(path);
  }
} finally {
  await browser.close();
}
