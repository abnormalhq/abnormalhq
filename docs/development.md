# Development

## Setup and commands

The website development baseline is Node.js 26.14.0 (see `.node-version`) and pnpm 12.26.0 (the exact `packageManager` pin in both the root and `video/package.json`). The `engines` fields state the minimum the toolchain actually needs, Node.js 22.22.1 and pnpm 12; `tests/toolchain.test.ts` checks that the Node floor is not below any direct dependency's requirement. The toolchain also includes TypeScript, Prettier (print width 120), ESLint, husky, lint-staged and commitlint.

Website type checking uses TypeScript 7's `tsc`. Dependencies follow [Microsoft's recommended dual-package aliasing](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6-0): `@typescript/native` points at TypeScript 7, and `typescript` points at the `@typescript/typescript6` compatibility package for the Next.js build. Keep both aliases so the website can check with TypeScript 7 while Next.js continues to use the TypeScript 6-compatible API. The isolated `video/` project keeps its own TypeScript 6 alias; its `pnpm typecheck` runs `tsc6 --noEmit`, not the website's TypeScript 7 checker. `tsconfig.json` sets `useDefineForClassFields: true` explicitly: tsc and `node --test` already use define semantics for class fields with an ES2022 target, but Next.js's SWC only honors an explicit value and compiles with assignment semantics otherwise, so the build would differ from the tests.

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
pnpm check         # lint + typecheck + test
pnpm lint          # Oxlint (eslint-config-next's rules, type-aware ones through oxlint-tsgolint), then the CSS theme check
pnpm typecheck     # next typegen and TypeScript check
pnpm test          # node --test (tests/*.test.ts: inquiry logic, pricing, copy, metadata, legal documents, agent entry points, language, old-domain redirects, cache, security headers, theme), then vitest (tests/storefront/)
pnpm format:check  # Oxfmt check (pnpm format rewrites)
pnpm build         # next build
pnpm cf:preview    # OpenNext build, previewed in local workerd (port 8786)
pnpm cf:build      # full pre-release check: check, format:check, OpenNext build into .open-next/ and wrangler deploy --dry-run
pnpm cf:deploy     # deploy the existing .open-next/ output
```

`oxlint.config.ts` turns on the rules `eslint-config-next` (core-web-vitals and typescript) did, which Oxlint runs natively, the site's own restrictions, and the registry's `eslint/eslint-plugin-abnormal.mjs` as a JS plugin. Oxlint reads no CSS, so `pnpm lint` then runs `eslint/lint-css.mjs` (from the same registry item) for `abnormal/no-hardcoded-css`, with Tailwind's syntax and `--tolerant` for the `@keyframes` inside `@theme`, which that syntax does not read yet; it also hides other syntax errors, so the build's own CSS parse is what catches a missing brace. Oxfmt formats the repository with the options Prettier had (`.oxfmtrc.json`).

`pnpm install` installs the git hooks through `prepare`: before a commit, lint-staged processes only staged files (code goes through `oxlint --fix` and then `oxfmt`, stylesheets through the CSS theme check), and commitlint checks the commit message against Conventional Commits. Dependabot checks the website and isolated video npm roots and root GitHub Actions every Monday. pnpm 12's default two-document lockfile supports Dependabot version updates but does not populate GitHub's dependency graph for vulnerability alerts or security update PRs. The one-document `pmOnFail: ignore` workaround is pilot-only and is not adopted here because it disables pnpm's pinned-version enforcement and download behavior.

## Project structure

```text
src/
  app/            Routes: [locale]/ every page once, for English (default language, at the root through a rewrite) and Chinese (/zh/); global-not-found.tsx is the 404
  components/     Page sections such as SiteLayout, header, Hero (the product tabs), Features (the feature wall), FAQ and the inquiry dialog; ui/ holds components installed from the registry
  content/legal/  Privacy policy and terms of service written in MDX, one set each in zh/ and en/
  content/help/   Help center articles, one file per language (see "Help center" in docs/content-pages.md)
  content/security/  The security and privacy overview, one file per language
  content/claude/  The Claude connector page, one file per language, and the connector URL and commands (commands.ts)
  storefront/     Shop, redeem page, buyer account and guide, and the Worker's API proxy to mail (see docs/storefront.md)
  data/site.ts    Public contact details, buyer-journey addresses (linksFor), promo videos (promoVideos) and desktop client download addresses
  i18n/           Chinese and English copy (zh.ts, en.ts, types.ts) and language path helpers (paths.ts)
  lib/            pricing.ts what the pages, Markdown and structured data say about a plan; inquiry.ts pure functions for inquiry copy and contact details; metadata.ts page SEO and social cards; structured-data.ts structured data (JSON-LD); legal.ts frontmatter validation and table of contents for the legal documents; template.ts copy templates; time.ts media times for the video player; pages.ts page list; markdown.ts and negotiate.ts Markdown and content negotiation for agents; cache.ts browser cache headers; range.ts byte ranges for the promo videos; security.ts security headers of every Worker response
  styles/         abnormal.css and abnormal-fonts.css come from the registry; global.css holds the site's own breakpoints and global rules
