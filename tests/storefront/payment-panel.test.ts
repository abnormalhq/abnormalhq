// @vitest-environment happy-dom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ShopUsdtCheckout, USDT_POLL_LIMIT_MS, USDT_POLL_MS } from "~/storefront/components/ShopUsdtCheckout";
import { ShopAccount } from "~/storefront/components/ShopAccount";
import { ShopMailboxManager } from "~/storefront/components/ShopMailboxManager";
import { ShopOrder } from "~/storefront/components/ShopOrder";
import type { AccountSeats } from "~/storefront/lib/shop";
import { shopCopy, shopIntl } from "~/storefront/lib/shop-copy";
import { accountResponse, catalogResponse, ORDER_ID, orderResponse, usdtPayResponse } from "./fixtures/shop-contract";

let lang: "en" | "zh";
vi.mock("~/storefront/components/copy/hooks", () => ({
  useShopCopy: () => ({ t: shopCopy[lang], intl: shopIntl[lang] }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  useSearchParams: () => new URLSearchParams({ id: ORDER_ID }),
}));

let root: Root;
let client: QueryClient;
let panel: HTMLDivElement;
beforeEach(() => {
  lang = "en";
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  panel = document.createElement("div");
  document.body.append(panel);
  root = createRoot(panel);
  client = new QueryClient();
});
afterEach(() => {
  act(() => root.unmount());
  client.clear();
  panel.remove();
  sessionStorage.clear();
  vi.useRealTimers();
});

async function show(child: ReactNode) {
  await act(async () => root.render(createElement(QueryClientProvider, { client }, child)));
  await act(() => vi.advanceTimersByTimeAsync(10));
}

function button(label: string) {
  return Array.from(panel.querySelectorAll("button")).find((item) => item.textContent === label);
}

const periodEnd = "2099-01-01T00:00:00.000Z";
const quote = { add: 1, seats: 6, provider: "stripe", currency: "usd", priceCents: 100, exact: false, periodEnd };
const seatGroup = (seats: number, pendingSeatPayment?: AccountSeats["pendingSeatPayment"]) => ({
  orderId: ORDER_ID,
  productName: "Team",
  code: "abc",
  codeStatus: "available",
  usesLeft: seats,
  mailboxLimit: seats,
  codeExpires: null,
  domains: [],
  locked: false,
  mailboxes: [],
  seats: {
    seats,
    seatsNext: null,
    min: 1,
    max: 50,
    seatPriceCents: 199,
    provider: "stripe",
    currency: "usd",
    periodDays: 30,
    periodEnd,
    removing: [],
    pendingSeatPayment,
  },
});
const list = (seats: number, pendingSeatPayment?: AccountSeats["pendingSeatPayment"]) =>
  Response.json({
    groups: [seatGroup(seats, pendingSeatPayment)],
    servers: {},
    webmail: null,
  });
const click = (label: string) => act(async () => button(label)!.click());

/** The charge is already in progress when a separate change (for example a domain update) refreshes the account. */
async function delayedCharge(independentRead: Response | Response[], readBack: Response | Error) {
  const reads = Array.isArray(independentRead) ? independentRead : [independentRead];
  const charge = Promise.withResolvers<Response>();
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(list(5, null))
    .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "first" }))
    .mockReturnValueOnce(charge.promise);
  for (const read of reads) fetcher.mockResolvedValueOnce(read);
  if (readBack instanceof Error) fetcher.mockRejectedValueOnce(readBack);
  else fetcher.mockResolvedValueOnce(readBack);
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click(shopCopy.en.seatsQuote);
  await click(shopCopy.en.seatsConfirmCard);
  for (const index of reads.keys()) await show(createElement(ShopMailboxManager, { lang, refresh: index + 1 }));
  return (status: "payment_required" | "applied" = "payment_required") =>
    act(async () =>
      charge.resolve(
        Response.json({
          status,
          seats: status === "applied" ? 6 : 5,
          invoiceUrl: status === "applied" ? null : "https://invoice.stripe.com/i/first",
        }),
      ),
    );
}

