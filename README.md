# Abnormal · Email service

[Live site](https://abnormalhq.com/)

The bilingual (Chinese and English) marketing site for the Abnormal email service, built with Next.js (App Router), Tailwind CSS 4 and TypeScript, with UI components from [Abnormal's shadcn registry](https://github.com/abnormalhq/ui). The site is the home of all of Abnormal: it introduces the email service, publishes its plans and prices, sells mailboxes and activates them (the storefront: shop, redeem page, buyer account and guide, which used to be the separate onboard site), and sends visitors on to webmail and service status; mailboxes for a team (plans sold per mailbox) and mailboxes on the buyer's own domain are bought and set up in the storefront too, on plans that offer them; setup help is still handled through the inquiry dialog. Pages are prerendered at build time (except the pricing and download pages, which render per request) and run on a Cloudflare Worker through [@opennextjs/cloudflare](https://opennext.js.org/cloudflare); the navigation menu, theme toggle and inquiry dialog are React client components. GitHub Actions checks every push to `main` and deploys it once CI passes.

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
| [Home page](docs/home-page.md)                                        | The Mail stage and feature wall, the interactive demo, the promo video and the WebMail screenshots                     |
| [Working with the other sites](docs/other-sites.md)                   | Webmail, the status page, the download page and the header and home page layout                                        |
| [Agents, search engines and security headers](docs/agents-and-seo.md) | `llms.txt`, Markdown pages and content negotiation, IndexNow, metadata and structured data, security headers           |
| [Design and styling](docs/design.md)                                  | The visual design, appearance themes, registry components and where styling lives                                      |
| [Storefront API](docs/storefront-api.md)                              | The API contract with mail; [onboard-contract.json](docs/onboard-contract.json) is the same in data form               |

## Other

- Uses native `<dialog>` and `<details>`, with keyboard operation, Esc to close, focus restoration and the reduced motion preference.
- Contains no analytics scripts or customer data storage; the only cookie is `abnormal_lang`, written when the language is switched by hand (see [Chinese and English](docs/languages.md)) and described in the privacy policy. An address picked in the address check stays in the tab's `sessionStorage` until the mailbox is created or the tab closes, which the privacy policy describes too. So does the discount code of an order placed with one (with the price before it, for the order page of a backend that does not publish the code with the order), until the tab closes. "Use my own domain" stores nothing in the browser; what mail keeps about a buyer's domain (the name with the account, the ownership record, its state, the activity log entries) is in the privacy policy under "Your own domain", and both languages of that text should be read by whoever is responsible for the policy before the feature is switched on in production.
- Fonts are self-hosted with the site; no third-party font service is requested.
- The hero's Mail stage is a real screenshot, not a live client; WebMail's sample-mailbox demo has its own section below the feature wall.

## License

The code is under the [MIT License](LICENSE). It does not cover the Abnormal name, logo and other brand assets, the site's copy and screenshots, or the fonts in `public/fonts` (Bricolage Grotesque, Manrope, IBM Plex Mono), which keep their own SIL Open Font License.
