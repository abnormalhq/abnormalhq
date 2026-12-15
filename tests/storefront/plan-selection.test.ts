// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CompareTable } from "~/components/CompareTable";
import { PriceCalculator } from "~/components/PriceCalculator";
import { compareContent, compareRows } from "~/content/compare";
import { copies, marketingTranslator } from "~/i18n";
import { compareView } from "~/lib/compare";
import { ShopMailboxManager } from "~/storefront/components/ShopMailboxManager";
import { Shop } from "~/storefront/components/Shop";
import { ShopTrial } from "~/storefront/components/ShopTrial";
import { parseShopCatalog } from "~/storefront/lib/catalog";
import { storedAddress } from "~/storefront/lib/address";
import { shopCopy, shopIntl } from "~/storefront/lib/shop-copy";
import { catalogResponse } from "./fixtures/shop-contract";

let lang: "zh" | "en";
const messages = {
  en: { t: shopCopy.en, intl: shopIntl.en },
  zh: { t: shopCopy.zh, intl: shopIntl.zh },
};
vi.mock("~/storefront/components/copy/hooks", () => ({
  useShopCopy: () => messages[lang],
}));
vi.mock("next-intl", () => ({ useTranslations: () => marketingTranslator(lang) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}) }));

let root: Root;
let panel: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  panel = document.createElement("div");
  document.body.append(panel);
  root = createRoot(panel);
});
afterEach(() => {
  act(() => root.unmount());
  panel.remove();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
});

async function select(value: string) {
  const control = panel.querySelector("select")!;
  await act(async () => {
    control.value = value;
    control.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

test.each(["en", "zh"] as const)(
  "a domain mismatch requires dropping the address or picking another plan (%s)",
  async (locale) => {
    lang = locale;
    const catalog = { ...catalogResponse, trial: { quotaMb: 0, days: 1 } };
    history.replaceState(null, "", "/shop/?address=buyer%40elsewhere.test&seats=2");
    const fetcher = vi.fn(async (url: string) => Response.json(url.endsWith("/catalog") ? catalog : null));
    vi.stubGlobal("fetch", fetcher);
    await act(async () => root.render(createElement(Shop, { lang })));
    const plan = panel.querySelector("article")!;
    expect(panel.textContent).toContain(shopCopy[lang].trial.defaultSize);
    expect(panel.textContent).not.toContain("0 MB");
    expect(plan.textContent).toContain("@elsewhere.test");
    expect(plan.textContent).not.toContain(shopCopy[lang].payCard);
    expect(storedAddress()).toBe("buyer@elsewhere.test");
    await act(async () => plan.querySelector("button")!.click());
    expect(location.search).toBe("?seats=2");
    expect(storedAddress()).toBe("");
    expect(plan.textContent).toContain(shopCopy[lang].payCard);
    expect(fetcher.mock.calls.some(([url]) => url.endsWith("/checkout"))).toBe(false);
  },
);

test("the trial claim panel describes a default quota without showing zero storage", async () => {
  lang = "en";
  vi.stubGlobal("fetch", async () =>
    Response.json({
      trial: { claimed: false, quotaMb: 0, days: 1, domains: ["example.org"], productName: "Trial" },
    }),
  );
  await act(async () => root.render(createElement(ShopTrial, { lang, onClaimed: vi.fn() })));
  expect(panel.textContent).toContain("standard-size mailbox for 1 day,");
});

test("choosing a nearby quantity updates the spinbutton and checkout together", async () => {
  lang = "zh";
  const product = catalogResponse.products[0]!;
  const catalog = parseShopCatalog({
    ...catalogResponse,
    products: [product, { ...product, id: "planmonthlyabcd", mailboxCount: 5, customDomains: 1 }],
  });
  await act(async () =>
    root.render(createElement(PriceCalculator, { catalog, lang, copy: copies.zh.pricing, shop: "/zh/shop/" })),
  );
  await select("own");
  expect(panel.querySelector("a")).toBeNull();
  const suggestion = panel.querySelector<HTMLButtonElement>('[role="group"] button')!;
  expect(suggestion.textContent).toBe("5 个邮箱");
  await act(async () => suggestion.click());
  expect(panel.querySelector("input")?.value).toBe("5");
  expect(panel.querySelector("a")?.getAttribute("href")).toBe("/zh/shop/?plan=planmonthlyabcd");
  expect(panel.textContent).not.toContain("× 5");
});

test("the comparison keeps Abnormal Mail beside the chosen service and can restore every column", async () => {
  lang = "en";
  const content = compareContent.en;
  const view = compareView(lang, null);
  await act(async () =>
    root.render(
      createElement(CompareTable, {
        columns: view.columns,
        rows: compareRows.map((key) => ({ key, label: content.rows[key] })),
        marks: content.marks,
        heading: content.tableTitle,
        sourcesLabel: content.sourcesTitle,
        copy: copies.en.compare,
      }),
    ),
  );
  expect(panel.querySelectorAll("thead th")).toHaveLength(7);
  await select("fastmail");
  expect(panel.querySelectorAll("thead th")).toHaveLength(3);
  expect(panel.textContent).toContain("Abnormal Mail");
  expect(panel.querySelector("thead a")?.getAttribute("href")).toBe("#compare-sources-fastmail");
  for (const row of panel.querySelectorAll("tbody tr")) expect(row.querySelectorAll("td")).toHaveLength(2);
  await select("");
  expect(panel.querySelectorAll("thead th")).toHaveLength(7);
});

test("a newly generated mailbox password can be copied after a successful reset and dismissed", async () => {
  lang = "en";
  const t = shopCopy.en;
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  const box = {
    id: "mailbox00000001",
    email: "buyer@example.org",
    status: "active",
    quotaMb: 512,
    usageMb: 1,
    created: "2026-11-01T00:00:00.000Z",
  };
  const group = {
    orderId: "demoorder000001",
    productName: "Solo",
    code: "ABCD-EFGH-JKLM-NPQR",
    codeStatus: "available",
    usesLeft: 0,
    mailboxLimit: 1,
    codeExpires: null,
    domains: ["example.org"],
    locked: false,
    mailboxes: [box],
  };
  let saved = "";
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.endsWith("/password")) {
      saved = (JSON.parse(String(init.body)) as { password: string }).password;
      return Response.json({ ok: true });
    }
    return Response.json({ groups: [group], servers: {}, webmail: null });
  });
  const click = async (name: string) => {
    const button = [...panel.querySelectorAll("button")].find((button) => button.textContent === name);
    expect(button, name).toBeDefined();
    await act(async () => button!.click());
  };
  await act(async () => root.render(createElement(ShopMailboxManager, { lang })));
  await click(t.mailboxResetPassword);
  await click(t.mailboxGenerate);
  await click(t.mailboxSavePassword);
  expect(saved.length).toBeGreaterThanOrEqual(8);
  const field = `input[aria-label="${t.mailboxCreatedPassword}"]`;
  expect(panel.querySelector<HTMLInputElement>(field)?.value).toBe(saved);
  await click(t.mailboxCopy);
  expect(write).toHaveBeenLastCalledWith(saved);
  await click(t.mailboxCreatedDismiss);
  expect(panel.querySelector(field)).toBeNull();
  expect(sessionStorage.length).toBe(0);
  expect(localStorage.length).toBe(0);
});