test("a delayed invoice belongs to its quoted period even when the new period omits payment information", async () => {
  const next = seatGroup(5);
  next.seats.periodEnd = "2099-02-01T00:00:00.000Z";
  const renewed = () => Response.json({ groups: [next], servers: {}, webmail: null });
  const complete = await delayedCharge(renewed(), renewed());
  await complete();
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
});

test.each(["payment_required", "applied"] as const)(
  "a delayed %s reply cannot replace a newer invoice when readback fails",
  async (status) => {
    const later = "https://invoice.stripe.com/i/second";
    const complete = await delayedCharge(list(6, { targetSeats: 8, invoiceUrl: later }), new TypeError("offline"));
    await complete(status);
    expect(panel.querySelector("a[href^='https://invoice.stripe.com']")?.getAttribute("href")).toBe(later);
    expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
    expect(button(shopCopy.en.retry)).toBeDefined();
  },
);

test("a delayed payment notice is obsolete once its target is reached even without a payment field", async () => {
  const complete = await delayedCharge(list(6), new TypeError("offline"));
  await complete();
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(true);
});

test("a null snapshot before invoice creation does not lose the payment link when readback fails", async () => {
  const complete = await delayedCharge(list(5, null), new TypeError("offline"));
  await complete();
  expect(panel.querySelector("a[href^='https://invoice.stripe.com']")?.getAttribute("href")).toBe(
    "https://invoice.stripe.com/i/first",
  );
  expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
  expect(button(shopCopy.en.seatsRemove)).toBeUndefined();
  expect(button(shopCopy.en.retry)).toBeDefined();
});

test.each([null, { targetSeats: 8, invoiceUrl: "https://invoice.stripe.com/i/second" }])(
  "an account read of %j batched with confirmation preserves the relevant invoice",
  async (reported) => {
    const read = Promise.withResolvers<Response>();
    const charge = Promise.withResolvers<Response>();
    const invoiceUrl = "https://invoice.stripe.com/i/first";
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(list(5, null))
      .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "first" }))
      .mockReturnValueOnce(charge.promise)
      .mockReturnValueOnce(read.promise)
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(list(5))
      .mockResolvedValueOnce(list(5, null));
    vi.stubGlobal("fetch", fetcher);
    await show(createElement(ShopMailboxManager, { lang }));
    await click(shopCopy.en.seatsAdd);
    await click(shopCopy.en.seatsQuote);
    await click(shopCopy.en.seatsConfirmCard);
    await show(createElement(ShopMailboxManager, { lang, refresh: 1 }));
    const group = { ...seatGroup(5, reported), productName: "Independent snapshot" };
    await act(async () => {
      // Resolve both requests in order without allowing a render between the two updates.
      read.resolve(Response.json({ groups: [group], servers: {}, webmail: null }));
      charge.resolve(Response.json({ status: "payment_required", seats: 5, invoiceUrl }));
    });
    expect(panel.textContent).toContain(group.productName);
    const link = () => panel.querySelector("a[href^='https://invoice.stripe.com']")?.getAttribute("href");
    expect(link()).toBe(reported?.invoiceUrl ?? invoiceUrl);
    expect(button(shopCopy.en.retry)).toBeDefined();
    await click(shopCopy.en.retry);
    expect(link()).toBe(reported?.invoiceUrl ?? invoiceUrl);
    await click(shopCopy.en.seatsRefresh);
    expect(link()).toBeUndefined();
    expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
  },
);

test("a delayed reply cannot restore an invoice the account has already listed and cleared", async () => {
  const open = list(5, { targetSeats: 6, invoiceUrl: "https://invoice.stripe.com/i/first" });
  const complete = await delayedCharge([open, list(5, null)], new TypeError("offline"));
  await complete();
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.retry)).toBeDefined();
});

test("a missing payment field keeps a relevant delayed invoice while a post-charge null retires it", async () => {
  const complete = await delayedCharge(list(5, null), list(5));
  await complete();
  expect(button(shopCopy.en.seatsRefresh)).toBeDefined();
  await show(null);
  const cancelled = await delayedCharge(list(5), list(5, null));
  await cancelled();
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
});

