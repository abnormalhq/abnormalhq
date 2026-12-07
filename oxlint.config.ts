import { defineConfig } from "oxlint";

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
  plugins: ["react", "nextjs", "import", "jsx-a11y", "typescript"],
  // eslint-config-next turns on these rules and no others; Oxlint's own default set is left off so the switch changes
  // tools, not what is checked.
  categories: { correctness: "off" },
  options: { typeAware: true },
  env: { browser: true, node: true, builtin: true },
  rules: {
    // eslint-config-next/core-web-vitals: React, its hooks and compiler rules, accessibility and Next.js.
    "react/display-name": "error",
    "react/jsx-key": "error",
    "react/jsx-no-comment-textnodes": "error",
    "react/jsx-no-duplicate-props": "error",
    "react/jsx-no-undef": "error",
    "react/no-children-prop": "error",
    "react/no-danger-with-children": "error",
    "react/no-direct-mutation-state": "error",
    "react/no-find-dom-node": "error",
    "react/no-is-mounted": "error",
    "react/no-render-return-value": "error",
    "react/no-string-refs": "error",
    "react/require-render-return": "error",
    "react/no-unescaped-entities": "error",
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "warn",
    "react/static-components": "error",
    "react/use-memo": "error",
    "react/preserve-manual-memoization": "error",
    "react/incompatible-library": "warn",
    "react/immutability": "error",
    "react/globals": "error",
    "react/refs": "error",
    "react/set-state-in-effect": "error",
    "react/error-boundaries": "error",
    "react/purity": "error",
    "react/set-state-in-render": "error",
    "react/unsupported-syntax": "warn",
    "import/no-anonymous-default-export": "warn",
    "jsx-a11y/alt-text": ["warn", { elements: ["img"], img: ["Image"] }],
    "jsx-a11y/aria-props": "warn",
    "jsx-a11y/aria-proptypes": "warn",
    "jsx-a11y/aria-unsupported-elements": "warn",
    "jsx-a11y/role-has-required-aria-props": "warn",
    "jsx-a11y/role-supports-aria-props": "warn",
    "nextjs/google-font-display": "warn",
    "nextjs/google-font-preconnect": "warn",
    "nextjs/next-script-for-ga": "warn",
    "nextjs/no-async-client-component": "warn",
    "nextjs/no-before-interactive-script-outside-document": "warn",
    "nextjs/no-css-tags": "warn",
    "nextjs/no-head-element": "warn",
    // ESLint's copy checks links against a pages/ folder and finds none in an App Router project; Oxlint's flags every
    // <a href="/…">, so it stays off as it was in effect.
    "nextjs/no-html-link-for-pages": "off",
    "nextjs/no-img-element": "warn",
    "nextjs/no-page-custom-font": "warn",
    "nextjs/no-styled-jsx-in-document": "warn",
    "nextjs/no-sync-scripts": "error",
    "nextjs/no-title-in-document-head": "warn",
    "nextjs/no-typos": "warn",
    "nextjs/no-unwanted-polyfillio": "warn",
    "nextjs/inline-script-id": "error",
    "nextjs/no-assign-module-variable": "error",
    "nextjs/no-document-import-in-page": "error",
    "nextjs/no-duplicate-head": "error",
    "nextjs/no-head-import-in-document": "error",
    "nextjs/no-script-component-in-head": "error",
    // eslint-config-next/typescript: typescript-eslint's recommended rules.
    "no-array-constructor": "error",
    "no-unused-expressions": "warn",
    "no-unused-vars": "warn",
    "typescript/ban-ts-comment": "error",
    "typescript/no-duplicate-enum-values": "error",
    "typescript/no-empty-object-type": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-extra-non-null-assertion": "error",
    "typescript/no-misused-new": "error",
    "typescript/no-namespace": "error",
    "typescript/no-non-null-asserted-optional-chain": "error",
    "typescript/no-require-imports": "error",
    "typescript/no-this-alias": "error",
    "typescript/no-unnecessary-type-constraint": "error",
    "typescript/no-unsafe-declaration-merging": "error",
    "typescript/no-unsafe-function-type": "error",
    "typescript/no-wrapper-object-types": "error",
    "typescript/prefer-as-const": "error",
    "typescript/prefer-namespace-keyword": "error",
    "typescript/triple-slash-reference": "error",
  },
  overrides: [
    {
      // typescript-eslint's eslint-recommended, for TypeScript files.
      files: ["**/*.{ts,tsx,mts,cts}"],
      rules: {
        "no-var": "error",
        "prefer-const": "error",
        "prefer-rest-params": "error",
        "prefer-spread": "error",
      },
    },
    {
      // A few type-aware rules, run by oxlint-tsgolint with the TypeScript compiler: awaiting something that is not a
      // promise, promises that are neither awaited nor handled, promises passed where a void callback is expected, and
      // type assertions the types already make pointless. no-unnecessary-condition is left out: TypeScript does not see
      // a flag or signal.aborted change across an await, so it flags most of the cancellation checks in the storefront's
      // effects. The registry's copies are checked in abnormalhq/ui, where they are changed.
      files: ["**/*.{ts,tsx,mts}"],
      excludeFiles: ["src/components/ui/**"],
      rules: {
        "typescript/await-thenable": "error",
        "typescript/no-floating-promises": [
          "error",
          {
            // node:test runs the tests it registers; the promise test() and describe() return needs no handling.
            allowForKnownSafeCalls: [
              { from: "package", package: "node:test", name: ["test", "it", "describe", "suite"] },
            ],
          },
        ],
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
