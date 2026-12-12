/**
 * Sample responses of the shop API, shaped after mail's implementation (apps/console/src/lib/shop/public.ts and customers.ts,
 * packages/core/src/lib/shop/subscriptions.ts and each endpoint's route.ts).
 * The client parser (tests/storefront/shop-api.test.ts) and the development mock API (tests/storefront/shop-mock.test.ts) are both tested against them, so three sides share one contract.
 * When mail changes a response shape, change this first.
 */

export const ORDER_ID = "abcdefghijklmno";
export const SUBSCRIPTION_ID = "subscription001";

/** GET /api/shop/catalog: card payment on, USDT off (contract version 4: a card and USDT are the only ways of paying). */
export const catalogResponse = {
  available: true,
  payment: { stripe: { currency: "usd" }, usdt: null },
  products: [
    {
      id: "productabcdefgh",
      name: "月付邮箱",
      description: "",
      domains: ["abnormal.bid"],
      mailboxCount: 1,
      quotaMb: 1024,
      codeExpiresDays: 30,
      periodDays: 30,
      fiatPriceMinor: 499,
      enabled: true,
      created: "2026-09-01T00:00:00.000Z",
      updated: "2026-09-01T00:00:00.000Z",
      quotaSupportedByDomain: { "abnormal.bid": true },
    },
  ],
  onboardUrl: "https://onboard.abnormalhq.com/",
  // Always present since mail #221: whether a discount code can be used right now, i.e. whether to offer the field.
  coupons: true,
};

/**
 * GET /api/shop/orders?id=...: a paid card subscription purchase order. `order` is mail's public projection (PUBLIC_ORDER_FIELDS, i.e.
 * publicOrderFields in docs/onboard-contract.json, checked by tests/storefront/contract.test.ts), without merchant id, transaction id or internal row id.
 */
export const orderResponse = {
  order: {
    trial: false,
    trialUpgrade: false,
    seatsAdded: 0,
    id: ORDER_ID,
    productName: "月付邮箱",
    originalPriceCents: 499,
    discountPercent: 0,
    priceCents: 499,
    domains: ["abnormal.bid"],
    mailboxCount: 1,
    quotaMb: 1024,
    codeExpiresDays: 30,
    kind: "purchase",
    periodDays: 30,
    renewPriceCents: 499,
    subscriptionId: null,
    periods: 1,
    provider: "stripe",
    currency: "usd",
    // An order without a discount code: mail publishes "" and 0.
    couponCode: "",
    couponDiscountCents: 0,
    status: "paid",
    created: "2026-09-22T00:00:00.000Z",
    paidAt: "2026-09-22T00:01:00.000Z",
    quotaSupportedByDomain: { "abnormal.bid": true },
  },
  code: "ABCD-EFGH-JKLM-NPQR",
  codeStatus: "available",
  onboardUrl: "https://onboard.abnormalhq.com/",
  subscription: {
    currentPeriodEnd: "2026-10-22T00:01:00.000Z",
    state: "active",
    renewToken: "signed.renewal.token",
    provider: "stripe",
    autoRenew: true,
  },
};

/**
 * POST /api/shop/renewal: renewal info of a manual subscription (one first paid in a way the shop no longer takes, or a
 * trial's upgrade), renewed by hand with a one-time card payment at its card price.
 */
export const renewalResponse = {
  subscriptionId: SUBSCRIPTION_ID,
  productName: "月付邮箱",
  mailboxCount: 1,
  periodDays: 30,
  renewPriceCents: 499,
  currency: "usd",
  currentPeriodEnd: "2026-10-22T00:00:00.000Z",
  state: "grace",
  mailboxes: ["alice@abnormal.bid"],
  maxPeriods: 12,
  hasContactEmail: true,
  provider: "manual",
  autoRenew: false,
};

/**
 * GET /api/shop/account: one manual subscription, one card purchase order, one unpaid renewal order (by card), and one order
 * paid in a way the shop no longer takes (`legacy`).
 */