test.each(["before", "after"])(
  "an account change %s the quote arrives invalidates its confirmation",
  async (timing) => {
    const pricing = Promise.withResolvers<Response>();
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(list(5))
      .mockReturnValueOnce(pricing.promise)
      .mockResolvedValueOnce(list(6));
    vi.stubGlobal("fetch", fetcher);
    await show(createElement(ShopMailboxManager, { lang }));
    await click(shopCopy.en.seatsAdd);
    await click(shopCopy.en.seatsQuote);
    const finishQuote = () => act(async () => pricing.resolve(Response.json({ ...quote, quoteId: "first" })));
    if (timing === "after") {
      await finishQuote();
      expect(button(shopCopy.en.seatsConfirmCard)).toBeDefined();
    }
    await show(createElement(ShopMailboxManager, { lang, refresh: 1 }));
    if (timing === "before") await finishQuote();
    expect(button(shopCopy.en.seatsConfirmCard)).toBeUndefined();
    expect(panel.textContent).toContain(shopCopy.en.seatsQuoteChanged);
    expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
  },
);

test("an invoice for eight seats stays visible at six and blocks more changes until all eight are there", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(list(5, null))
    .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "eight", add: 3, seats: 8 }))
    .mockResolvedValueOnce(
      Response.json({ status: "payment_required", seats: 5, invoiceUrl: "https://invoice.stripe.com/i/demo" }),
    )
    .mockResolvedValueOnce(list(6))
    .mockResolvedValueOnce(list(8));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click("+");
  await click("+");
  await click(shopCopy.en.seatsQuote);
  await click(shopCopy.en.seatsConfirmCard);
  expect(panel.textContent).toContain("0 of 6 seats used");
  expect(panel.textContent).toContain(shopCopy.en.seatsPaymentRequired);
  expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
  expect(button(shopCopy.en.seatsRemove)).toBeUndefined();
  await click(shopCopy.en.seatsRefresh);
  expect(panel.textContent).toContain("0 of 8 seats used");
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
});

test("a reopened account recovers the invoice and only a confirmed end to the payment releases the seat controls", async () => {
  const invoice = { targetSeats: 8, invoiceUrl: "https://invoice.stripe.com/i/active" };
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(list(5, null))
    .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "new" }))
    .mockResolvedValueOnce(list(5, invoice))
    .mockResolvedValueOnce(list(5, invoice))
    .mockResolvedValueOnce(list(6))
    .mockResolvedValueOnce(list(6, null));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click(shopCopy.en.seatsQuote);
  expect(button(shopCopy.en.seatsConfirmCard)).toBeDefined();
  // Another tab opened a payment. The new read invalidates the confirmation already on screen.
  await show(createElement(ShopMailboxManager, { lang, refresh: 1 }));
  expect(button(shopCopy.en.seatsConfirmCard)).toBeUndefined();
  const checkPending = () => {
    expect(panel.querySelector("a[href^='https://invoice.stripe.com']")?.getAttribute("href")).toBe(invoice.invoiceUrl);
    expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
    expect(button(shopCopy.en.seatsRemove)).toBeUndefined();
  };
  checkPending();
  await show(null);
  await show(createElement(ShopMailboxManager, { lang }));
  checkPending();
  await click(shopCopy.en.seatsRefresh);
  checkPending();
  await click(shopCopy.en.seatsRefresh);
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
});

