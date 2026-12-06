import { describe, expect, it } from "vitest";
import { catalogSettles, keepConfirmedPayment } from "~/storefront/lib/order-query";

const order = (status: string, redeemed = false) => ({ order: { status, redeemed } });

describe("keepConfirmedPayment", () => {
  it("keeps a confirmed payment over a slower read that still finds the order pending", () => {
    const paid = order("paid");
    expect(keepConfirmedPayment(paid, order("pending"))).toBe(paid);
  });

  it("takes a newer read of a paid order, so a code used since shows as used", () => {
    const again = order("paid", true);
    expect(keepConfirmedPayment(order("paid"), again)).toBe(again);
    const first = order("pending");
    expect(keepConfirmedPayment(undefined, first)).toBe(first);
  });
});

describe("catalogSettles", () => {
  const state = { data: {}, isError: false, isStale: false, isFetching: false };
  it("settles on a current answer, even while it is read again", () => {
    expect(catalogSettles(state)).toBe(true);
    expect(catalogSettles({ ...state, isFetching: true })).toBe(true);
  });

  it("does not settle on a cached answer being read again, a failed read, or nothing yet", () => {
    expect(catalogSettles({ ...state, isStale: true, isFetching: true })).toBe(false);
    expect(catalogSettles({ ...state, isError: true })).toBe(false);
    expect(catalogSettles({ ...state, data: undefined, isFetching: true })).toBe(false);
  });
});
