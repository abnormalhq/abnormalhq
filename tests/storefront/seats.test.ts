import { readFileSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import {
  addSeats,
  catalogPlans,
  clampSeats,
  createShopOrder,
  getAccount,
  getAccountMailboxes,
  getShopCatalog,
  getShopOrder,
  keepSeats,
  parseShopCatalog,
  previewCoupon,
  quoteSeats,
  removeSeats,
  seatCardPrice,
  seatTotals,
  ShopApiError,
} from "~/storefront/lib/shop";
import { shopCopy, shopError, shopIntl } from "~/storefront/lib/shop-copy";
import {
  MOCK_SEATS_CARD_DECLINED,
  MOCK_SEATS_PAYMENT_REQUIRED,
  MOCK_USDT_SEEN_AT,
  MockShopStore,
  SEAT_PRODUCT,
} from "~/storefront/mock/shop";
import { mockBrowser as browser } from "./fixtures/mock-browser";
import { storefrontApi as worker, type StorefrontEnv } from "~/storefront/worker/index";
import { SEAT_ROUTES } from "~/storefront/worker/shop";
import { catalogResponse } from "./fixtures/shop-contract";

/**
 * Seat plans ("Seat plans" in docs/storefront-api.md, mail's docs/shop.md "Seat-based plans"): the catalog's `seatProducts`, the
 * quantity at checkout and in the code preview, the seats of a subscription on the account page, the Worker's four routes and the
 * dev mock. The samples are shaped after mail's code (apps/console/src/lib/shop/public.ts, seats.ts and the seats routes).
 */

const siteOrigin = "https://abnormalhq.com";
const mailOrigin = "https://console.abnormalhq.com";
const NOW = Date.parse("2026-09-22T00:00:00Z");
const DAY = 86_400_000;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** A seat plan as mail's getPublicShop publishes it: every field of a product plus kind, seatMin, seatMax and customDomains. */
const seatProduct = {
  id: "seatplanabcdefg",
  kind: "seat",
  seatMin: 2,
  seatMax: 50,
  customDomains: 2,
  name: "团队邮箱",
  description: "",
  domains: ["abnormal.bid"],
  mailboxCount: 2,
  quotaMb: 2048,
  codeExpiresDays: 30,
  periodDays: 30,
  fiatPriceMinor: 199,
  enabled: true,
  created: "2026-09-01T00:00:00.000Z",
  updated: "2026-09-01T00:00:00.000Z",
  quotaSupportedByDomain: { "abnormal.bid": true },
};

/** A group of GET account/mailboxes for a seat subscription (mail's customerSeats). */
const seats = {
  seats: 5,
  seatsNext: null,
  min: 2,
  max: 50,
  seatPriceCents: 60,
  provider: "usdt",
  currency: "usdt",
  periodEnd: "2026-10-22T00:00:00.000Z",
  removing: [],
};
const group = {
  orderId: "abcdefghijklmno",
  productName: "团队邮箱",
  code: "ABCD-EFGH-JKLM-NPQR",
  codeStatus: "available",
  usesLeft: 4,
  mailboxLimit: 5,
  codeExpires: null,
  domains: ["abnormal.bid"],
  locked: false,
  seats,
  mailboxes: [
    { id: "mailboxabcdefgh", email: "a@abnormal.bid", status: "active", quotaMb: 2048, usageMb: 1, created: "x" },
  ],
};
const mailboxes = { groups: [group], servers: {}, webmail: null };

function respond(body: unknown, status = 200, headers: HeadersInit = {}) {
  const calls: { url: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    calls.push({ url, body: init?.body === undefined ? undefined : JSON.parse(String(init.body)) });
    return Response.json(body, { status, headers });
  });
  return calls;
}

/* ---- The catalog ---- */

test("catalog: seat plans come under seatProducts, and products keeps ignoring them", async () => {
  respond({ ...catalogResponse, seatProducts: [seatProduct] });
  const catalog = await getShopCatalog();
  expect(catalog.products.map((product) => product.id)).toStrictEqual(["productabcdefgh"]);
  expect(catalog.seatProducts).toStrictEqual([
    {
      id: "seatplanabcdefg",
      name: "团队邮箱",
      description: "",
      mailboxCount: 2,
      quotaMb: 2048,
      quotaSupportedByDomain: { "abnormal.bid": true },
      codeExpiresDays: 30,
      domains: ["abnormal.bid"],
      periodDays: 30,
      // A mail before the explicit fields (contract version 3): the range comes from seatMin and seatMax, and the price of
      // one seat from the plan's own price field.
      fiatPriceMinor: 199,
      customDomains: 2,
      minQuantity: 2,
      maxQuantity: 50,
      unitFiatPriceMinor: 199,
    },
  ]);
  expect(catalogPlans(catalog).map((product) => product.id)).toStrictEqual(["productabcdefgh", "seatplanabcdefg"]);
  // A backend before seat plans: no key, no seat plans, and the pages show none.
  const before = parseShopCatalog(catalogResponse);
  expect(before).not.toHaveProperty("seatProducts");
  expect(catalogPlans(before)).toHaveLength(1);
  // mail leaves the key out while no seat plan is on sale; an empty list reads the same.
  expect(parseShopCatalog({ ...catalogResponse, seatProducts: [] })).not.toHaveProperty("seatProducts");
  // A seat plan that slipped into `products` is a fixed plan to the parser: its seat fields are dropped, never half-read.
  const [stray] = parseShopCatalog({ ...catalogResponse, products: [seatProduct] }).products;
  expect(stray).not.toHaveProperty("seatMin");
  expect(stray).not.toHaveProperty("minQuantity");
  expect(stray).not.toHaveProperty("kind");
});

