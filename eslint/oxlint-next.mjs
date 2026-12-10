/**
 * The rules eslint-config-next's core-web-vitals and typescript configs turn on, as Oxlint names them: React, its hooks and
 * compiler rules, jsx-a11y, Next.js and typescript-eslint's recommended set, run natively by Oxlint. Oxlint's own default
 * set is left off, so a project that moved from eslint-config-next checks what it checked before.
 *
 * A project extends it from its oxlint.config.ts and adds only what is its own (type-aware rules, the registry's
 * rules, restricted imports, ignore patterns); a rule set there replaces the one here, except the four rules of the
 * TypeScript override below. Only a project override changes those, one rule at a time: it changes only the rules it
 * names (setting `no-var` leaves `prefer-const` on), and only in the files its `files` match (an override for .ts files
 * alone leaves them on in .tsx, .mts and .cts files). Oxlint does not inherit `env` through `extends`, so the project
 * repeats it:
 *
 *   import { defineConfig } from "oxlint";
 *   import next from "./eslint/oxlint-next.mjs";
 *
 *   export default defineConfig({ extends: [next], env: next.env, options: { typeAware: true }, rules: { ... } });
 */
/** @type {import("oxlint").OxlintConfig} */
const config = {
  plugins: ["react", "nextjs", "import", "jsx-a11y", "typescript"],
  categories: { correctness: "off" },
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
      rules: { "no-var": "error", "prefer-const": "error", "prefer-rest-params": "error", "prefer-spread": "error" },
    },
  ],
};

export default config;
