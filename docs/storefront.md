# Storefront: shop, redeem page, account and guide

The storefront used to be its own site, onboard, at `onboard.abnormalhq.com`; it now lives here, under `src/storefront/`, with the same pages, flows and API. Merchant credentials, products, orders, redeem codes and mailboxes all stay in [mail](https://github.com/abnormalhq/mail) (mailhq); this site renders the pages and proxies the API.

| Page                                                                   | English              | Chinese                 |
| ---------------------------------------------------------------------- | -------------------- | ----------------------- |
| Buy a mailbox                                                          | `/shop/`             | `/zh/shop/`             |
| Order (payment return, code collection)                                | `/shop/orders/?id=…` | `/zh/shop/orders/?id=…` |
| Renewal                                                                | `/shop/renew/?t=…`   | `/zh/shop/renew/?t=…`   |
| My account (sign-up, sign-in, mailbox management, orders and renewals) | `/shop/account/`     | `/zh/shop/account/`     |
| Redeem a code and activate mailboxes                                   | `/redeem/`           | `/zh/redeem/`           |
| Guide (after activation: webmail, mail apps, Claude and ChatGPT)       | `/guide/`            | `/zh/guide/`            |

The order, renewal and account pages depend on a purchase or login session: they are `noindex`, have no Markdown version and are not in the sitemap (`sessionPagePaths` in `src/lib/pages.ts`), but the language redirect applies to them with their query string kept, and the header language toggle carries their own parameters (order number, renewal token, login and reset tokens; `switchHref` in `src/i18n/paths.ts`). Webmail (`https://webmail.abnormalhq.com/`) are mail's, and the status page (`https://status.abnormalhq.com`) is its own site (abnormalhq/status) built on mail's data; the webmail sign-in page and the status page link back here.

## Page flow

1. **Redeem code**: once all 16 characters are typed it is checked against mailhq, showing the domains it can activate, its expiry and how many mailboxes are left; missing, used-up, expired and disabled codes are all reported at this step.
2. **Domain and count**: pick a domain when the code allows several, and a count when more than one can be activated (at most 20 per request).
3. **Accounts**: one row per mailbox; the username is validated live against mailhq's rules, checked for duplicates and, after a half-second pause, for availability; the password is 8 to 128 characters without whitespace, or "generated randomly".
4. **Notification address** (optional): after activation mailhq sends a copy of the new mailbox's address, password and server addresses there.
5. **Activate**: successes are listed with the IMAP / SMTP servers and the webmail entry (passwords are shown only this once, with confetti when everything activates; until a copy has been emailed, the browser asks before the page is reloaded, closed or left in the same tab, except by "Redeem again"); failures stay in the form with the reason beside them.

Buying happens at `/shop/` with a card (Stripe) or USDT on TRON (TRC-20, sent to an address of the order's own and confirmed on chain); the order page collects the code after payment, and "My account" manages mailboxes, orders and subscriptions. Linux DO Credit (LDC) was retired in contract version 4: orders paid with it are published as `legacy` and stay readable, their codes keep working, and a subscription first paid with it is renewed by hand with a card.

The checkout shows what it is doing. The shop page and the order page hold the shape of what is loading (grey blocks, not a sentence), plans and panels rise into place, the button that was pressed carries a spinner while the order is created, and a refused checkout is scrolled into view. The order page has a three-step progress line (order created, payment, code; `orderSteps` in `src/storefront/lib/order-progress.ts`) and says so while it is watching for the payment. A payment made in this tab is celebrated once, with the confetti of the redeem page: the order page notes an order it showed as pending in the tab's `sessionStorage` (`abnormal-order-awaiting`), so the celebration survives the trip to the payment page and back, and an order that was paid another day opens without it. All of it stops under reduced motion (the theme's rule in `src/styles/abnormal.css`); the storefront's own keyframes are in `src/styles/global.css`.

## Discount codes

"I have a discount code" on the shop page opens a field. "Apply" previews the code against the plans on the page in one request (`POST /api/shop/coupon` with up to 8 `{ productId, provider }` entries, which mail counts as one guess; a larger catalog takes further requests, at most 4 per press, since mail limits code guesses to 10 per 10 minutes per IP and counts previews and checkouts together), and each plan then shows its price with the code, or that the code cannot be used for it. A mail before that form answers 400 to it and is asked plan by plan instead. mail gives one answer for every reason a code cannot be used, so the page shows one sentence and no reason. Whatever is in the field is sent with checkout, for a card and USDT alike: mail prices the order with it or refuses the checkout, so a typed code is never dropped silently.

mail publishes an order's code and what it took off (`couponCode`, `couponDiscountCents`, in `docs/onboard-contract.json` since mail #221), and the order page and the account page's order list show them. A mail before that published neither, and published an order with a code and no plan discount with its original price equal to the price paid; for such a backend the shop page still keeps the code and the price before it in the tab's `sessionStorage` (`abnormal-coupon`, `src/storefront/lib/coupon.ts`) for each order it creates with a code, and the order page shows "Discount code WELCOME, −1.00 USD" with the earlier price struck through from the difference. That storage is only the fallback for such an older backend: mail's own fields win whenever an order carries them, and the account page never reads it. In another browser an order of an older backend shows its price without the breakdown. The catalog's `coupons` flag decides whether the field is offered: mail always sends it, `false` hides the field without a request and `true` shows it; without the flag (an older mail) it is offered and disappears when the preview answers 404.

## Mailboxes for a team: plans sold per mailbox

mail sells a plan in one of two ways: fixed (a set number of mailboxes at one price) or per seat, where the buyer chooses how many mailboxes to pay for. Seat plans come under `seatProducts` in the catalog, apart from `products`, and the pages show them only when the key is there; a backend without them changes nothing.

- **Shop page**: a seat plan's card shows the price per mailbox, a quantity stepper within the plan's range and the total for either way of paying. The total is mail's: the page asks `POST /api/shop/quote` for the quantity on the card, one request per plan for every way of paying on offer (`src/storefront/lib/quote.ts`: a change of quantity waits 350 ms and cancels the request before it, answers are remembered, and a rate limit is waited out), and shows the quote's total, the price before the plan's discount and what each later period costs; it multiplies and rounds no money itself. While there is no quote (one on its way, the rate limit, a failed request, or a mail before the endpoint, which answers `404` and is then never asked again) the card shows the figure the page works out by mail's own rule (`seatOrderPrice` in `src/storefront/lib/catalog.ts`), marked as an estimate, as it did before quotes; mail prices the order at checkout either way and the order page shows what it charged. A quote mail refuses says why with a code: a total above what one order can charge closes that way of paying only, and a range that changed since the catalog was read moves the quantity into the new one. The range and the prices of one seat are read from the fields mail says them in outright (`minQuantity`, `maxQuantity`, `unitPriceCents`…), falling back to `seatMin`, `seatMax` and the plan's own price fields on a mail before them. Discount codes work as for fixed plans, previewed for the quantity on the card; the automatic quotes carry no code, since each quote with one is a guess against mail's limit on code guesses.
- **Prices** on the home page cards, the comparison table, the Markdown version and the structured data use per-mailbox wording for seat plans (`src/lib/pricing.ts`). A seat plan's offer is a unit price per mailbox with the range that can be bought.
- **Account page**: a seat subscription's group in "My mailboxes" shows seats used of total (`ShopSeats.tsx`). "Add seats" asks mail for the prorated price first and shows it before the confirm button; a USDT subscription (or one renewed by hand) then gets an order to pay on the order page, a card subscription is charged at once, and when the bank wants the buyer the seats rise only after Stripe confirms (the notice keeps the link to Stripe's invoice page and a refresh button). "Remove seats at renewal" takes the count and which mailboxes go; nothing changes before the renewal, and the removal can be cancelled until then.
- mail publishes an order that adds seats as a renewal order (kind `renewal`, one period) and gives the storefront no field to tell them apart, so the order page and the order list show it as a renewal order; the payment error on such an order says to add the seats again from the account, which is what mail asks for when the subscription was renewed after the order was priced.