test("catalog: a seat plan with an unusable range or kind fails the whole answer, like any malformed plan", () => {
  for (const patch of [
    { kind: "fixed" },
    { kind: undefined },
    { seatMin: 0 },
    { seatMin: 3, seatMax: 2 },
    { seatMax: 1001 },
    { seatMax: "50" },
    { seatMin: 1.5 },
    { fiatPriceMinor: -1 },
    { customDomains: -1 },
  ]) {
    expect(
      () => parseShopCatalog({ ...catalogResponse, seatProducts: [{ ...seatProduct, ...patch }] }),
      JSON.stringify(patch),
    ).toThrow(ShopApiError);
  }
  expect(() => parseShopCatalog({ ...catalogResponse, seatProducts: {} })).toThrow(ShopApiError);
  // customDomains 0 says the same as absent.
  const plain = parseShopCatalog({ ...catalogResponse, seatProducts: [{ ...seatProduct, customDomains: 0 }] });
  expect(plain.seatProducts![0]).not.toHaveProperty("customDomains");
});

test("quantity: typed values are kept inside the plan's range", () => {
  // A catalog seat plan's range, and the old names an upgrade plan of the renewal page carries.
  for (const plan of [
    { minQuantity: 2, maxQuantity: 50 },
    { seatMin: 2, seatMax: 50 },
  ]) {
    expect([1, 2, 7.9, 50, 51, Number.NaN, -3].map((value) => clampSeats(value, plan))).toStrictEqual([
      2, 2, 7, 50, 50, 2, 2,
    ]);
  }
});

/* ---- Checkout and the code preview ---- */

test("quantity: each way of paying has its own limit, so one that can take the quantity stays open", () => {
  const both = { card: true, usdt: true };
  // 1,500.00 by card a seat is above one order's 1,000,000.00 at 700 seats; 19.99 USDT is far below it.
  const dear = { unitFiatPriceMinor: 150_000, unitUsdtPriceMinor: 1999 };
  expect(seatTotals(dear, 700, both)).toStrictEqual({
    card: null,
    usdt: 1_399_300,
    cardTooMany: true,
    usdtTooMany: false,
    tooMany: false,
  });
  // A way that is not offered is never "too many", and has no total.
  expect(seatTotals(dear, 700, { card: true })).toStrictEqual({
    card: null,
    usdt: null,
    cardTooMany: true,
    usdtTooMany: false,
    tooMany: true,
  });
  // Only when no way on offer can take it is the whole quantity refused.
  expect(seatTotals({ ...dear, unitUsdtPriceMinor: 250_000 }, 700, both).tooMany).toBe(true);
  expect(seatTotals(dear, 700, { card: false, usdt: true })).toMatchObject({ cardTooMany: false, tooMany: false });
  expect(seatTotals(dear, 2, both)).toMatchObject({ cardTooMany: false, usdtTooMany: false, tooMany: false });

  // The limit is mail's to say: once a refusal named another one (`maxTotalCents`), the estimate follows it.
  expect(seatTotals(dear, 700, both, 200_000_000)).toMatchObject({ cardTooMany: false, tooMany: false });
  expect(seatTotals(dear, 2, both, 250_000)).toMatchObject({ cardTooMany: true, usdtTooMany: false });

  // The page closes each button by its own way of paying, and says which one in both languages.
  const source = readFileSync("src/storefront/components/Shop.tsx", "utf8");
  expect(source).toMatch(/disabled=\{buying !== null \|\| !open\.card\}/);
  expect(source).toMatch(/disabled=\{buying !== null \|\| !open\.usdt\}/);
  for (const lang of ["en", "zh"] as const) {
    const t = shopCopy[lang];
    expect(new Set([t.seatTooMany, t.seatTooManyCard, t.seatTooManyUsdt]).size).toBe(3);
    expect(t.seatTooManyUsdt).toContain("USDT");
  }
});

test("checkout and the code preview send the quantity of a seat plan, and nothing new for a fixed plan", async () => {
  let calls = respond({ orderId: "abcdefghijklmno" }, 201);
  await createShopOrder("seatplanabcdefg", "en", "", "stripe", "WELCOME", 7);
  expect(calls[0]!.body).toStrictEqual({
    productId: "seatplanabcdefg",
    provider: "stripe",
    coupon: "WELCOME",
    quantity: 7,
  });
  await createShopOrder("productabcdefgh", "en");
  expect(calls[1]!.body).toStrictEqual({ productId: "productabcdefgh", provider: "stripe" });

  // The preview's amounts are for that many seats: the base is the whole order's price.
  calls = respond({
    valid: true,
    code: "WELCOME",
    provider: "usdt",
    currency: "usdt",
    basePriceCents: 420,
    discountCents: 84,
    priceCents: 336,
    firstPeriodOnly: true,
  });
  const quote = await previewCoupon("seatplanabcdefg", "usdt", "welcome", undefined, "en", 7);
  expect(calls[0]!.body).toStrictEqual({
    productId: "seatplanabcdefg",
    provider: "usdt",
    coupon: "welcome",
    quantity: 7,
  });
  expect([quote?.basePriceCents, quote?.priceCents]).toStrictEqual([420, 336]);
  await previewCoupon("productabcdefgh", "usdt", "welcome").catch(() => null);
  expect(calls[1]!.body).toStrictEqual({ productId: "productabcdefgh", provider: "usdt", coupon: "welcome" });
});

/* ---- The account's seats ---- */

