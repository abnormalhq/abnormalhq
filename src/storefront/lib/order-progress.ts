/** Payment polling intervals and the three steps between checkout and mailbox activation. */

/** The first look at a pending order paid by card, and the pace of the first minute. */
export const CARD_POLL_MS = 5_000;
/** How many looks are CARD_POLL_MS apart before the waits grow: most payments are confirmed within that first minute. */
const CARD_POLL_QUICK = 12;
/** The longest wait between two looks. */
export const CARD_POLL_MAX_MS = 30_000;
/**
 * How long one round of looking lasts: long enough for a slow 3-D Secure check, a bank's redirect or a late webhook. When it
 * runs out the page stops saying it is waiting, and the buyer coming back to the tab starts a new round.
 */
export const CARD_POLL_LIMIT_MS = 10 * 60 * 1000;

/** The wait before the next look after `attempts` looks: CARD_POLL_MS for the first minute, then half as long again each time, up to CARD_POLL_MAX_MS. */
export function cardPollDelay(attempts: number): number {
  return Math.min(CARD_POLL_MAX_MS, Math.round(CARD_POLL_MS * 1.5 ** Math.max(0, attempts - CARD_POLL_QUICK)));
}

export type OrderStepStatus = "complete" | "current" | "upcoming";
export type OrderStep = { key: "placed" | "pay" | "code" | "done"; status: OrderStepStatus };

/**
 * Three steps: the order exists, it is paid, and what the payment gives. A purchase ends with collecting the code, which is
 * the buyer's to do, so it is the current step once paid; a renewal or an upgrade has nothing left to do and is complete.
 */
export function orderSteps(order: { status: string; kind?: "purchase" | "renewal" }): OrderStep[] {
  const paid = order.status === "paid";
  const purchase = order.kind !== "renewal";
  return [
    { key: "placed", status: "complete" },
    { key: "pay", status: paid ? "complete" : "current" },
    { key: purchase ? "code" : "done", status: !paid ? "upcoming" : purchase ? "current" : "complete" },
  ];
}
