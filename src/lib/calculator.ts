/**
 * The calculator on the pricing page: how many mailboxes, and what each plan that sells that many costs
 * in total. A plan sold per mailbox fits any count in its range; a fixed plan fits its own count. The totals are worked out
 * the way the shop works out its fallback (seatTotals: the count times one mailbox's price), so they are shown as an
 * estimate: the shop asks mail for the order's price before checkout, and mail's is the one charged.
 * Like pricing.ts, this takes the copy as an argument and must not use TypeScript syntax Node cannot run directly.
 */
import type { Lang } from "~/data/site.ts";
import type { Copy } from "~/i18n/types.ts";
import {
  catalogPlans,
  formatMoney,
  formatUsdt,
  isSeatProduct,
  seatTotals,
  SHOP_PRICE_MAX_CENTS,
  type ShopCatalog,
  type ShopProduct,
  shopHref,
} from "~/storefront/index.ts";
import type { MarketingTranslator } from "~/i18n/translator.ts";
import { planView } from "./pricing.ts";

type PricingCopy = Pick<Copy["pricing"], "plan" | "compare" | "calculator">;

export interface CalculatorOption {
  id: string;
  name: string;
  /** The total for the count, and what it is in: "$5.99" + "by card / 30 days". */
  amount: string;
  unit: string;
  /** The USDT total beside a card total. */
  usdt?: string;
  /** What each later period costs, for a subscription. */
  renewal?: string;
  /** What the plan comes with, from its card: billing, storage, domains of one's own. */
  facts: string[];
  /** The shop with this plan and count chosen. */
  href: string;
}

/** A domain supplied by the shop, the buyer's own domain, or no preference. */
export const OWN_DOMAIN = "own";

function matchingPlans(catalog: ShopCatalog, domain: string) {
  const { payment } = catalog;
  return catalogPlans(catalog).flatMap((product) => {
    if (domain === OWN_DOMAIN ? !product.customDomains : domain && !product.domains.includes(domain)) return [];
    const seat = isSeatProduct(product) ? product : null;
    const card = payment.stripe ? (seat ? seat.unitFiatPriceMinor : product.fiatPriceMinor) : 0;
    const usdt = payment.usdt ? (seat ? seat.unitUsdtPriceMinor : product.usdtPriceMinor) : 0;
    if (!card && !usdt) return [];
    const min = seat ? seat.minQuantity : product.mailboxCount;
    // The ceiling applies separately to each payment method, in its own minor units. Keep a quantity if either works.
    const max = seat
      ? Math.min(
          seat.maxQuantity,
          Math.max(
            card ? Math.floor(SHOP_PRICE_MAX_CENTS / card) : 0,
            usdt ? Math.floor(SHOP_PRICE_MAX_CENTS / usdt) : 0,
          ),
        )
      : min;
    return min >= 1 && max >= min ? [{ product, min, max }] : [];
  });
}

/** The stepper always spans the full catalog so applying a filter never silently changes the requested quantity. */
export function calculatorRange(catalog: ShopCatalog): { min: number; max: number } | null {
  if (!catalog.available) return null;
  const plans = matchingPlans(catalog, "");
  if (plans.length === 0) return null;
  return { min: Math.min(...plans.map((plan) => plan.min)), max: Math.max(...plans.map((plan) => plan.max)) };
}

/** In a gap between plans offer the nearest purchasable quantity on each side, without picking one for the buyer. */
export function nearbyCounts(catalog: ShopCatalog, count: number, domain = ""): number[] {
  if (!catalog.available) return [];
  let lower = 0;
  let higher = Infinity;
  for (const { min, max } of matchingPlans(catalog, domain)) {
    if (max < count) lower = Math.max(lower, max);
    else if (min > count) higher = Math.min(higher, min);
    else return [];
  }
  return [lower, higher].filter((n) => Number.isFinite(n) && n > 0);
}

/** Every plan that sells exactly `count` mailboxes, in the catalog's order, with its total for them. */
export function calculatorOptions(
  catalog: ShopCatalog,
  count: number,
  lang: Lang,
  copy: PricingCopy,
  shop: string,
  intl: MarketingTranslator,
  domain = "",
): CalculatorOption[] {
  if (!catalog.available) return [];
  const { plan: t, calculator: c } = copy;
  const options: CalculatorOption[] = [];
  for (const { product, min, max } of matchingPlans(catalog, domain)) {
    if (count < min || count > max) continue;
    const seat = isSeatProduct(product) ? product : null;
    const view = planView(product, catalog.payment, lang, copy, shop, intl);
    const facts = [view.rows.billing, view.rows.storage, `${copy.compare.rows.domains} ${view.rows.domains}`];
    if (view.customDomains > 0) facts.push(view.rows.ownDomains);
    const { payment } = catalog;
    const currency = payment.stripe?.currency;
    // Each way of paying the shop offers for this plan, as the shop judges it: a card or USDT only for a plan with a price of
    // its own in them. A seat plan's totals come from the shop's fallback, each way on its own.
    let cardMinor: number | null;
    let usdtCents: number | null;
    if (seat) {
      const totals = seatTotals(seat, count, {
        card: Boolean(currency && seat.unitFiatPriceMinor),
        usdt: Boolean(payment.usdt && seat.unitUsdtPriceMinor),
      });
      cardMinor = totals.card;
      usdtCents = totals.usdt;
    } else {
      cardMinor = currency && product.fiatPriceMinor ? product.fiatPriceMinor : null;
      usdtCents = payment.usdt && product.usdtPriceMinor ? product.usdtPriceMinor : null;
    }
    const days = product.periodDays ?? 0;
    const length = period(product, t, intl);
    const card = cardMinor !== null && currency ? formatMoney(cardMinor, currency, lang) : null;
    // Two decimals without the token's name: the unit after it says USDT.
    const usdt = usdtCents !== null ? formatUsdt(usdtCents).replace(/ USDT$/, "") : null;
    // The headline is in the first way the plan can be paid: a card, then USDT. With neither, nothing can buy it.
    let amount: string;
    let unit: string;
    if (card) {
      amount = card;
      unit = days > 0 ? intl("pricing.plan.cardUnitPeriod", { period: length }) : t.cardUnitOnce;
    } else if (usdt) {
      amount = usdt;
      unit = days > 0 ? intl("pricing.calculator.usdtUnitPeriod", { period: length }) : c.usdtUnitOnce;
    } else {
      continue;
    }
    // Show renewal terms for each method separately. Only the card renews automatically.
    const renewal = days > 0 && card ? intl("pricing.plan.cardRowPeriod", { price: card, period: length }) : null;
    const terms = [
      renewal && usdt
        ? `${copy.compare.rows.card} · ${renewal}`
        : renewal
          ? intl("pricing.calculator.renewal", { price: renewal })
          : null,
      days > 0 && usdt ? t.usdtManual : null,
    ].filter(Boolean);
    options.push({
      id: product.id,
      name: product.name,
      amount,
      unit,
      ...(card && usdt
        ? {
            usdt: intl(days > 0 ? "pricing.calculator.usdtPeriod" : "pricing.calculator.usdtOnce", {
              price: usdt,
              period: length,
            }),
          }
        : {}),
      ...(terms.length ? { renewal: terms.join(" · ") } : {}),
      facts,
      href: seat ? shopHref(shop, { plan: seat.id, seats: count }) : view.href,
    });
  }
  return options;
}

function period(product: ShopProduct, t: PricingCopy["plan"], intl: MarketingTranslator): string {
  const days = product.periodDays ?? 0;
  return days === 1 ? t.oneDay : intl("pricing.plan.days", { days });
}