test("account: a group's seats are read as mail sends them; null and absent mean no seats to change", async () => {
  respond(mailboxes);
  expect((await getAccountMailboxes())!.groups[0]!.seats).toStrictEqual(seats);
  respond({ ...mailboxes, groups: [{ ...group, seats: null }] });
  expect((await getAccountMailboxes())!.groups[0]!.seats).toBeNull();
  // A backend before seat plans sends no key.
  const old: Record<string, unknown> = { ...group };
  delete old.seats;
  respond({ ...mailboxes, groups: [old] });
  expect((await getAccountMailboxes())!.groups[0]).not.toHaveProperty("seats");

  const card = { ...seats, provider: "stripe", currency: "usd", seatsNext: 3, removing: ["mailboxabcdefgh"] };
  respond({ ...mailboxes, groups: [{ ...group, seats: card }] });
  expect((await getAccountMailboxes())!.groups[0]!.seats).toStrictEqual(card);
  // A manual subscription pays its seats by card; one that cannot be priced by card yet says so with no currency.
  for (const manual of [
    { ...seats, provider: "manual", currency: "usd", seatPriceCents: 199 },
    { ...seats, provider: "manual", currency: "", seatPriceCents: 0 },
  ]) {
    respond({ ...mailboxes, groups: [{ ...group, seats: manual }] });
    expect((await getAccountMailboxes())!.groups[0]!.seats).toStrictEqual(manual);
  }
  // A mail before contract version 4 says LDC: read as manual, with no price in a unit the shop no longer takes.
  respond({
    ...mailboxes,
    groups: [{ ...group, seats: { ...seats, provider: "ldc", currency: "", seatPriceCents: 300 } }],
  });
  expect((await getAccountMailboxes())!.groups[0]!.seats).toStrictEqual({
    ...seats,
    provider: "manual",
    currency: "",
    seatPriceCents: 0,
  });

  for (const patch of [
    { seats: 0 },
    { seats: 1001 },
    { seatsNext: 0 },
    { min: 0 },
    { min: 9, max: 3 },
    { seatPriceCents: -1 },
    { provider: "paypal" },
    // A card amount without its currency, or a USDT amount in another unit, cannot be shown.
    { provider: "stripe", currency: "" },
    { currency: "usd" },
    { currency: "" },
    { periodEnd: 5 },
    { removing: [1] },
    { removing: null },
  ]) {
    respond({ ...mailboxes, groups: [{ ...group, seats: { ...seats, ...patch } }] });
    await expect(getAccountMailboxes(), JSON.stringify(patch)).rejects.toBeInstanceOf(ShopApiError);
  }
});

test("account: a pending seat invoice keeps its target even when the returned link cannot be trusted", async () => {
  const card = { ...seats, provider: "stripe", currency: "usd" };
  const read = async (targetSeats: number, invoiceUrl: unknown) => {
    const pendingSeatPayment = { targetSeats, invoiceUrl };
    respond({ ...mailboxes, groups: [{ ...group, seats: { ...card, pendingSeatPayment } }] });
    return (await getAccountMailboxes())!.groups[0]!.seats!.pendingSeatPayment;
  };
  for (const url of ["https://invoice.stripe.com.example/i/demo", "http://invoice.stripe.com/i/demo", null]) {
    await expect(read(8, url)).resolves.toEqual({ targetSeats: 8, invoiceUrl: null });
  }
  for (const target of [5, 6.5, 1001]) await expect(read(target, null)).rejects.toBeInstanceOf(ShopApiError);
});

test("account: the quote, adding, removing and keeping are read strictly, each from its own route", async () => {
  const quote = {
    add: 2,
    seats: 7,
    provider: "usdt",
    currency: "usdt",
    priceCents: 412,
    exact: true,
    periodEnd: "2026-10-22T00:00:00.000Z",
  } as const;
  let calls = respond(quote);
  expect(await quoteSeats("abcdefghijklmno", 2, undefined, "en")).toStrictEqual(quote);
  expect(calls[0]).toMatchObject({ body: { orderId: "abcdefghijklmno", add: 2 } });
  expect(calls[0]!.url).toMatch(/\/api\/shop\/account\/seats\/quote$/);
  for (const patch of [
    // A quote for another count than the one asked about is not shown as this one's price.
    { add: 3 },
    { priceCents: 0 },
    { exact: "yes" },
    { provider: "stripe" },
    { seats: 0 },
  ]) {
    respond({ ...quote, ...patch });
    await expect(quoteSeats("abcdefghijklmno", 2), JSON.stringify(patch)).rejects.toBeInstanceOf(ShopApiError);
  }

  // Paid by hand (USDT, or a card for a manual subscription): an order to pay.
  calls = respond({ orderId: "seatorderabcdef" }, 201);
  expect(await addSeats("abcdefghijklmno", quote)).toStrictEqual({ kind: "order", orderId: "seatorderabcdef" });
  expect(calls[0]!.body).toEqual({ orderId: "abcdefghijklmno", add: 2 });
  expect(calls[0]!.url).toMatch(/\/api\/shop\/account\/seats\/add$/);
  // Card: charged at once, or waiting for the buyer at the bank with Stripe's invoice page.
  const card = { ...quote, provider: "stripe", currency: "usd", exact: false, quoteId: "current" } as const;
  calls = respond({ status: "applied", seats: 7, invoiceUrl: null });
  await expect(addSeats("abcdefghijklmno", { ...card, quoteId: undefined })).rejects.toBeInstanceOf(ShopApiError);
  expect(calls).toHaveLength(0);
  expect(await addSeats("abcdefghijklmno", card)).toStrictEqual({ kind: "applied", seats: 7 });
  respond({ status: "payment_required", seats: 5, invoiceUrl: "https://invoice.stripe.com/i/acct_1/test_abc" });
  expect(await addSeats("abcdefghijklmno", card)).toStrictEqual({
    kind: "payment_required",
    seats: 5,
    invoiceUrl: "https://invoice.stripe.com/i/acct_1/test_abc",
  });
  // Stripe gave no page, or the address is not Stripe's: the buyer is never sent elsewhere to pay.
  for (const invoiceUrl of [
    null,
    "https://invoice.stripe.com.attacker.example/i/x",
    "http://invoice.stripe.com/i/x",
    "https://user@invoice.stripe.com/i/x",
    "javascript:alert(1)",
    7,
  ]) {
    respond({ status: "payment_required", seats: 5, invoiceUrl });
    expect(await addSeats("abcdefghijklmno", card), String(invoiceUrl)).toStrictEqual({
      kind: "payment_required",
      seats: 5,
      invoiceUrl: null,
    });
  }
  for (const body of [{}, { status: "done", seats: 7 }, { status: "applied" }, { orderId: "short" }]) {
    respond(body);
    await expect(addSeats("abcdefghijklmno", card), JSON.stringify(body)).rejects.toBeInstanceOf(ShopApiError);
  }

  const removal = { seats: 5, seatsNext: 3, effective: "2026-10-22T00:00:00.000Z", removing: ["mailboxabcdefgh"] };
  calls = respond(removal);
  expect(await removeSeats("abcdefghijklmno", 2, ["mailboxabcdefgh"])).toStrictEqual(removal);
  expect(calls[0]).toMatchObject({ body: { orderId: "abcdefghijklmno", remove: 2, mailboxIds: ["mailboxabcdefgh"] } });
  expect(calls[0]!.url).toMatch(/\/api\/shop\/account\/seats\/remove$/);
  calls = respond({ ...removal, seatsNext: null, removing: [] });
  expect((await keepSeats("abcdefghijklmno")).seatsNext).toBeNull();
  expect(calls[0]).toMatchObject({ body: { orderId: "abcdefghijklmno" } });
  expect(calls[0]!.url).toMatch(/\/api\/shop\/account\/seats\/keep$/);
  respond({ seats: 5, seatsNext: 3, removing: [] });
  await expect(keepSeats("abcdefghijklmno")).rejects.toBeInstanceOf(ShopApiError);
});

