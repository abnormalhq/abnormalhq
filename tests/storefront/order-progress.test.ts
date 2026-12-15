import { expect, test } from "vitest";
import {
  CARD_POLL_LIMIT_MS,
  CARD_POLL_MAX_MS,
  CARD_POLL_MS,
  cardPollDelay,
  orderSteps,
} from "~/storefront/lib/order-progress";
import { shopCopy } from "~/storefront/lib/shop-copy";

test("an unpaid order is at the payment step", () => {
  expect(orderSteps({ status: "pending", kind: "purchase" })).toEqual([
    { key: "placed", status: "complete" },
    { key: "pay", status: "current" },
    { key: "code", status: "upcoming" },
  ]);
});

test("a paid purchase leaves the code to collect; a paid renewal is complete", () => {
  expect(orderSteps({ status: "paid" }).map((step) => step.status)).toEqual(["complete", "complete", "current"]);
  expect(orderSteps({ status: "paid", kind: "renewal" })).toEqual([
    { key: "placed", status: "complete" },
    { key: "pay", status: "complete" },
    { key: "done", status: "complete" },
  ]);
});

test("every step has a title in both languages", () => {
  for (const lang of ["en", "zh"] as const) {
    for (const kind of ["purchase", "renewal"] as const) {
      for (const step of orderSteps({ status: "pending", kind }))
        expect(shopCopy[lang].progress[step.key]).toBeTruthy();
    }
  }
});

test("a card order is looked at every 5 s for the first minute, then further apart up to 30 s, for ten minutes a round", () => {
  expect(CARD_POLL_MS).toBe(5_000);
  expect(CARD_POLL_MAX_MS).toBe(30_000);
  expect(CARD_POLL_LIMIT_MS).toBe(10 * 60 * 1000);
  // The first minute keeps the quick pace the page always had: a payment confirmed in seconds shows in seconds.
  for (let attempts = 0; attempts <= 12; attempts++) expect(cardPollDelay(attempts)).toBe(CARD_POLL_MS);
  const delays = Array.from({ length: 40 }, (_, attempts) => cardPollDelay(attempts));
  for (let index = 1; index < delays.length; index++) expect(delays[index]).toBeGreaterThanOrEqual(delays[index - 1]!);
  expect(cardPollDelay(13)).toBe(7_500);
  expect(cardPollDelay(16)).toBeLessThan(CARD_POLL_MAX_MS);
  expect(cardPollDelay(17)).toBe(CARD_POLL_MAX_MS);
  expect(cardPollDelay(1_000)).toBe(CARD_POLL_MAX_MS);

  // A round (looking while the tab is visible) lasts ten minutes, not the twelve looks of a minute it used to.
  let elapsed = CARD_POLL_MS;
  let looks = 0;
  while (elapsed < CARD_POLL_LIMIT_MS) {
    looks += 1;
    elapsed += cardPollDelay(looks);
  }
  expect(looks).toBeGreaterThan(12);
  expect(looks).toBeLessThan(40);
});