public/           Fonts, social images (og/), promo videos (video/) and other files served directly by the static asset service
scripts/          og-images.ts: generates the social images in public/og/; alias.ts resolves `~/` for code Node runs directly (tests, scripts)
video/            Remotion project for the promo video, rendered into public/video/ (see "Promo video" in docs/home-page.md)
tests/            Regression tests for inquiry logic, copy structure, page metadata, legal documents, agent entry points, cache and security headers and theme behavior; tests/storefront/ holds the storefront's Vitest suite
open-next.config.ts  OpenNext configuration: prerendered output lives in read-only static assets
worker.ts            Worker entry: the storefront API, the old onboard domain's redirects, Markdown content negotiation, the language redirect, cache headers and security headers
wrangler.jsonc       Cloudflare Worker and static asset configuration
```

Layout, typography, states and responsive design all use Tailwind utilities. Only `Header`, `ThemePicker`, `InquiryDialog`, the footer year's `CurrentYear`, the video player, the home page's plans (`HomePricing`) and the price calculator (`PriceCalculator`), the help center's search (`HelpSearch`), the address check (`AddressCheck`), the copy button of the download page's install commands (`CommandLine` renders the registry's `CodeBlock` on the server) and its "For this computer" badge and phone note (`DownloadHint`) and the table of contents that follows the section being read on the help, security, legal and guide pages (the registry's `Toc`, through `SectionToc`, marking its link `aria-current="location"`) are client components on the site's own pages; everything else is a server component, prerendered at build time (the pricing and download pages per request). Prerendered content does not change until the next deploy, so server components do not show the current time directly: the footer copyright year is first filled with the build-time year, and `CurrentYear` replaces it in the browser with the year of the visit. The Worker runtime cannot read project files with `fs`, so the legal documents are compiled from MDX into components at build time. To open the inquiry dialog from anywhere on a page, use `InquiryButton` (`product` sets the preselected service).

## Configuring business details

Contact details are in `src/data/site.ts`; service and pricing copy is in `src/i18n/zh.ts` / `en.ts`:

- `site.contact.wechat`: the real WeChat ID.
- `site.contact.email`: the real inquiry email address; the email inquiry button fills in the selected service type, duration and needs.
- `site.contact.telegram`: a full `https://t.me/...` link. A valid Telegram link takes priority; when invalid, it falls back to email.
- `services.products` (one set in each copy): the services the inquiry dialog offers to ask about, with the Mail product; the home page no longer lists them as cards.
- `linksFor` (site.ts) with `start.entries` (copy): linked-site addresses and the home page entry cards; the copy references addresses by `link` key.

These settings are published on the web pages, so never put keys, passwords or private information in them. Changes committed to `main` are rebuilt and deployed automatically.

When no contact details are configured, the page clearly says "Contact channels are coming soon". The inquiry dialog only composes and copies the request inside the browser; it sends no data, creates no orders and takes no payments. Specific plans, fees and service terms are confirmed in advance.
