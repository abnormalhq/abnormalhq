// Before a commit only staged files are processed: code goes through oxlint --fix and then oxfmt, stylesheets through the
// theme checks and then oxfmt, everything else oxfmt can format to oxfmt. The globs do not overlap, so no file is rewritten
// by two parallel tasks at once.
const config = {
  "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": [
    "oxlint --fix --no-error-on-unmatched-pattern",
    "oxfmt --no-error-on-unmatched-pattern",
  ],
  // Stylesheets get the theme checks (abnormal/no-hardcoded-css) before oxfmt, so a hardcoded value fails here, not first in CI.
  "*.css": [
    'node eslint/lint-css.mjs --tolerant --ignore "src/styles/abnormal*.css"',
    "oxfmt --no-error-on-unmatched-pattern",
  ],
  "*.{json,jsonc,md,mdx,html,yml,yaml,toml}": "oxfmt --no-error-on-unmatched-pattern",
};

export default config;