test("a rate limit says how long to wait, from Retry-After, in the page language", async () => {
  respond({ error: "Too many requests. Please try again later." }, 429, { "Retry-After": "540" });
  const limited: unknown = await quoteSeats("abcdefghijklmno", 2).catch((cause: unknown) => cause);
  expect(limited).toMatchObject({ status: 429, retryAfter: 540 });
  expect(shopError(limited, "en")).toBe("Too many requests. Try again in 9 minutes.");
  expect(shopError(limited, "zh")).toBe("操作过于频繁，请在 9 分钟后重试。");
  expect(shopIntl.en("rateLimitedWait", { wait: 1, unit: "seconds" })).toBe(
    "Too many requests. Try again in 1 second.",
  );
  expect(shopIntl.en("rateLimitedWait", { wait: 2, unit: "hours" })).toBe("Too many requests. Try again in 2 hours.");
  // Without the header mail's own sentence stands.
  respond({ error: "Too many requests. Please try again later." }, 429);
  const plain: unknown = await quoteSeats("abcdefghijklmno", 2).catch((cause: unknown) => cause);
  expect(shopError(plain, "en")).toBe("Too many requests. Please try again later.");
});

/* ---- The dev mock ---- */

/** Pays a demo USDT order: the demo sees the transfer on look MOCK_USDT_SEEN_AT and confirms it on the next. */
async function payUsdt(client: ReturnType<typeof browser>, orderId: string) {
  for (let look = 0; look <= MOCK_USDT_SEEN_AT; look += 1) await client.send("pay/usdt", { body: { orderId } });
  expect((await getShopOrder(orderId)).order.status).toBe("paid");
}

/**
 * A signed-in buyer with a paid seat subscription of `quantity` seats: with USDT (renewed by hand, its seats added through an
 * order) unless told otherwise.
 */
async function seatSubscription(store: MockShopStore, quantity: number, provider: "usdt" | "stripe" = "usdt") {
  const client = browser(store);
  vi.spyOn(console, "info").mockImplementation(() => {});
  await client.send("account/login", { body: { email: "team@example.com" } });
  const link = vi.mocked(console.info).mock.calls.at(-1)![0] as string;
  await client.send("account/verify", { body: { token: new URL(link.split("：")[1]!).searchParams.get("login") } });
  const orderId = await createShopOrder(SEAT_PRODUCT.id, "en", "", provider, "", quantity);
  if (provider === "usdt") await payUsdt(client, orderId);
  else expect((await client.send("pay", { body: { orderId, lang: "en" } })).status).toBe(303);
  return { ...client, orderId };
}

async function createMailboxes(client: ReturnType<typeof browser>, orderId: string, names: string[]) {
  for (const username of names) {
    const response = await client.send("account/mailboxes/create", {
      body: { orderId, domain: "abnormalhq.com", username, password: "Correct-horse-9" },
    });
    expect(response.status, username).toBe(201);
  }
  return (await getAccountMailboxes())!.groups.find((item) => item.orderId === orderId)!;
}