test.each(["account", "local"])(
  "a pending reduction cannot be cancelled while the %s invoice awaits payment",
  async (source) => {
    const invoice = { targetSeats: 6, invoiceUrl: "https://invoice.stripe.com/i/active" };
    const proposal = (seats: number, payment?: AccountSeats["pendingSeatPayment"]) => {
      const group = seatGroup(seats, payment);
      const pendingSeatChange = { targetSeats: 4, removing: [] };
      return Response.json({
        groups: [{ ...group, seats: { ...group.seats, pendingSeatChange } }],
        servers: {},
        webmail: null,
      });
    };
    const fetcher = vi.fn();
    if (source === "local") {
      fetcher
        .mockResolvedValueOnce(list(5, null))
        .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "new" }))
        .mockResolvedValueOnce(Response.json({ status: "payment_required", seats: 5, invoiceUrl: invoice.invoiceUrl }));
    }
    fetcher
      .mockResolvedValueOnce(proposal(5, source === "account" ? invoice : undefined))
      .mockResolvedValueOnce(proposal(6, null))
      .mockResolvedValueOnce(Response.json({ seats: 6, seatsNext: null, removing: [], effective: periodEnd }))
      .mockResolvedValueOnce(list(6, null));
    vi.stubGlobal("fetch", fetcher);
    await show(createElement(ShopMailboxManager, { lang }));
    if (source === "local") {
      await click(shopCopy.en.seatsAdd);
      await click(shopCopy.en.seatsQuote);
      await click(shopCopy.en.seatsConfirmCard);
    }
    expect(panel.textContent).toContain("Reduction to 4 seats");
    expect(panel.querySelector("a[href^='https://invoice.stripe.com']")?.getAttribute("href")).toBe(invoice.invoiceUrl);
    expect(button(shopCopy.en.seatsKeep)).toBeUndefined();
    expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
    expect(button(shopCopy.en.seatsRemove)).toBeUndefined();
    const refresh = Array.from(panel.querySelectorAll("button")).filter(
      (item) => item.textContent === shopCopy.en.seatsRefresh,
    );
    expect(refresh).toHaveLength(1);
    await click(shopCopy.en.seatsRefresh);
    expect(panel.querySelector("a[href^='https://invoice.stripe.com']")).toBeNull();
    expect(button(shopCopy.en.seatsKeep)?.disabled).toBe(false);
    await click(shopCopy.en.seatsKeep);
    expect(button(shopCopy.en.seatsKeep)).toBeUndefined();
    expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
  },
);

test("a failed card-seat refresh does not block a separate manual subscription", async () => {
  const other = seatGroup(5);
  other.orderId = "manualorder0001";
  other.seats.provider = "manual";
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ groups: [seatGroup(5), other], servers: {}, webmail: null }))
    .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "lost" }))
    .mockRejectedValueOnce(new TypeError("lost reply"))
    .mockRejectedValueOnce(new TypeError("offline"))
    .mockResolvedValueOnce(Response.json({ ...quote, provider: "manual", exact: true }));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click(shopCopy.en.seatsQuote);
  await click(shopCopy.en.seatsConfirmCard);
  const add = Array.from(panel.querySelectorAll("button")).filter((item) => item.textContent === shopCopy.en.seatsAdd);
  expect(add.map((item) => item.disabled)).toEqual([true, false]);
  await act(async () => add[1]!.click());
  await click(shopCopy.en.seatsQuote);
  expect(button(shopCopy.en.seatsConfirmOrder)?.disabled).toBe(false);
});

test("an account read started before confirmation cannot clear a new invoice when its own refresh fails", async () => {
  const stale = Promise.withResolvers<Response>();
  const invoiceUrl = "https://invoice.stripe.com/i/active";
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(list(5, null))
    .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "new" }))
    .mockReturnValueOnce(stale.promise)
    .mockResolvedValueOnce(Response.json({ status: "payment_required", seats: 5, invoiceUrl }))
    .mockRejectedValueOnce(new TypeError("offline"))
    .mockResolvedValueOnce(list(6, null));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click(shopCopy.en.seatsQuote);
  await show(createElement(ShopMailboxManager, { lang, refresh: 1 }));
  await click(shopCopy.en.seatsConfirmCard);
  await act(async () => stale.resolve(list(5, null)));
  expect(panel.querySelector("a[href^='https://invoice.stripe.com']")?.getAttribute("href")).toBe(invoiceUrl);
  expect(button(shopCopy.en.seatsRefresh)?.disabled).toBe(true);
  expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
  await click(shopCopy.en.retry);
  expect(button(shopCopy.en.seatsRefresh)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
});

