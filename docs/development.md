# Development

## Setup and commands

The website development baseline is Node.js 26.14.0 (see `.node-version`) and pnpm 12.26.0 (the exact `packageManager` pin in both the root and `video/package.json`). The `engines` fields state the minimum the toolchain actually needs, Node.js 22.22.1 and pnpm 12; `tests/toolchain.test.ts` checks that the Node floor is not below any direct dependency's requirement. The toolchain also includes TypeScript, Oxlint, Oxfmt (print width 120), knip, husky, lint-staged and commitlint.

Website type checking uses TypeScript 7 (`typescript`): `pnpm typecheck` runs its `tsc`, and `next build` type-checks through the same TypeScript 7 CLI. The isolated `video/` project keeps its own TypeScript 6 alias; its `pnpm typecheck` runs `tsc6 --noEmit`, not the website's TypeScript 7 checker. `tsconfig.json` sets `useDefineForClassFields: true` explicitly: tsc and Node's type stripping already use define semantics for class fields with an ES2022 target, but Next.js's SWC only honors an explicit value and compiles with assignment semantics otherwise, so the build would differ from the tests.

```sh
pnpm install
pnpm dev
```

The dev server is at `http://localhost:4320`, and the local workerd preview at `http://localhost:8786`. Each repository uses different ports, so they can run at the same time:

| Repository | `next dev` | Local Worker preview                 |
| ---------- | ---------- | ------------------------------------ |
| abnormalhq | 4320       | 8786 (`pnpm cf:preview`)             |
| mail       | 3000       | 8788 (`pnpm cf:preview --port 8788`) |
| ui         | 4342       | 4341 (`pnpm serve`)                  |

```sh
pnpm check         # lint + format check + knip + typecheck + test
pnpm lint          # Oxlint (eslint-config-next's rules, type-aware ones through oxlint-tsgolint), then the CSS theme check
pnpm typecheck     # next typegen and TypeScript check
pnpm test          # vitest: tests/*.test.ts (inquiry logic, pricing, copy, metadata, legal documents, agent entry points, language, old-domain redirects, cache, security headers, theme), tests/storefront/ and tests/bundled/
pnpm format:check  # Oxfmt check (pnpm format rewrites)
pnpm build         # next build
pnpm cf:preview    # OpenNext build, previewed in local workerd (port 8786)
pnpm cf:build      # full pre-release check: check, OpenNext build into .open-next/ and wrangler deploy --dry-run
pnpm cf:deploy     # deploy the existing .open-next/ output
```