test("dev shop: a seat plan is ordered by the seat and priced for the whole order, like mail", async () => {
  const store = new MockShopStore(() => NOW);
  const client = browser(store);
  const catalog = await getShopCatalog(undefined, "en");
  expect(catalog.seatProducts).toHaveLength(1);
  const plan = catalog.seatProducts![0]!;
  expect([plan.minQuantity, plan.maxQuantity, plan.customDomains, plan.name]).toStrictEqual([
    2,
    50,
    2,
    "Demo plan · Team mailboxes (per mailbox)",
  ]);

  // By card: 7 seats × 1.99, the figure the shop page estimated by the same rule, which is also what each period costs.
  const orderId = await createShopOrder(plan.id, "en", "", "stripe", "", 7);
  const { order } = await getShopOrder(orderId);
  expect([order.originalPriceCents, order.discountPercent, order.priceCents, order.mailboxCount]).toStrictEqual([
    1393, 0, 1393, 7,
  ]);
  expect(order.priceCents).toBe(seatCardPrice(plan, 7));
  expect([order.renewPriceCents, order.currency]).toStrictEqual([1393, "usd"]);

  // With USDT: quantity × the seat's USDT price, likewise.
  const usdt = await getShopOrder(await createShopOrder(plan.id, "en", "", "usdt", "", 3));
  expect([usdt.order.priceCents, usdt.order.renewPriceCents, usdt.order.currency]).toStrictEqual([180, 180, "usdt"]);

  // A discount code applies to the order's total, and the preview needs the same quantity.
  const quote = await previewCoupon(plan.id, "stripe", "WELCOME", undefined, "en", 7);
  expect([quote!.basePriceCents, quote!.priceCents]).toStrictEqual([1393, 1114]);
  const coded = await getShopOrder(await createShopOrder(plan.id, "en", "", "stripe", "WELCOME", 7));
  expect(coded.order.priceCents).toBe(1114);
  expect(
    (await client.send("coupon", { body: { productId: plan.id, provider: "stripe", coupon: "WELCOME" } })).status,
  ).toBe(400);

  // Refused: no quantity, outside the range, not a whole number; and a quantity above 1 for a fixed plan.
  for (const quantity of [undefined, null, 1, 51, 2.5, "7", -1]) {
    const refused = await client.send("checkout", {
      lang: "en",
      body: { productId: plan.id, provider: "stripe", ...(quantity === undefined ? {} : { quantity }) },
    });
    expect([refused.status, String(quantity)]).toStrictEqual([400, String(quantity)]);
    expect((await refused.json()).error).toMatch(/Choose between 2 and 50 seats\.|Enter a whole number of seats\./);
  }
  const fixed = catalog.products[0]!.id;
  expect((await client.send("checkout", { body: { productId: fixed, provider: "stripe", quantity: 2 } })).status).toBe(
    400,
  );
  expect((await client.send("checkout", { body: { productId: fixed, provider: "stripe", quantity: 1 } })).status).toBe(
    201,
  );
});

test("dev shop: seats are added to a USDT subscription through an order for the rest of the period", async () => {
  let now = NOW;
  const store = new MockShopStore(() => now);
  const client = await seatSubscription(store, 3);
  const [first] = (await getAccountMailboxes())!.groups;
  expect(first!.seats).toStrictEqual({
    seats: 3,
    seatsNext: null,
    min: 2,
    max: 50,
    seatPriceCents: 60,
    provider: "usdt",
    currency: "usdt",
    periodDays: 30,
    periodEnd: new Date(NOW + 30 * DAY).toISOString(),
    removing: [],
  });
  expect([first!.mailboxLimit, first!.usesLeft]).toStrictEqual([3, 3]);

  // Half the period left: 2 seats × 0.60 × 15 / 30 = 0.60, exact for USDT, and nothing changes by asking.
  now = NOW + 15 * DAY;
  const quote = await quoteSeats(client.orderId, 2, undefined, "en");
  expect(quote).toMatchObject({ add: 2, seats: 5, provider: "usdt", currency: "usdt", priceCents: 60, exact: true });
  expect((await getAccountMailboxes())!.groups[0]!.seats!.seats).toBe(3);

  const added = await addSeats(client.orderId, quote, "en");
  expect(added.kind).toBe("order");
  const seatOrderId = (added as { orderId: string }).orderId;
  // The public kind is unchanged, but the order and account now identify the seats added.
  const { order } = await getShopOrder(seatOrderId);
  expect(order.seatsAdded).toBe(2);
  expect((await getAccount())?.orders.find((item) => item.id === seatOrderId)?.seatsAdded).toBe(2);
  expect([order.kind, order.periods, order.mailboxCount, order.priceCents, order.subscriptionId]).toStrictEqual([
    "renewal",
    1,
    2,
    60,
    client.orderId,
  ]);
  expect(order.provider).toBe("usdt");
  // Unpaid, nothing has changed; paying raises the seats and the code's allowance, and leaves the period where it was.
  expect((await getAccountMailboxes())!.groups[0]!.seats!.seats).toBe(3);
  await payUsdt(client, seatOrderId);
  expect((await getShopOrder(seatOrderId)).order.seatsAdded).toBe(2);
  const after = (await getAccountMailboxes())!.groups[0]!;
  expect([after.seats!.seats, after.mailboxLimit, after.usesLeft, after.seats!.periodEnd]).toStrictEqual([
    5,
    5,
    5,
    new Date(NOW + 30 * DAY).toISOString(),
  ]);

  // Refusals, as mail words them: above the plan's most, and after the period ended.
  await expect(quoteSeats(client.orderId, 46, undefined, "en")).rejects.toMatchObject({
    status: 409,
    message: "This plan allows at most 50 seats.",
  });
  await expect(addSeats("nosuchorder0001", quote, "en")).rejects.toMatchObject({ status: 404 });
  await expect(quoteSeats(client.orderId, 0)).rejects.toMatchObject({ status: 400 });
  now = NOW + 31 * DAY;
  await expect(addSeats(client.orderId, quote, "en")).rejects.toMatchObject({
    status: 409,
    message: "The current period has ended. Renew the subscription before adding seats.",
  });
});

