/*
 * Resolves the `~` alias (tsconfig's `"~/*": ["./src/*"]`) for code Node runs directly: `node --test` on tests/*.test.ts
 * and the scripts here. Next, Vitest and Wrangler read the alias from their own configs; Node has no such setting, so the
 * test and script commands load this file first with `node --import ./scripts/alias.ts`.
 */
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url);

/** The file a `~/` path names: as written, or with the extension or index file the bundler would add. */
function aliased(rest: string): string | undefined {
  for (const candidate of [rest, `${rest}.ts`, `${rest}.tsx`, `${rest}/index.ts`, `${rest}/index.tsx`]) {
    const url = new URL(candidate, src);
    if (existsSync(url) && statSync(url).isFile()) return url.href;
  }
  return undefined;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    const url = specifier.startsWith("~/") ? aliased(specifier.slice(2)) : undefined;
    return url ? { url, shortCircuit: true } : nextResolve(specifier, context);
  },
});
