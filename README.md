# Abnormal

[Live site](https://abnormalhq.com/)

This repository contains the English and Chinese website for Abnormal Mail and Doppel. Mail gives people different addresses for their roles. Doppel runs browser tasks on their own devices with a saved identity or a temporary session.

- Visitors can explore the inbox and calendar, try WebMail on a sample account, check an address and compare live prices.
- [Mail](https://abnormalhq.com/mail/) has a page for its features, privacy and apps.
- [Doppel](https://abnormalhq.com/doppel/) explains the browser automation plugin. Its [plans](https://abnormalhq.com/doppel/pricing/) and [downloads](https://abnormalhq.com/doppel/download/) are pages of their own. The console handles checkout and license activation.
- The storefront (shop, redeem page, buyer account and guide, once the separate onboard site) sells mailboxes and activates them,
  including team plans sold per mailbox and mailboxes on the buyer's own domain, on plans that offer them. Setup help goes through
  the inquiry dialog.

Built with Next.js (App Router), Tailwind CSS 4 and TypeScript, with UI components from
[Abnormal's shadcn registry](https://github.com/abnormalhq/ui). Pages are prerendered at build time (except the pricing,
comparison and download pages and Doppel's own two, which render per request) and run on a Cloudflare Worker through
[@opennextjs/cloudflare](https://opennext.js.org/cloudflare). GitHub Actions checks every push to `main` and deploys it once CI
passes.

## Quick start

```sh
pnpm install
pnpm dev           # http://localhost:4320, with mock storefront APIs
pnpm check         # lint + format check + knip + typecheck + test
```

Toolchain versions, every script, ports and the local Worker preview are in [docs/development.md](docs/development.md).

## Documentation

| Document                                                              | What it covers                                                                                                         |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [Storefront](docs/storefront.md)                                      | Shop, redeem page, buyer account and guide: page flow, discount codes, seat plans, own domains, code, API proxy, mocks |
| [Pricing and the address check](docs/pricing.md)                      | The pricing page, the price calculator, plan cards and the "Check your address" form                                   |
| [Deployment](docs/deployment.md)                                      | The GitHub Actions deploy, the Cloudflare token, rolling back, domains and deploying by hand                           |
| [Development](docs/development.md)                                    | Toolchain, commands, ports, project structure and where business details are configured                                |
| [Chinese and English](docs/languages.md)                              | Language routes, the language redirect and cookie, and the rules for the two copies                                    |
| [Content pages](docs/content-pages.md)                                | Help center, security overview, comparison, Claude connector page, developer docs redirects, legal pages               |
| [Home page](docs/home-page.md)                                        | The product tour, interactive WebMail demo, promo video and screenshots                                                |
| [Coast artwork](docs/coast-art.md)                                    | Day and night backgrounds, portrait variants and generation prompts                                                    |
| [Working with the other sites](docs/other-sites.md)                   | Webmail, the status page, the download page and the header and home page layout                                        |
| [Agents, search engines and security headers](docs/agents-and-seo.md) | `llms.txt`, Markdown pages and content negotiation, IndexNow, metadata and structured data, security headers           |
| [Design and styling](docs/design.md)                                  | The visual design, appearance themes, registry components, styling and accessibility                                   |
| [Browser storage and privacy](docs/privacy.md)                        | The `abnormal_lang` cookie, what stays in `sessionStorage`, and what the privacy policy says                           |
| [Storefront API](docs/storefront-api.md)                              | The API contract with mail; [onboard-contract.json](docs/onboard-contract.json) is the same in data form               |

## License

The code is under the [MIT License](LICENSE). It does not cover the Abnormal name, logo and other brand assets, the site's copy and screenshots, or the fonts in `public/fonts` (Bricolage Grotesque, Manrope, IBM Plex Mono), which keep their own SIL Open Font License.