The order quote and the four account routes (`account/seats/quote`, `add`, `remove`, `keep`) are proxied like the mailbox routes and are listed in `docs/onboard-contract.json` under `shop.quote.routes` and `shop.seats.routes` (contract version 3), with the fields of a seat plan, a quote and an account's seats; the contract tests check the Worker's route table and the parsers against them. A refusal about a quantity, a discount code, a plan or a buyer's domain carries a stable `code` and its text in both languages (`shop.refusalCodes`): the pages show the text of their own language and branch on the code. The contract, and every place mail's code differs from its own document, is under "Seat plans" in [storefront-api.md](storefront-api.md).

## Use my own domain

A buyer whose plan allows it (`customDomains` in the catalog) connects a domain they own from "My account", without an inquiry: `ShopDomains.tsx`, below "My mailboxes".

1. **Reserve**: enter a domain. mail refuses a name that is not a domain, a public suffix, the provider's own, or already in use; for the last it gives one sentence whoever has the name, and the page shows mail's sentence and adds nothing.
2. **Prove ownership**: the page shows the TXT record to publish, with copy buttons for its name, the part before the domain (which many DNS panels ask for) and its value, and until when the value works (7 days). "Verify" asks mail to look it up; a record that is not visible yet, or a rate limit, is shown as mail's reason or as a wait in minutes.
3. **Publish the mail records**: MX, SPF, DKIM, the DMARC suggestion and the optional client-discovery records, each with its purpose in plain words and its status in public DNS. The page checks again by itself, backing off (20 s, 30 s, 45 s, then every minute, six rounds), never while the tab is hidden, and then leaves a "Check again" button; DNS can take hours. Neither the site nor mail ever writes the buyer's DNS.
4. **Review and live**: a verified domain waits for the provider's approval unless the shop has switched that off. The page says so plainly and names no time, since mail defines none. Live, the domain is one more choice in the create-mailbox form of the orders whose plan allows own domains: mail lists it among the group's domains, and "My mailboxes" is read again when a domain goes live.