test("dev shop: seats priced before a renewal can no longer be paid; the pay form returns with the payment error", async () => {
  const store = new MockShopStore(() => NOW);
  const client = await seatSubscription(store, 3);
  const quote = await quoteSeats(client.orderId, 1);
  const added = (await addSeats(client.orderId, quote, "en")) as { orderId: string };
  // A renewal is paid in between: the period end the seats were priced to has moved.
  const renewal = await client.send("renew", {
    body: { token: `demo-${client.orderId}`, periods: 1, provider: "usdt" },
  });
  await payUsdt(client, (await renewal.json()).orderId);
  const stale = await client.send("pay/usdt", { body: { orderId: added.orderId }, lang: "en" });
  expect([stale.status, await stale.json()]).toStrictEqual([409, { error: "This order cannot be paid right now." }]);
  // The pay form returns to the order page with the payment error.
  const form = await client.send("pay", { body: { orderId: added.orderId, lang: "zh" } });
  expect([form.status, form.headers.get("location")]).toStrictEqual([
    303,
    `/zh/shop/orders/?id=${added.orderId}&error=payment`,
  ]);
  expect((await getShopOrder(added.orderId)).order.status).toBe("pending");
  expect((await getAccountMailboxes())!.groups[0]!.seats!.seats).toBe(3);
});

test("dev shop: a card subscription is charged at once, and seats rise only after Stripe confirms when the bank wants the buyer", async () => {
  const store = new MockShopStore(() => NOW);
  const client = await seatSubscription(store, 3, "stripe");
  const initial = (await getAccountMailboxes())!.groups[0]!.seats!;
  expect([initial.provider, initial.currency, initial.seatPriceCents]).toStrictEqual(["stripe", "usd", 199]);

  // The quote is an estimate for a card subscription: Stripe's invoice has the final amount.
  const quote = await quoteSeats(client.orderId, 2, undefined, "en");
  expect(quote).toMatchObject({
    provider: "stripe",
    currency: "usd",
    priceCents: 398,
    exact: false,
  });
  const legacy = await client.send("account/seats/add", { body: { orderId: client.orderId, add: 2 } });
  expect(legacy.status).toBe(409);
  expect(await addSeats(client.orderId, quote, "en")).toStrictEqual({ kind: "applied", seats: 5 });
  await expect(addSeats(client.orderId, quote, "en")).rejects.toMatchObject({ status: 409 });
  expect((await getAccountMailboxes())!.groups[0]!.seats!.seats).toBe(5);

  // The bank wants the buyer: nothing changed, the invoice page is given, and the seats follow once Stripe reports the payment.
  const pending = await quoteSeats(client.orderId, MOCK_SEATS_PAYMENT_REQUIRED);
  const waiting = await addSeats(client.orderId, pending, "en");
  const otherTarget = await quoteSeats(client.orderId, 1);
  await expect(addSeats(client.orderId, otherTarget, "en")).rejects.toMatchObject({ status: 409 });
  expect(waiting).toStrictEqual({
    kind: "payment_required",
    seats: 5,
    invoiceUrl: "https://invoice.stripe.com/i/demo",
  });
  expect((await getAccountMailboxes())!.groups[0]!.seats).toMatchObject({
    seats: 5,
    pendingSeatPayment: { targetSeats: 12, invoiceUrl: "https://invoice.stripe.com/i/demo" },
  });
  expect((await getAccountMailboxes())!.groups[0]!.seats).toMatchObject({ seats: 12, pendingSeatPayment: null });

  // A card that cannot be charged is the buyer's answer, in the page language.
  const declined = await quoteSeats(client.orderId, MOCK_SEATS_CARD_DECLINED);
  await expect(addSeats(client.orderId, declined, "zh")).rejects.toMatchObject({ status: 409 });
  expect((await getAccountMailboxes())!.groups[0]!.seats!.seats).toBe(12);
});

test("dev shop: seats are removed at the next renewal with the chosen mailboxes, and the removal can be taken back", async () => {
  const store = new MockShopStore(() => NOW);
  const client = await seatSubscription(store, 4);
  const filled = await createMailboxes(client, client.orderId, ["anna", "ben", "cleo"]);
  const [anna, ben, cleo] = filled.mailboxes.map((mailbox) => mailbox.id) as [string, string, string];

  // 4 seats, 3 mailboxes, down to 2: one mailbox has to go, and mail says how many more to choose.
  await expect(removeSeats(client.orderId, 2, [], "en")).rejects.toMatchObject({
    status: 400,
    message: "Choose 1 more mailbox to remove: the rest must fit the seats that stay.",
  });
  // Not below the plan's fewest, not more mailboxes than seats, and only this subscription's mailboxes.
  await expect(removeSeats(client.orderId, 3, [anna, ben], "en")).rejects.toMatchObject({ status: 409 });
  await expect(removeSeats(client.orderId, 1, [anna, ben], "en")).rejects.toMatchObject({ status: 400 });
  await expect(removeSeats(client.orderId, 2, ["someoneelses001"], "en")).rejects.toMatchObject({ status: 400 });
  await expect(removeSeats(client.orderId, 2, [anna, anna], "en")).rejects.toMatchObject({ status: 400 });

  const quote = await quoteSeats(client.orderId, 1);
  const removal = await removeSeats(client.orderId, 2, [cleo], "en");
  expect(removal).toStrictEqual({
    seats: 4,
    seatsNext: 2,
    effective: new Date(NOW + 30 * DAY).toISOString(),
    removing: [cleo],
  });
  // Until the renewal the seats and the mailboxes stay; the code only stops offering seats beyond the new count.
  const scheduled = (await getAccountMailboxes())!.groups[0]!;
  expect([scheduled.seats!.seats, scheduled.seats!.seatsNext, scheduled.seats!.removing]).toStrictEqual([4, 2, [cleo]]);
  expect([scheduled.mailboxes.length, scheduled.usesLeft]).toStrictEqual([3, 0]);
  // No seats are added while a removal is scheduled.
  await expect(addSeats(client.orderId, quote, "en")).rejects.toMatchObject({
    status: 409,
    message: "Seats are being removed at the next renewal. Take that back before adding seats.",
  });

  // Taken back: all seats stay and the free seat is offered again; there is nothing to take back twice.
  expect(await keepSeats(client.orderId, "en")).toMatchObject({ seats: 4, seatsNext: null, removing: [] });
  expect((await getAccountMailboxes())!.groups[0]!.usesLeft).toBe(1);
  await expect(keepSeats(client.orderId, "en")).rejects.toMatchObject({ status: 409 });

  // Scheduled again, the renewal is priced for the new count and paying it applies the removal.
  await removeSeats(client.orderId, 2, [cleo], "en");
  const renewal = await client.send("renew", {
    body: { token: `demo-${client.orderId}`, periods: 1, provider: "usdt" },
  });
  const renewalId = (await renewal.json()).orderId as string;
  const renewalOrder = (await getShopOrder(renewalId)).order;
  expect([renewalOrder.mailboxCount, renewalOrder.priceCents]).toStrictEqual([2, 120]);
  await payUsdt(client, renewalId);
  const applied = (await getAccountMailboxes())!.groups[0]!;
  expect([applied.seats!.seats, applied.seats!.seatsNext, applied.mailboxLimit]).toStrictEqual([2, null, 2]);
  expect(applied.mailboxes.map((mailbox) => mailbox.id)).toStrictEqual([anna, ben]);
});