test("a card charge needs a current quote and a lost reply requires reading back the seats before another quote", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(list(5))
    .mockResolvedValueOnce(Response.json(quote)) // An older server.
    .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "charged-once" }))
    .mockRejectedValueOnce(new TypeError("lost reply"))
    .mockRejectedValueOnce(new TypeError("offline"))
    .mockResolvedValueOnce(list(6));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click(shopCopy.en.seatsQuote);
  expect(button(shopCopy.en.seatsConfirmCard)).toBeUndefined();
  expect(panel.textContent).toContain(shopCopy.en.seatsQuoteUnavailable);
  await click(shopCopy.en.seatsQuote);
  await click(shopCopy.en.seatsConfirmCard);
  expect(JSON.parse(fetcher.mock.calls[3]![1].body)).toEqual({
    orderId: ORDER_ID,
    targetSeats: 6,
    quoteId: "charged-once",
  });
  expect(panel.textContent).toContain(shopCopy.en.seatsCheckBeforeRetry);
  expect(button(shopCopy.en.seatsConfirmCard)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(true);
  await click(shopCopy.en.retry);
  expect(panel.textContent).toContain("0 of 6 seats used");
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
  await click(shopCopy.en.seatsAdd);
  expect(button(shopCopy.en.seatsQuote)).toBeDefined();
  expect(fetcher).toHaveBeenCalledTimes(6);
});

test("the amount shown, copied and requested is the balance, including transfers awaiting confirmation", async () => {
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  let payment = { ...usdtPayResponse, received: "5.00" };
  vi.stubGlobal("fetch", async () => Response.json(payment));
  await show(createElement(ShopUsdtCheckout, { orderId: ORDER_ID, lang, onPaid: vi.fn() }));
  const verifyBalance = async (balance: string) => {
    expect(panel.querySelector("dd")?.textContent).toContain(balance);
    expect(panel.textContent).toContain(`at least ${balance} USDT`);
    expect(panel.textContent).toContain(`Send the remaining ${balance} USDT`);
    await act(async () => button(shopCopy.en.usdtCopyAmount)!.click());
    expect(write).toHaveBeenLastCalledWith(balance);
  };
  expect(panel.querySelector('[data-slot="qr-code"]')?.getAttribute("aria-label")).toContain(payment.address);
  await verifyBalance("7.34");
  payment.confirming = "1.000001";
  await act(() => vi.advanceTimersByTimeAsync(USDT_POLL_MS));
  await verifyBalance("6.339999");

  for (const confirming of ["7.34", "8.00"]) {
    payment = { ...payment, confirming };
    await act(() => vi.advanceTimersByTimeAsync(USDT_POLL_MS));
    expect(panel.textContent).toContain(shopCopy.en.usdtCovered);
    expect(panel.textContent).not.toContain(payment.address);
    expect(button(shopCopy.en.usdtCopyAmount)).toBeUndefined();
    expect(button(shopCopy.en.usdtCopyAddress)).toBeUndefined();
    expect(panel.querySelector('[role="img"]')).toBeNull();
  }
});

test.each([usdtPayResponse.amount, "1.00", "0.00"])(
  "stopping checks retires the last transfer instructions with %s confirming",
  async (confirming) => {
    let payment = { ...usdtPayResponse, confirming };
    vi.stubGlobal("fetch", async () => Response.json(payment));
    await show(createElement(ShopUsdtCheckout, { orderId: ORDER_ID, lang, onPaid: vi.fn() }));
    expect(panel.textContent).toContain(confirming === "0.00" ? shopCopy.en.usdtWaiting : shopCopy.en.usdtConfirming);
    vi.setSystemTime(Date.now() + USDT_POLL_LIMIT_MS);
    await act(() => vi.advanceTimersByTimeAsync(USDT_POLL_MS));
    expect(panel.textContent).toContain(shopCopy.en.usdtStopped);
    expect(panel.textContent).not.toContain(shopCopy.en.usdtConfirming);
    expect(panel.textContent).not.toContain(shopCopy.en.usdtCovered);
    expect(panel.textContent).not.toContain(payment.address);
    expect(panel.textContent).not.toContain("Send the remaining");
    expect(button(shopCopy.en.usdtCopyAmount)).toBeUndefined();
    payment = { ...usdtPayResponse, confirming: "0.00" };
    await act(async () => button(shopCopy.en.usdtCheckAgain)!.click());
    expect(panel.textContent).toContain(payment.address);
    expect(panel.textContent).toContain(payment.amount);
    expect(panel.textContent).not.toContain(shopCopy.en.usdtStopped);
  },
);