The panel is not rendered when the backend has no buyer domains (the list answers `404`) or the account has neither a plan that includes them nor a domain. The six routes (`account/domains`, `add`, `verify`, `check`, `refresh`, `remove`) are proxied with the account session cookie only, are never cached and never logged with a domain in them, and are listed in `docs/onboard-contract.json` under `shop.buyerDomains` (contract version 3) together with the statuses, phases, record statuses, types and purposes the client types against (`tests/storefront/domains.test.ts`). A refused verification says why with a code: an expired ownership value makes "Get a new value" the way on, and a domain that was verified meanwhile is read again. The contract, the mock's switches and the places mail's code differs from its document are under "Buyer domains" in [storefront-api.md](storefront-api.md).

## Code

```text
src/storefront/
  index.ts, content.ts,       The only modules the rest of the site imports (with the page components): catalog, address check and username
    server.ts                 rules; copy and Markdown; live catalog and metadata. oxlint.config.ts keeps the rest private
  i18n.ts, lib/shop-copy.ts   Copy of the redeem page and guide, and of the shop pages (both languages)
  config.ts, site.ts          Support email, default domain, webmail address; site address and the same-origin API prefix
  metadata.ts                 <head> of the storefront pages, through pageMetadata in src/lib/metadata.ts
  components/                 Onboard (redeem page), Guide, Shop, ShopOrder, ShopRenew, ShopAccount and their parts; onboard/ holds the redeem form's state machine
  lib/                        API clients (api.ts, shop.ts; catalog.ts is the part without a session: catalog, address check, money), redeem code / username / password rules (onboard.ts),
                              the pricing page's server-side catalog (catalog-server.ts, catalog-live.ts), the carried address (address.ts), Markdown of the storefront pages (markdown.ts)
  mock/                       In-memory redeem and shop APIs for next dev
  worker/                     The Worker's /api proxy to mail (index.ts redeem, shop.ts shop, proxy.ts shared) and the old domain's redirects (legacy.ts)
src/app/[locale]/{redeem,guide,shop}/       The pages
src/app/api/{onboard,shop}/…/route.dev.ts   The mock API endpoints, which exist only under next dev
docs/storefront-api.md      API contract with mailhq; docs/onboard-contract.json is the same in data form, byte for byte the same as mail's copy
tests/storefront/           Vitest: validation rules, API clients, mock APIs, the Worker proxy, the form state machine and the contract
```