test("dev shop: every seat answer passes the client parser, and the seat routes need a signed-in buyer", async () => {
  const store = new MockShopStore(() => NOW);
  const anonymous = browser(store);
  for (const route of SEAT_ROUTES) {
    const response = await anonymous.send(route, { body: { orderId: "abcdefghijklmno", add: 1, remove: 1 } });
    expect([route, response.status]).toStrictEqual([route, 401]);
  }
  // A one-time or fixed order has no seats to change: the same 404 whether or not the order exists.
  const client = await seatSubscription(store, 2);
  const fixed = await createShopOrder("demoproduct0002", "en");
  await client.send("pay", { body: { orderId: fixed, lang: "en" } });
  const groups = (await getAccountMailboxes())!.groups;
  expect(groups.find((item) => item.orderId === fixed)!.seats).toBeNull();
  await expect(quoteSeats(fixed, 1, undefined, "en")).rejects.toMatchObject({
    status: 404,
    message: "This subscription has no seats to change.",
  });
});

test("dev shop: MOCK_SEATS=off behaves like a backend before seat plans", async () => {
  const store = new MockShopStore(() => NOW, true, true, false);
  const client = browser(store);
  const catalog = await getShopCatalog();
  expect(catalog).not.toHaveProperty("seatProducts");
  for (const route of SEAT_ROUTES) expect((await client.send(route, { body: {} })).status, route).toBe(404);
  expect(
    (await client.send("checkout", { body: { productId: SEAT_PRODUCT.id, provider: "stripe", quantity: 3 } })).status,
  ).toBe(409);
  // The mailbox groups carry no `seats` at all.
  vi.spyOn(console, "info").mockImplementation(() => {});
  await client.send("account/login", { body: { email: "old@example.com" } });
  const link = vi.mocked(console.info).mock.calls.at(-1)![0] as string;
  await client.send("account/verify", { body: { token: new URL(link.split("：")[1]!).searchParams.get("login") } });
  const orderId = await createShopOrder("demoproduct0002");
  await client.send("pay", { body: { orderId } });
  expect((await getAccountMailboxes())!.groups[0]).not.toHaveProperty("seats");
});

/* ---- The Worker's proxy ---- */

function bindings(mail: (request: Request) => Promise<Response>): StorefrontEnv {
  return { MAIL: { fetch: mail }, MAIL_ORIGIN: mailOrigin };
}

function seatRequest(route: string, headers: Record<string, string> = {}, init: RequestInit = {}): Request {
  return new Request(`${siteOrigin}/api/shop/${route}`, {
    method: "POST",
    body: '{"orderId":"abcdefghijklmno","add":2}',
    headers: { Origin: siteOrigin, "Content-Type": "application/json", ...headers },
    ...init,
  });
}

test("shop proxy: the seat routes are proxied like the mailbox routes: the two shop cookies, the visitor's IP and Origin, never cached", async () => {
  const buyer = `mailhq_shop=${"a".repeat(64)}`;
  const customer = `mailhq_customer=${"c".repeat(43)}`;
  for (const route of SEAT_ROUTES) {
    const mail = vi.fn(async (request: Request) => {
      expect(request.url).toBe(`${mailOrigin}/api/shop/${route}`);
      expect(request.method).toBe("POST");
      expect(request.headers.get("cookie")).toBe(`${buyer}; ${customer}`);
      expect(request.headers.get("authorization")).toBeNull();
      expect(request.headers.get("origin")).toBe(siteOrigin);
      expect(request.headers.get("cf-connecting-ip")).toBe("203.0.113.9");
      expect(await request.text()).toBe('{"orderId":"abcdefghijklmno","add":2}');
      return Response.json(
        { ok: true },
        { headers: { "Set-Cookie": "session=admin; Path=/", "Cache-Control": "public, max-age=3600" } },
      );
    });
    const response = await worker.fetch(
      seatRequest(route, {
        Cookie: `${buyer}; ${customer}; session=admin`,
        Authorization: "Bearer admin",
        "CF-Connecting-IP": "203.0.113.9",
      }),
      bindings(mail),
    );
    expect(mail, route).toHaveBeenCalledOnce();
    expect(response.status, route).toBe(200);
    expect(response.headers.getSetCookie(), route).toStrictEqual([]);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store, max-age=0");
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  }
});

