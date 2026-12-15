/**
 * What the rest of the site (src/components, src/lib) may use of the storefront: the catalog, the address check, the
 * username rules and how plan names and sizes are written. Client components import it, so it stays free of server code and of the copy; that is in
 * ./content.ts, and the route-only parts (live catalog, metadata) are in ./server.ts. Pages render the storefront's
 * page components (StorePage, Shop, Onboard, Guide, ...) from ./components/ directly. oxlint.config.ts keeps everything
 * else in src/storefront/ private.
 */

export { normalizeUsername, usernameProblem } from "./lib/onboard.ts";
export { planName, sizeLabel } from "./lib/plan-text.ts";
export { forgetAddress, parseAddress, rememberAddress, shopHref, type ChosenAddress } from "./lib/address.ts";
export {
  catalogDomains,
  catalogPlans,
  checkAddress,
  formatMoney,
  formatUsdt,
  isSeatProduct,
  seatTotals,
  SHOP_PRICE_MAX_CENTS,
  ShopApiError,
  type SeatProduct,
  type ShopCatalog,
  type ShopProduct,
} from "./lib/catalog.ts";
export { shopCatalogQuery } from "./lib/catalog-query.ts";