`ShopHero` in `src/storefront/components/ShopParts.tsx` pairs storefront headings with the shared `PostageStamp`. `src/styles/storefront.css` styles the storefront layouts using the palette in `src/styles/coast.css`. The storefront's Tailwind breakpoints (`max-narrow:`, `max-tablet:`, `max-desk:`, `max-guide:`, `max-guide-lg:`) and animation keyframes live in `src/styles/global.css`. The Stripe payment form follows the effective theme on `<html data-theme>`.

## Backend API

The browser requests this site's own API, and `worker.ts` answers every `/api` request before OpenNext, calling mailhq internally through the `MAIL` Service Binding (`abnormalhq-mailhq`) by a path and method allowlist:

- `/api/onboard/cdk`, `username`, `redeem`: the three POST redeem endpoints.
- `/api/shop/catalog`, `orders`, `account`, `account/mailboxes`: GET; `address` (the address check, see [Pricing and the address check](pricing.md)): POST, without cookies; `coupon` (the discount code preview, see [Discount codes](#discount-codes)), `checkout`, `pay`, `pay/stripe`, `pay/usdt` (JSON, never a redirect; see "USDT payments" in [storefront-api.md](storefront-api.md)), `reconcile`, `renewal`, `renew` and the `account/*` endpoints (login, password, Google sign-in, mailbox management, seats, own domains): POST, except `account/domains` (the list): GET.
- `/api/status`: GET, the service status shown in the footer (state and 30-day availability, from mail's public status page; see "Service status" in [storefront-api.md](storefront-api.md)). Nothing of the browser's request is sent to mail for it, and the answer is cached for a minute.

The Worker keeps the browser's `Origin` and `CF-Connecting-IP` so mailhq can check the origin, rate-limit and verify Turnstile tokens; the redeem endpoints carry no cookies, and the shop endpoints forward only the `mailhq_shop` buyer cookie and the `mailhq_customer` account session (the `account/domains` routes the account session alone). Response headers are built by the Worker, API responses are never cached, and request bodies, passwords and redeem codes are never logged. `vars.MAIL_ORIGIN` in `wrangler.jsonc` (`https://console.abnormalhq.com`) is only the URL of internal requests, so mail's OpenNext recognises its own origin. The full contract is in [storefront-api.md](storefront-api.md).

On mail's side, `ONBOARD_ORIGIN` must list this site's origin, and the sales settings name the storefront address `https://abnormalhq.com` (mail then builds Chinese links under `/zh/`).

## Development

`pnpm dev` mounts mock APIs under `/api/onboard/` and `/api/shop/` (`src/storefront/mock/`), with errors in the page language. `/api/status` answers a fixed summary (`src/app/api/status/route.dev.ts`). These redeem codes can be tried directly:

| Redeem code           | Situation                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------- |
| `ABCD-EFGH-JKLM-NPQR` | Usable once, valid for 30 days                                                                            |
| `MULT-2345-6789-ABCD` | Usable three times, two domains to choose from, never expires                                             |
| `TEAM-TEAM-TEAM-TEAM` | Usable 1000 times (mail's cap), more than the 20 one request can activate                                 |
| `PART-PART-PART-PART` | Usable three times; the 2nd, 4th... of a batch fail with a simulated server error, to see partial success |
| `BARE-BARE-BARE-BARE` | Usable twice; `legacy.abnormalhq.com` simulates no support for the per-mailbox quota                      |
| `USED-USED-USED-USED` | Used up                                                                                                   |
| `EXPD-EXPD-EXPD-EXPD` | Expired                                                                                                   |
| `GONE-GONE-GONE-GONE` | Disabled                                                                                                  |

In the mock API `admin`, `support`, `postmaster`, `abuse`, `noreply`, `hello` and `kunish` are taken; a notification address ending in `@bounce.example` simulates a delivery failure. The demo plan at `/shop/` costs 4.99 USD by card, and paying only simulates success. The mock knows three discount codes: `WELCOME` (20% off everything), `CARD1` (1.00 USD off, card orders only) and `MONTHLY` (half off the monthly plan's first period); `MOCK_COUPONS=legacy pnpm dev` behaves like a backend with discount codes before mail #221 (no catalog flag, no several-plans preview, no code fields on orders) and `MOCK_COUPONS=off pnpm dev` like a backend without discount codes. The demo seat plan (1.99 USD a mailbox by card, or 0.60 USDT, 2 to 50 mailboxes) gives a seat subscription as soon as it is "paid": adding seats to a USDT one creates an order to pay, to a card one it applies at once, except that adding exactly 7 answers "payment required" (the seats arrive on the second refresh) and adding exactly 9 a declined card; `MOCK_SEATS=off pnpm dev` behaves like a backend without seat plans, and `MOCK_QUOTE=off pnpm dev` like a backend before contract version 3 (no order quote, a seat plan with only `seatMin` and `seatMax`, refusals without a code), to see the pages fall back. The monthly demo plan allows one own domain and the seat plan two; what a demo domain does is decided by the start of its name (`pending-`, `expired-`, `busy-`, `slow-`, `review-`, `suspended-`, `conflict-`, `error-`, `grace-`, `taken…`; any other name verifies, gets its records in place after two checks and is approved two checks later; the table is in [storefront-api.md](storefront-api.md)), `MOCK_DOMAIN_APPROVAL=off` makes a verified domain live at once and `MOCK_DOMAINS=off` behaves like a backend without buyer domains. The demo plans can also be paid with USDT on TRON's Nile testnet (1.50, 0.80 and 0.60 a seat): the order page shows a fixed demo address, pay/usdt sees the transfer on its third check (every 5 seconds) and confirms it on the fourth, nothing is sent anywhere; `MOCK_USDT=off pnpm dev` behaves like a backend without USDT. Mock login sends no email: login and registration links are printed in the dev server terminal; after login "My mailboxes" works on the demo orders, in memory only.

To try the real API against a local mail: in mail set `ONBOARD_ORIGIN=http://localhost:8786` in `.dev.vars` and run `pnpm cf:preview --port 8788`; here run `cp .dev.vars.example .dev.vars` and `pnpm cf:preview`, then open `http://localhost:8786`. When mail is not running the API answers `503` with `kind: "unavailable"` and never falls back to production.

## Retiring onboard

`onboard.abnormalhq.com` is a custom domain of this Worker (`routes` in `wrangler.jsonc`). `src/storefront/worker/legacy.ts` 301s every page there to the same page here (`/` → `/zh/redeem/`, `/en/shop/orders/?id=…` → `/shop/orders/?id=…` and so on, with the query string), and the API under `/api` keeps answering on that host, so links in mail already sent keep working. Buyers' purchase and login sessions were host cookies of the old domain, so they sign in again once.

The switch is done: the `abnormalhq-onboard` Worker and its repository are deleted, mail's sales settings point here,
and mail's `ONBOARD_ORIGIN` (with `redeem.storefrontOrigins` in both copies of
`docs/onboard-contract.json`) lists only `https://abnormalhq.com`. The old domain stays bound here so links already sent keep landing on the right page. The web addresses on `abnormal.bid` (`abnormal.bid`, `www.abnormal.bid`, `onboard.abnormal.bid`) were retired on 2026-11-24; only `www.abnormal.bid` still redirects here ([deployment.md](deployment.md)).
