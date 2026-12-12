// @vitest-environment happy-dom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ShopUsdtCheckout, USDT_POLL_LIMIT_MS, USDT_POLL_MS } from "~/storefront/components/ShopUsdtCheckout";
import { ShopAccount } from "~/storefront/components/ShopAccount";
import { ShopOrder } from "~/storefront/components/ShopOrder";
import { shopCopy, shopIntl } from "~/storefront/lib/shop-copy";
import { accountResponse, ORDER_ID, orderResponse, usdtPayResponse } from "./fixtures/shop-contract";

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
