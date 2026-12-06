/**
 * Decisions of the order page's TanStack queries, kept apart from the components so they can be tested on their own.
 */
import type { PublicShopOrder } from "./shop.ts";

/**
 * The order query's structural sharing: a slower read that still finds the order pending must not replace a payment
 * already shown as confirmed (by the manual check, say). Any other answer replaces it, so a paid order read again
 * after its code was used shows that.
 */
export function keepConfirmedPayment(current: unknown, next: unknown): unknown {
  return (current as PublicShopOrder | undefined)?.order.status === "paid" &&
    (next as PublicShopOrder).order.status === "pending"
    ? current
    : next;
}

/**
 * Whether the catalog query's answer is current enough to fix a USDT order's chain by itself. The first address mail
 * gives fixes the order's chain for good, so a cached answer that is being read again does not decide, and neither
 * does one whose new read failed: the page then lets mail pick, as when the catalog cannot be read at all.
 */
export function catalogSettles(query: { data: unknown; isError: boolean; isStale: boolean; isFetching: boolean }) {
  return query.data !== undefined && !query.isError && !(query.isStale && query.isFetching);
}
