/**
 * Capture the localized product introduction and inbox at card size. Run against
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
  });
  for (const lang of langs) {
    await page.goto(`http://localhost:4320${localePath(lang, "/")}`);
    await page.addStyleTag({
      content: `
        .masthead-links, .masthead-tools, .mail-actions, .tour-controls { display: none; }
        .masthead { position: static; border: none; }
        .masthead-row { height: auto; padding-top: 50px; }
        .wordmark [data-slot=brand-name] { font-size: 32px; }
        .wordmark [data-slot=brand-mark] { width: 42px; height: 42px; }
        .site-main { padding: 0; }
        .mail-intro { display: block; padding: 42px 0 38px; }
        .mail-intro h1 { font-size: 76px; }
        .mail-lead { font-size: 26px; max-width: 38em; margin-top: 14px; }
      `,
    });
    await page.evaluate(async () => {
      const inbox = Array.from(document.querySelectorAll<HTMLImageElement>(".tour-frame img")).find(
        (image) => image.clientWidth > 0,
      );
      if (!inbox) throw new Error("No inbox found. Start pnpm dev on port 4320.");
      await Promise.all([document.fonts.ready, inbox.decode()]);
    });
    const path = fileURLToPath(new URL(`${lang}.png`, outDir));
    await page.screenshot({ path, type: "png" });
    console.log(path);
  }
} finally {
  await browser.close();
}
