import { defineConfig } from "oxlint";
import next from "./eslint/oxlint-next.mjs";

const ABNORMAL = "./eslint/eslint-plugin-abnormal.mjs";

/** The storefront's page components, which the rest of the site may import. */
const COMPONENTS = [
  "StorePage",
  "Guide",
  "Onboard",
  "Shop",
  "ShopAccount",
  "ShopOrder",
  "ShopRenew",
  "ShopParts",
  "ShopSeatStepper",
  "ShopCatalogPrefetch",
];

/*
 * The rules eslint-config-next's core-web-vitals and typescript configs turned on (React's hooks and compiler rules,
 * jsx-a11y, Next.js, typescript-eslint's recommended set), run natively by Oxlint, plus the site's own. The registry's
 * rules (eslint/eslint-plugin-abnormal.mjs, installed from abnormalhq/ui) run as a JS plugin; Oxlint reads no CSS, so
 * `pnpm lint` checks stylesheets with eslint/lint-css.mjs, which ships beside it.
 */
export default defineConfig({
  // eslint-config-next's rules, shared through the registry (eslint/oxlint-next.mjs); a rule set here replaces its value.
  extends: [next],
  // Oxlint does not take `env` from an extended config, so the shared one's is set here.
  env: next.env,
  options: { typeAware: true },
  overrides: [
    {
      // A few type-aware rules, run by oxlint-tsgolint with the TypeScript compiler: awaiting something that is not a
      // promise, promises that are neither awaited nor handled, promises passed where a void callback is expected, and
      // type assertions the types already make pointless, and APIs their authors marked @deprecated. no-unnecessary-condition is left out: TypeScript does not see
      // a flag or signal.aborted change across an await, so it flags most of the cancellation checks in the storefront's
      // effects. The registry's copies are checked in abnormalhq/ui, where they are changed.
      files: ["**/*.{ts,tsx,mts}"],
      excludeFiles: ["src/components/ui/**"],
      rules: {
        "typescript/await-thenable": "error",
        "typescript/no-floating-promises": [
          "error",
          {
            // Vitest runs the tests it registers; what test() and describe() return needs no handling.
            allowForKnownSafeCalls: [{ from: "package", package: "vitest", name: ["test", "it", "describe", "suite"] }],
          },
        ],
        "typescript/no-deprecated": "error",
        "typescript/no-misused-promises": "error",
        "typescript/no-unnecessary-type-assertion": "error",
      },
    },
    {
      // A bare <select> shows the browser's own arrow pressed against the right edge; NativeSelect draws the chevron with
      // room for it.
      files: ["**/*.tsx"],
      excludeFiles: ["src/components/ui/native-select.tsx"],
      rules: {
        "react/forbid-elements": [
          "error",
          {
            forbid: [
              {
                element: "select",
                message: "Use NativeSelect from ~/components/ui/native-select instead of a bare <select>.",
              },
            ],
          },
        ],
      },
    },
    {
      // The storefront (src/storefront/) is used from the rest of the site only through its entry points: index.ts
      // (catalog, address check, username rules), content.ts (copy and Markdown), server.ts (live catalog, metadata) and
      // its page components. Its dev-only mock API is for the route.dev.ts handlers, and worker.ts reaches its Worker code
      // directly.
      files: ["src/**/*.{ts,tsx}"],
      excludeFiles: ["src/storefront/**", "src/app/**/route.dev.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                // gitignore-style globs: Oxlint's regular expressions have no look-ahead to say "except".
                group: [
                  "**/storefront/**",
                  ...["index", "content", "server"].flatMap((entry) => [
                    `!**/storefront/${entry}`,
                    `!**/storefront/${entry}.ts`,
                  ]),
                  ...COMPONENTS.map((name) => `!**/storefront/components/${name}`),
                  "!**/storefront/components/copy/*",
                ],
                message:
                  "Import the storefront through ~/storefront, ~/storefront/content, ~/storefront/server or one of its page components.",
              },
            ],
          },
        ],
      },
    },
    {
      // The theme's semantic colors, type scale, spacing steps, radii, shadows and layers instead of hand-picked values.
      // A value that has to stay takes a comment containing `abnormal-allow:` on its line or the line above, saying why.
      // Tests spell out the classes a component renders.
      files: ["**/*.{ts,tsx}"],
      excludeFiles: ["**/*.test.{ts,tsx}", "**/tests/**", "**/__tests__/**", "**/e2e/**"],
      jsPlugins: [ABNORMAL],
      rules: {
        "abnormal/no-hardcoded-classes": "error",
        "abnormal/no-deprecated-colors": "error",
        "abnormal/no-native-title": "error",
        "abnormal/icon-button-label": "error",
      },
    },
    {
      // Module paths never climb into src/: import through ~. `oxlint --fix` rewrites a climbing path.
      files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
      // next.config.ts loads these through Next's config transpiler, which rewrites `~/` against the project root but
      // then requires the result from the importing file's folder, so they keep relative paths.
      excludeFiles: [
        "src/lib/pages.ts",
        "src/i18n/paths.ts",
        "src/data/site.ts",
        "src/content/docs/types.ts",
        "src/content/help/types.ts",
        "src/content/legal/mdx.ts",
      ],
      jsPlugins: [ABNORMAL],
      rules: { "abnormal/no-parent-imports": ["error", { aliases: { "~/": "src" } }] },
    },
  ],
  ignorePatterns: [
    ".next/**",
    ".open-next/**",
    "next-env.d.ts",
    ".wrangler/**",
    ".artifacts/**",
    // Claude Code worktrees are full copies of the repository
    ".claude/**",
    // The promo video's Remotion project is a separate package with its own dependencies and typecheck (video/package.json)
    "video/**",
  ],
});