`oxlint.config.ts` extends `eslint/oxlint-next.mjs` (from the registry's `eslint-plugin` item: the rules `eslint-config-next` core-web-vitals and typescript turn on, which Oxlint runs natively) and adds the site's own restrictions, and the registry's `eslint/eslint-plugin-abnormal.mjs` as a JS plugin. Oxlint reads no CSS, so `pnpm lint` then runs `eslint/lint-css.mjs` (from the same registry item) for `abnormal/no-hardcoded-css`, with Tailwind's syntax and `--tolerant` for the `@keyframes` inside `@theme`, which that syntax does not read yet; it also hides other syntax errors, so the build's own CSS parse is what catches a missing brace. Oxfmt formats the repository with the options Prettier had (`.oxfmtrc.json`).

`pnpm install` installs the git hooks through `prepare`: before a commit, lint-staged processes only staged files (code goes through `oxlint --fix` and then `oxfmt`, stylesheets through the CSS theme check), and commitlint checks the commit message against Conventional Commits. Dependabot checks the website and isolated video npm roots and root GitHub Actions every Monday. pnpm 12's default two-document lockfile supports Dependabot version updates but does not populate GitHub's dependency graph for vulnerability alerts or security update PRs. The one-document `pmOnFail: ignore` workaround is pilot-only and is not adopted here because it disables pnpm's pinned-version enforcement and download behavior.

## Project structure

```text
src/
  app/            Routes: [locale]/ every page once, for English (default language, at the root through a rewrite) and Chinese (/zh/); global-not-found.tsx is the 404
  components/     SiteLayout, navigation, Hero, ProductTour and Features, pricing, FAQ, articles and shared controls
  content/legal/  Privacy policy and terms of service written in MDX, one set each in zh/ and en/
  content/help/   Help center articles, one file per language (see "Help center" in docs/content-pages.md)
  content/security/  The security and privacy overview, one file per language
  content/compare/  Comparison rows, sources and localized copy
  content/claude/   The Claude connector page, one file per language, and the connector URL and commands (commands.ts)
  storefront/     Shop, redeem page, buyer account and guide, and the Worker's API proxy to mail (see docs/storefront.md)
  data/site.ts    Contact details, linksFor, demoUrl, promoVideos and desktopDownloads
  i18n/           Chinese and English copy (zh.ts, en.ts, types.ts), ICU message types (template.ts) and language path helpers (paths.ts)
  lib/            pricing.ts what the pages, Markdown and structured data say about a plan; inquiry.ts pure functions for inquiry copy and contact details; metadata.ts page SEO and social cards; structured-data.ts structured data (JSON-LD); legal.ts frontmatter validation and table of contents for the legal documents; time.ts media times for the video player; pages.ts page list; markdown.ts and negotiate.ts Markdown and content negotiation for agents; cache.ts browser cache headers; range.ts byte ranges for the promo videos; security.ts security headers of every Worker response
  styles/         global.css loads the registry theme and fonts, then site.css, home.css, pages.css and storefront.css
public/           Fonts, coast artwork (coast/), WebMail screenshots (screens/), social images (og/) and promo videos (video/)
scripts/          og-images.ts: generates the social images in public/og/; alias.ts resolves `~/` for code Node runs directly (tests, scripts)
video/            Remotion project for the promo video, rendered into public/video/ (see "Promo video" in docs/home-page.md)
tests/            Regression tests for inquiry logic, copy structure, page metadata, legal documents, agent entry points, cache and security headers and theme behavior; tests/storefront/ holds the storefront's Vitest suite
open-next.config.ts  OpenNext configuration: prerendered output lives in read-only static assets
worker.ts            Worker entry: the storefront API, the old onboard domain's redirects, Markdown content negotiation, the language redirect, cache headers and security headers
wrangler.jsonc       Cloudflare Worker and static asset configuration
```

Use [site styles and Tailwind utilities](design.md) for layout, typography and responsive states. Server components assemble the pages and pass localized content to client components. For example, `ProductTour` supplies the views to `Demo`, which follows the URL fragment in the browser. The home page reads its catalog in the browser. Pricing, comparison and download pages render per request on the Worker.

Prerendered content stays fixed until the next deploy. The footer renders the build year first and `CurrentYear` updates it in the browser. The Worker cannot read project files with `fs`, so the legal documents compile from MDX at build time. Use `InquiryButton` anywhere inside `SiteLayout` to open the inquiry dialog. Its `product` prop preselects a service.

## Configuring business details

Contact details are in `src/data/site.ts`; service and pricing copy is in `src/i18n/zh.ts` / `en.ts`:

- `site.contact.wechat`: the real WeChat ID.
- `site.contact.email`: the real inquiry email address; the email inquiry button fills in the selected service type, duration and needs.
- `site.contact.telegram`: a full `https://t.me/...` link. A valid Telegram link takes priority; when invalid, it falls back to email.
- `services.products` supplies inquiry options alongside Mail from `products.items`.
- `linksFor(lang)` supplies the destinations used by the header, footer, product links and storefront. `demoUrl` builds the WebMail demo URL for the requested language and theme.

These settings are published on the web pages, so never put keys, passwords or private information in them. Changes committed to `main` are rebuilt and deployed automatically.

When no contact details are configured, the page clearly says "Contact channels are coming soon". The inquiry dialog only composes and copies the request inside the browser; it sends no data, creates no orders and takes no payments. Specific plans, fees and service terms are confirmed in advance.