test("shop proxy: the seat routes are same-origin JSON POSTs, and nothing about a request is logged", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const never = bindings(async () => {
    throw new Error("must not reach mail");
  });
  for (const route of SEAT_ROUTES) {
    for (const origin of [undefined, "null", "https://attacker.example"]) {
      const headers = new Headers({ "Content-Type": "application/json" });
      if (origin) headers.set("Origin", origin);
      expect((await worker.fetch(seatRequest(route, {}, { headers }), never)).status, route).toBe(403);
    }
    expect((await worker.fetch(seatRequest(route, { "Content-Type": "text/plain" }), never)).status).toBe(415);
    const get = await worker.fetch(new Request(`${siteOrigin}/api/shop/${route}`), never);
    expect([get.status, get.headers.get("Allow")]).toStrictEqual([405, "POST"]);
  }
  for (const route of ["account/seats", "account/seats/list", "account/seats/add/now", "seats/add"]) {
    expect((await worker.fetch(seatRequest(route), never)).status, route).toBe(404);
  }
  // mail is down: a JSON 503, and the log names the route only, never the body, the order or a cookie.
  const down = await worker.fetch(
    seatRequest("account/seats/add", { Cookie: `mailhq_customer=${"c".repeat(43)}` }),
    bindings(async () => {
      throw new Error("abcdefghijklmno secret");
    }),
  );
  expect(down.status).toBe(503);
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/abcdefghijklmno|secret|mailhq_customer|c{43}/);
});

test("shop proxy: an LDC order that adds seats starts a purchase session like renew; the other seat routes never set a cookie", async () => {
  const token = "b".repeat(64);
  const upstream = async () =>
    Response.json(
      { orderId: "seatorderabcdef" },
      {
        status: 201,
        headers: { "Set-Cookie": `mailhq_shop=${token}; Path=/; Domain=console.abnormalhq.com; HttpOnly` },
      },
    );
  const added = await worker.fetch(seatRequest("account/seats/add"), bindings(upstream));
  expect(added.status).toBe(201);
  expect(added.headers.getSetCookie()).toStrictEqual([
    `mailhq_shop=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax; Secure`,
  ]);
  for (const route of SEAT_ROUTES.filter((item) => item !== "account/seats/add")) {
    const response = await worker.fetch(seatRequest(route), bindings(upstream));
    expect(response.headers.getSetCookie(), route).toStrictEqual([]);
  }
});

test("shop proxy: a mail before seat plans answers a JSON 404; mail's own refusals and rate limits pass through", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const html = await worker.fetch(
    seatRequest("account/seats/quote", { "Accept-Language": "en" }),
    bindings(
      async () => new Response("<html>Not found</html>", { status: 404, headers: { "Content-Type": "text/html" } }),
    ),
  );
  expect([html.status, await html.json()]).toStrictEqual([404, { error: "Endpoint not found." }]);
  // "Not a seat subscription of this account" is mail's answer and keeps its wording.
  const refused = await worker.fetch(
    seatRequest("account/seats/quote"),
    bindings(async () => Response.json({ error: "This subscription has no seats to change." }, { status: 404 })),
  );
  expect([refused.status, await refused.json()]).toStrictEqual([
    404,
    { error: "This subscription has no seats to change." },
  ]);
  const limited = await worker.fetch(
    seatRequest("account/seats/add"),
    bindings(async () => Response.json({ error: "slow down" }, { status: 429, headers: { "Retry-After": "380" } })),
  );
  expect([limited.status, limited.headers.get("Retry-After")]).toStrictEqual([429, "380"]);
  const broken = await worker.fetch(
    seatRequest("account/seats/add"),
    bindings(async () => new Response("upstream down", { status: 502, headers: { "Content-Type": "text/plain" } })),
  );
  expect(broken.status).toBe(503);
});

test("contract: the account's seat routes and fields are the contract file's; the order fields mail still proposes stay out", async () => {
  const contract = JSON.parse(readFileSync("docs/onboard-contract.json", "utf8")) as {
    shop: {
      routes: Record<string, string[]>;
      publicOrderFields: string[];
      seats: { routes: Record<string, string[]>; accountFields: string[]; maxQuantity: number };
    };
  };
  // Contract version 3 lists the seat routes apart from `shop.routes` (the order quote has its own place, `shop.quote`;
  // tests/storefront/quote.test.ts); this Worker proxies every one of them.
  expect(Object.keys(contract.shop.seats.routes)).toStrictEqual(SEAT_ROUTES);
  for (const route of SEAT_ROUTES) {
    expect(contract.shop.seats.routes[route], route).toStrictEqual(["POST"]);
    expect(contract.shop.routes, route).not.toHaveProperty(route);
  }
  // The seats of a mailbox group, read field by field as mail lists them (`periodDays` since version 3).
  respond({ ...mailboxes, groups: [{ ...group, seats: { ...seats, periodDays: 30 } }] });
  const [read] = (await getAccountMailboxes())!.groups;
  expect(Object.keys(read!.seats!).toSorted()).toStrictEqual(contract.shop.seats.accountFields.toSorted());
  // A count above the contract's most is no seat count on any seat route.
  respond({ ...mailboxes, groups: [{ ...group, seats: { ...seats, max: contract.shop.seats.maxQuantity + 1 } }] });
  await expect(getAccountMailboxes()).rejects.toBeInstanceOf(ShopApiError);
  // Still proposed in mail's docs/shop.md, and not in the file: `quantity` and `seatPriceCents` on an order and the order
  // kind "seats". When mail's copy gains them this fails, as the reminder to read them (see "Proposed" in docs/storefront-api.md).
  for (const field of ["quantity", "seatPriceCents"]) expect(contract.shop.publicOrderFields).not.toContain(field);
  expect(readFileSync("docs/storefront-api.md", "utf8")).toMatch(/^- \*\*Seat orders\*\*/m);
});
