import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CN_LAYERS, CN_THEME, cn } from "~/lib/utils.ts";

const componentsDir = "src/components";
const ownComponents = readdirSync(componentsDir).filter((file) => file.endsWith(".tsx"));
const installed = readdirSync(join(componentsDir, "ui"));

test("the website pulls its components from the @abnormal registry", () => {
  const config = JSON.parse(readFileSync("components.json", "utf8"));
  assert.equal(config.registries["@abnormal"], "https://ui.abnormalhq.com/r/{name}.json");
  assert.ok(existsSync("src/styles/abnormal.css"), "@abnormal/theme is installed");
  assert.ok(existsSync("src/lib/utils.ts"), "@abnormal/utils is installed");
  assert.ok(installed.length > 0);
});

test("styles live in className and the theme: no CSS modules or old utility classes", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" });
  assert.deepEqual(
    files.filter((file) => file.endsWith(".module.css")),
    [],
  );
  const global = readFileSync("src/styles/global.css", "utf8");
  assert.ok(global.includes('@import "./abnormal.css"'));
  assert.doesNotMatch(global, /@utility/);
  for (const file of ownComponents) {
    assert.doesNotMatch(
      readFileSync(join(componentsDir, file), "utf8"),
      /\b(page-shell|section-space|btn-primary)\b/,
      file,
    );
  }
});

test("the page scrolls natively: no smooth scrolling and no scroll-triggered fade-ins", () => {
  // A visitor's scroll is theirs: anchors jump, and nothing waits for the scroll position to show itself.
  const global = readFileSync("src/styles/global.css", "utf8");
  assert.doesNotMatch(global, /scroll-behavior:\s*smooth/);
  assert.doesNotMatch(global, /data-reveal/);
});

test("dark: utilities follow the system preference like the theme tokens", () => {
  // Process.tsx darkens the step band with dark:, which must still apply on a dark system when ThemeScript has not run.
  const theme = readFileSync("src/styles/abnormal.css", "utf8");
  const variant = theme.slice(theme.indexOf("@custom-variant dark"), theme.indexOf("@custom-variant data-open"));
  assert.match(variant, /&:where\(\[data-theme="dark"\], \[data-theme="dark"\] \*\)/);
  assert.match(variant, /@media \(prefers-color-scheme: dark\) \{\s*&:where\(:root:not\(\[data-theme="light"\]\)/);
});

test("registry components are not edited to import site code", () => {
  for (const file of installed) {
    const source = readFileSync(join(componentsDir, "ui", file), "utf8");
    for (const [, path] of source.matchAll(/from "(~\/[^"]+)"/g)) {
      assert.match(path!, /^~\/(lib\/utils|components\/ui\/)/, `${file}: ${path}`);
    }
  }
});

test("cn knows every custom name in the installed theme", () => {
  // utils.ts and abnormal.css are installed separately: a theme taken without its utils leaves cn guessing at the new names.
  const theme = readFileSync("src/styles/abnormal.css", "utf8");
  const tokens = (prefix: string) => [...theme.matchAll(new RegExp(`--${prefix}-([a-z-]+):`, "g"))].map((m) => m[1]!);
  assert.deepEqual([...CN_THEME.radius].sort(), tokens("radius").sort());
  assert.deepEqual([...CN_THEME.shadow].sort(), tokens("shadow").sort());
  assert.deepEqual([...CN_THEME.animate].sort(), tokens("animate").sort());
  // The display and landing-page sizes are the theme's own names; the built-in ones (xs to 4xl, 2xs, md) cn knows already.
  const landing = ["hero", "section", "subhead", "lead", "label"];
  const display = tokens("text").filter(
    (name) => (name.startsWith("display") || landing.includes(name)) && !name.endsWith("-line-height"),
  );
  assert.deepEqual([...CN_THEME.text].sort(), display.sort());
  assert.deepEqual([...CN_THEME.tracking].sort(), tokens("tracking").sort());
  assert.deepEqual([...CN_LAYERS].sort(), tokens("z-index").sort());
  // A named layer is a z-index like a number, so the later one wins when two are merged.
  assert.equal(cn("z-overlay", "z-60"), "z-60");
  // A display size is a size, not a color: it stays beside a text color, and a later size replaces it.
  assert.equal(cn("text-display", "text-foreground"), "text-display text-foreground");
  assert.equal(cn("text-display-sm", "text-display"), "text-display");
  assert.equal(cn("text-section", "text-foreground"), "text-section text-foreground");
});
