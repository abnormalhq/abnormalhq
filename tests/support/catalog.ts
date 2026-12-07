/**
 * A catalog as GET /api/shop/catalog answers it (mail's getPublicShop), already through the client's parser: a one-time plan
 * and a subscription, both sold by card.
 */
import type { SeatProduct, ShopCatalog } from "~/storefront/lib/catalog.ts";

export const catalog: ShopCatalog = {
  available: true,
  payment: { stripe: { currency: "usd" } },
  products: [
    {
      id: "planonetimeabcd",
      name: "Solo",
      description: "One mailbox, paid once.",
      mailboxCount: 1,
      quotaMb: 1024,
      quotaSupportedByDomain: { "abnormalhq.com": true },
      codeExpiresDays: 30,
      domains: ["abnormalhq.com"],
      periodDays: 0,
      fiatPriceMinor: 750,
    },
    {
      id: "planmonthlyabcd",
      name: "Team | Monthly",
      description: "",
      mailboxCount: 5,
      quotaMb: 2560,
      quotaSupportedByDomain: { "abnormalhq.com": true, "abnormal.bid": true },
      codeExpiresDays: 0,
      domains: ["abnormalhq.com", "abnormal.bid"],
      periodDays: 30,
      fiatPriceMinor: 299,
    },
  ],
  onboardUrl: "https://abnormalhq.com/",
  addressCheck: true,
};

/**
 * A plan sold per mailbox, as mail lists it under `seatProducts`: every price is for one seat (1.99 USD by card), bought 2 to 50
 * at a time, and its buyer may connect two domains of their own.
 */
export const seatPlan: SeatProduct = {
  id: "planseatsabcdef",
  name: "Team seats",
  description: "Mailboxes for a team.",
  mailboxCount: 2,
  quotaMb: 2048,
  quotaSupportedByDomain: { "abnormalhq.com": true },
  codeExpiresDays: 30,
  domains: ["abnormalhq.com"],
  periodDays: 30,
  fiatPriceMinor: 199,
  customDomains: 2,
  minQuantity: 2,
  maxQuantity: 50,
  unitFiatPriceMinor: 199,
};

/** The same catalog with the seat plan on sale. */
export const seatCatalog: ShopCatalog = { ...catalog, seatProducts: [seatPlan] };