test.each([429, 503, 502])("a transient %s hides an old balance and retries automatically", async (status) => {
  const payment = { ...usdtPayResponse, received: "5.00", confirming: "1.00" };
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(payment))
    .mockResolvedValueOnce(Response.json({ error: "Unavailable" }, { status, headers: { "Retry-After": "15" } }))
    .mockResolvedValueOnce(Response.json({ ...payment, confirming: "0.00" }));
  vi.stubGlobal("fetch", fetcher);
  const started = Date.now();
  await show(createElement(ShopUsdtCheckout, { orderId: ORDER_ID, lang, onPaid: vi.fn() }));
  expect(panel.textContent).toContain("Send the remaining 6.34 USDT");
  await act(() => vi.advanceTimersByTimeAsync(started + USDT_POLL_MS - Date.now()));
  expect(panel.textContent).toContain(shopCopy.en.usdtRetrying);
  expect(panel.textContent).not.toContain(payment.address);
  expect(panel.textContent).not.toContain("6.34");
  expect(button(shopCopy.en.usdtCopyAmount)).toBeUndefined();
  expect(button(shopCopy.en.usdtCheckAgain)).toBeUndefined();
  const delay = status === 429 ? 15_000 : USDT_POLL_MS;
  await act(() => vi.advanceTimersByTimeAsync(delay - 1));
  expect(fetcher).toHaveBeenCalledTimes(2);
  await act(() => vi.advanceTimersByTimeAsync(1));
  expect(panel.textContent).toContain("Send the remaining 7.34 USDT");
  expect(button(shopCopy.en.usdtCopyAmount)).toBeDefined();
});

test("a rate-limited final check leaves the buyer a way to retry without stale instructions", async () => {
  let limited = false;
  vi.stubGlobal("fetch", async () =>
    limited
      ? Response.json({ error: "Slow down." }, { status: 429, headers: { "Retry-After": "15" } })
      : Response.json(usdtPayResponse),
  );
  await show(createElement(ShopUsdtCheckout, { orderId: ORDER_ID, lang, onPaid: vi.fn() }));
  const finishRound = async () => {
    vi.setSystemTime(Date.now() + USDT_POLL_LIMIT_MS);
    await act(() => vi.advanceTimersByTimeAsync(15_000));
  };
  await finishRound();
  limited = true;
  await act(async () => button(shopCopy.en.usdtCheckAgain)!.click());
  await finishRound();
  expect(panel.querySelector('[aria-busy="true"]')).toBeNull();
  expect(panel.textContent).not.toContain(usdtPayResponse.address);
  expect(button(shopCopy.en.usdtCheckAgain)).toBeDefined();
  limited = false;
  await act(() => vi.advanceTimersByTimeAsync(15_000));
  await act(async () => button(shopCopy.en.usdtCheckAgain)!.click());
  expect(panel.textContent).toContain(usdtPayResponse.address);
});

test("a stale receipt shows both transfer amounts without payment controls", async () => {
  const error = "Do not send more USDT. Confirmed: 5.00 USDT. Awaiting confirmation: 1.000001 USDT.";
  const receipt = { status: "stale", error, received: "5.00", confirming: "1.000001" };
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json(usdtPayResponse))
      .mockResolvedValueOnce(Response.json(receipt, { status: 409 })),
  );
  await show(createElement(ShopUsdtCheckout, { orderId: ORDER_ID, lang, onPaid: vi.fn() }));
  await act(() => vi.advanceTimersByTimeAsync(USDT_POLL_MS));
  expect(panel.textContent).toContain(error);
  expect(panel.textContent).not.toContain(usdtPayResponse.address);
  expect(panel.querySelector('[data-slot="qr-code"]')).toBeNull();
  expect(button(shopCopy.en.usdtCopyAmount)).toBeUndefined();
  expect(button(shopCopy.en.usdtCheckAgain)).toBeDefined();
});

test("a stale seat order withdraws the address and a paid order never offers another transfer", async () => {
  const onPaid = vi.fn();
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(usdtPayResponse))
    .mockResolvedValueOnce(Response.json({ error: "Price expired." }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ status: "paid" }));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopUsdtCheckout, { orderId: ORDER_ID, lang, onPaid }));
  expect(panel.textContent).toContain(usdtPayResponse.address);
  await act(() => vi.advanceTimersByTimeAsync(USDT_POLL_MS));
  expect(panel.textContent).not.toContain(usdtPayResponse.address);
  expect(button(shopCopy.en.usdtCopyAmount)).toBeUndefined();
  await act(async () => button(shopCopy.en.usdtCheckAgain)!.click());
  expect(panel.textContent).toContain(shopCopy.en.usdtPaid);
  expect(onPaid).toHaveBeenCalledOnce();
  expect(button(shopCopy.en.usdtCopyAmount)).toBeUndefined();
});