export const accountResponse = {
  email: "buyer@example.com",
  hasPassword: false,
  google: { email: "buyer@gmail.com" },
  subscriptions: [
    {
      id: SUBSCRIPTION_ID,
      productName: "月付邮箱",
      state: "active",
      currentPeriodEnd: "2026-10-22T00:00:00.000Z",
      periodDays: 30,
      renewPriceCents: 499,
      mailboxCount: 1,
      mailboxes: ["alice@abnormal.bid"],
      renewToken: "signed.renewal.token",
      provider: "manual",
      autoRenew: false,
      currency: "usd",
      fiatRenewMinor: 499,
    },
  ],
  orders: [
    {
      id: ORDER_ID,
      kind: "purchase",
      productName: "月付邮箱",
      priceCents: 499,
      periods: 1,
      periodDays: 30,
      status: "paid",
      provider: "stripe",
      currency: "usd",
      created: "2026-09-22T00:00:00.000Z",
      paidAt: "2026-09-22T00:01:00.000Z",
      code: "ABCD-EFGH-JKLM-NPQR",
      codeStatus: "available",
      // An order without a discount code: "" and 0, as on the order itself.
      couponCode: "",
      couponDiscountCents: 0,
    },
    {
      id: "renewal00000001",
      kind: "renewal",
      productName: "月付邮箱",
      priceCents: 998,
      periods: 2,
      periodDays: 30,
      status: "pending",
      provider: "stripe",
      currency: "usd",
      created: "2026-10-20T00:00:00.000Z",
      paidAt: null,
      code: null,
      codeStatus: null,
      couponCode: "",
      couponDiscountCents: 0,
    },
    {
      id: "legacyorder0001",
      kind: "purchase",
      productName: "月付邮箱",
      priceCents: 750,
      periods: 1,
      periodDays: 30,
      status: "paid",
      provider: "legacy",
      currency: "",
      created: "2026-08-20T00:00:00.000Z",
      paidAt: "2026-08-20T00:01:00.000Z",
      code: "WXYZ-EFGH-JKLM-NPQR",
      codeStatus: "used",
      couponCode: "",
      couponDiscountCents: 0,
    },
  ],
};

/**
 * The catalog's `payment.usdt` while USDT is on (`shop.usdt.catalogFields`): TRON's testnet and its USDT contract, TRON being
 * the one chain mail offers there (`shop.usdt.catalogChainFields`).
 */
export const usdtCatalogPayment = {
  currency: "usdt",
  network: "nile",
  contract: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
  chains: [{ chain: "tron", name: "TRON", standard: "TRC-20", contract: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf" }],
};

/** The same on mainnet with BNB Smart Chain, Ethereum and Solana offered too. */
export const usdtCatalogChains = {
  currency: "usdt",
  network: "mainnet",
  contract: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
  chains: [
    { chain: "tron", name: "TRON", standard: "TRC-20", contract: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t" },
    {
      chain: "bsc",
      name: "BNB Smart Chain",
      standard: "BEP-20",
      contract: "0x55d398326f99059fF775485246999027B3197955",
    },
    { chain: "ethereum", name: "Ethereum", standard: "ERC-20", contract: "0xdAC17F958D2ee523a2206206994597C13D831ec7" },
    { chain: "solana", name: "Solana", standard: "SPL", contract: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB" },
  ],
};

/**
 * POST /api/shop/pay/usdt for an unpaid USDT order (`shop.usdt.payFields`): the order's own address, the original order total as a
 * decimal string and in hundredths, and what the chain shows so far (received: confirmed; confirming: seen, not confirmed).
 */
export const usdtPayResponse = {
  status: "open",
  chain: "tron",
  standard: "TRC-20",
  network: "nile",
  token: "USDT",
  contract: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
  address: "TUEZSdKsoDHQMeZwihtdoBiN46zxhGWYdH",
  amount: "12.34",
  amountMinor: 1234,
  received: "0.00",
  confirming: "0.00",
};