test.each([
  ["password-login", null, shopCopy.en.passwordLoginButton],
  ["login", shopCopy.en.passwordUseLink, shopCopy.en.loginButton],
  ["forgot", shopCopy.en.forgotLink, shopCopy.en.forgotButton],
  ["register", shopCopy.en.registerTab, shopCopy.en.registerButton],
] as const)("the %s form submits only the fields that belong to it", async (route, toggle, label) => {
  const posts: [string, unknown][] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.endsWith("/catalog")) return Response.json(catalogResponse);
    if (url.endsWith("/account")) return Response.json({}, { status: 401 });
    posts.push([url, JSON.parse(String(init.body))]);
    return Response.json({ email: "buyer@example.test", claimed: 0 });
  });
  await show(createElement(ShopAccount, { lang }));
  if (toggle) await click(toggle);
  const email = "buyer@example.test";
  const password = "example password";
  await act(async () => {
    for (const input of panel.querySelectorAll<HTMLInputElement>("form input")) {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      set.call(input, input.type === "email" ? email : password);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  const submit = panel.querySelector<HTMLButtonElement>('form button[type="submit"]')!;
  expect(submit.textContent).toBe(label);
  await act(async () => submit.click());
  const body = route === "password-login" || route === "register" ? { email, password } : { email };
  expect(posts).toEqual([[`/api/shop/account/${route}`, body]]);
});

for (const locale of ["en", "zh"] as const) {
  test(`${locale}: account history distinguishes additions from older renewals`, async () => {
    lang = locale;
    const renewal = accountResponse.orders[1]!;
    const addition = { ...renewal, id: ORDER_ID, seatsAdded: 3 };
    vi.stubGlobal("fetch", async (url: string) =>
      url.endsWith("account")
        ? Response.json({ email: "buyer@example.test", subscriptions: [], orders: [addition, renewal] })
        : Response.json({}, { status: 404 }),
    );
    await show(createElement(ShopAccount, { lang }));
    const t = shopCopy[lang];
    const headings = Array.from(panel.querySelectorAll("h3"), (node) => node.textContent);
    expect(headings).toContain(`${addition.productName} · ${t.seatOrderLabel}`);
    expect(headings).toContain(`${renewal.productName} · ${t.renewalLabel}`);
    expect(panel.textContent).toContain(t.seatOrderCount);
    expect(panel.textContent?.split(shopIntl[lang]("renewalPeriods", { periods: 2, totalDays: 60 }))).toHaveLength(2);
  });
  for (const status of ["pending", "paid"]) {
    test(`${locale}: a ${status} seat addition never promises a renewal`, async () => {
      lang = locale;
      const t = shopCopy[lang];
      const data = {
        ...orderResponse,
        code: null,
        codeStatus: null,
        subscription: null,
        order: {
          ...orderResponse.order,
          kind: "renewal",
          status,
          seatsAdded: 3,
          mailboxCount: 3,
          provider: "usdt",
          currency: "usdt",
          subscriptionId: "subscription001",
        },
      };
      vi.stubGlobal("fetch", async (url: string) => {
        if (url.includes("orders?")) return Response.json(data);
        if (url.endsWith("pay/usdt")) return Response.json(usdtPayResponse);
        return Response.json({}, { status: 401 });
      });
      await show(createElement(ShopOrder, { lang }));
      expect(panel.textContent).toContain(status === "paid" ? t.seatOrderPaid : t.seatOrderConfirm);
      expect(panel.textContent).toContain(t.seatOrderCount);
      expect(panel.textContent).toContain(lang === "zh" ? "到期日不变" : "expiry date stays the same");
      expect(panel.textContent).not.toContain(t.renewalLabel);
      expect(panel.textContent).not.toContain(shopIntl[lang]("renewalPeriods", { periods: 1, totalDays: 30 }));
    });
  }
}

test("a lost Stripe removal reply refreshes the proposal and lets the buyer keep every seat", async () => {
  const group = seatGroup(5);
  const proposed = (targetSeats: number) =>
    Response.json({
      groups: [{ ...group, seats: { ...group.seats, pendingSeatChange: { targetSeats, removing: [] } } }],
      servers: {},
      webmail: null,
    });
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(list(5))
    .mockRejectedValueOnce(new TypeError("lost response"))
    .mockResolvedValueOnce(proposed(4))
    .mockResolvedValueOnce(Response.json({}, { status: 503 }))
    .mockResolvedValueOnce(proposed(5))
    .mockResolvedValueOnce(Response.json({ seats: 5, seatsNext: null, removing: [], effective: periodEnd }))
    .mockResolvedValueOnce(list(5));
  vi.stubGlobal("fetch", fetcher);
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsRemove);
  await click(shopCopy.en.seatsRemoveSubmit);
  expect(panel.textContent).toContain("Reduction to 4 seats");
  expect(button(shopCopy.en.seatsAdd)).toBeUndefined();
  expect(button(shopCopy.en.seatsRefresh)).toBeDefined();
  await click(shopCopy.en.seatsKeep);
  expect(panel.textContent).toContain(shopCopy.en.seatsKeepUnconfirmed);
  expect(button(shopCopy.en.seatsRemove)).toBeUndefined();
  await click(shopCopy.en.seatsKeep);
  expect(button(shopCopy.en.seatsKeep)).toBeUndefined();
  expect(button(shopCopy.en.seatsAdd)?.disabled).toBe(false);
  expect(fetcher).toHaveBeenCalledTimes(7);
});

test("an unconfirmed removal interrupts a quote and identifies the affected mailbox", async () => {
  const first = seatGroup(5);
  const mailbox = {
    id: "mailboxabcdefgh",
    email: "person@example.test",
    status: "active",
    quotaMb: 2048,
    usageMb: 1,
    created: "2026-10-01",
  };
  const pendingSeatChange = { targetSeats: 4, removing: [mailbox.id] };
  const updated = { ...first, mailboxes: [mailbox], seats: { ...first.seats, pendingSeatChange } };
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(list(5))
      .mockResolvedValueOnce(Response.json({ ...quote, quoteId: "hold" }))
      .mockResolvedValueOnce(Response.json({ groups: [updated], servers: {}, webmail: null })),
  );
  await show(createElement(ShopMailboxManager, { lang }));
  await click(shopCopy.en.seatsAdd);
  await click(shopCopy.en.seatsQuote);
  expect(button(shopCopy.en.seatsConfirmCard)).toBeDefined();
  await show(createElement(ShopMailboxManager, { lang, refresh: 1 }));
  expect(button(shopCopy.en.seatsConfirmCard)).toBeUndefined();
  expect(button(shopCopy.en.seatsKeep)).toBeDefined();
  expect(panel.textContent).toContain(shopCopy.en.seatsAffected);
  expect(panel.textContent?.split(mailbox.email).length).toBeGreaterThanOrEqual(3);
});

test("a pending replacement leaves the confirmed reduction and mailbox visible", async () => {
  const group = seatGroup(5);
  const mailbox = {
    id: "mailboxabcdefgh",
    email: "confirmed@example.test",
    status: "active",
    quotaMb: 2048,
    usageMb: 1,
    created: "2026-10-01",
  };
  const seats = {
    ...group.seats,
    seatsNext: 3,
    removing: [mailbox.id],
    pendingSeatChange: { targetSeats: 4, removing: [] },
  };
  const updated = { ...group, mailboxes: [mailbox], seats };
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValueOnce(Response.json({ groups: [updated], servers: {}, webmail: null })),
  );
  await show(createElement(ShopMailboxManager, { lang }));
  expect(panel.textContent).toContain("Reduction to 4 seats");
  expect(panel.textContent).toContain("Down to 3 seats");
  expect(panel.textContent).toContain(shopCopy.en.seatsPendingMailboxes);
  expect(panel.textContent?.split(mailbox.email).length).toBeGreaterThanOrEqual(3);
  expect(button(shopCopy.en.seatsKeep)).toBeDefined();
});
