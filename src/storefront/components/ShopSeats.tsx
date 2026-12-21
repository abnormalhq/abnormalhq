"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import { localePath } from "~/i18n/paths";
import type { Lang } from "~/storefront/i18n";
import {
  addSeats,
  formatDateTime,
  formatMoney,
  formatUsdt,
  keepSeats,
  quoteSeats,
  removeSeats,
  ShopApiError,
  type AccountMailbox,
  type AccountSeats,
  type SeatQuote,
} from "~/storefront/lib/shop";
import { describeShopError } from "~/storefront/lib/shop-error";
import { useShopCopy } from "./copy/hooks";
import { ShopActions, ShopAlert, ShopButton, ShopField, ShopMeta, ShopMetaRow, shopTextClass } from "./ShopParts";
import { ShopSeatStepper } from "./ShopSeatStepper";

type PaymentRequired = { periodEnd: string; invoice: NonNullable<AccountSeats["pendingSeatPayment"]> };

function accountPayment(seats: AccountSeats) {
  return { periodEnd: seats.periodEnd, invoice: seats.pendingSeatPayment ?? null, confirmedAfter: 0 };
}

function matchesSubscription(quote: SeatQuote, seats: AccountSeats) {
  return (
    quote.provider === seats.provider && quote.seats === seats.seats + quote.add && quote.periodEnd === seats.periodEnd
  );
}

/**
 * The seats of one seat subscription, inside its group of "My mailboxes": how many are used, adding seats for the rest of the
 * period and removing seats at the next renewal ("Seat plans" in docs/storefront-api.md). Every rule is mail's: this shows its
 * quote before anything is paid, sends the change and asks the manager to read the list again.
 * - Adding to a subscription renewed by hand (USDT, or manual by card) creates an order for the prorated amount, paid on the
 *   order page; the seats rise when it is paid.
 * - Adding to a card subscription charges the card at once. When the bank wants the buyer, nothing changes until Stripe confirms
 *   the payment made on its invoice page: the notice stays up with the link and a "Refresh seats" button.
 * - Removing never happens mid-period: the buyer picks the count and which mailboxes go, and can take it back until the renewal.
 */
export function ShopSeats({
  lang,
  orderId,
  seats,
  readId,
  mailboxes,
  locked,
  disabled,
  onChanged,
}: {
  lang: Lang;
  /** The subscription's purchase order: what the seat routes take. */
  orderId: string;
  seats: AccountSeats;
  /** Request that produced this account snapshot. */
  readId: number;
  mailboxes: readonly AccountMailbox[];
  /** The subscription is suspended or awaiting removal: nothing can be changed until it is renewed. */
  locked: boolean;
  /** Another change is running in the manager. */
  disabled: boolean;
  /** Read the list again and return the last request started before this change. */
  onChanged: () => number;
}) {
  const { t, intl } = useShopCopy();
  const router = useRouter();
  const [mode, setMode] = useState<"add" | "remove" | null>(null);
  const [count, setCount] = useState(1);
  const [quote, setQuote] = useState<SeatQuote | null>(null);
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const [busy, setBusy] = useState<"quote" | "add" | "remove" | "keep" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [lastRead, setLastRead] = useState(seats);
  const [payment, setPayment] = useState(() => accountPayment(seats));
  const awaiting = payment.invoice;
  const quoteRequest = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      quoteRequest.current?.abort();
    };
  }, []);

  const id = `seats-${orderId}`;
  const card = seats.provider === "stripe";
  const change = seats.pendingSeatChange;
  const pending = Boolean(change) || seats.seatsNext !== null;
  const cancelling = change?.targetSeats === seats.seats;
  // A manual subscription without a card price has none to show (mail then refuses to add seats, in its own words).
  const money = (cents: number) =>
    seats.provider === "usdt" ? formatUsdt(cents) : seats.currency ? formatMoney(cents, seats.currency, lang) : "";
  const periodEnd = formatDateTime(seats.periodEnd);
  // Read once when the panel appears: mail decides for real when the change is sent.
  const [shownAt] = useState(() => Date.now());
  const ended = Date.parse(seats.periodEnd) <= shownAt;
  const room = seats.max - seats.seats;
  // A manual subscription without a card price cannot take seats online: a mail at contract version 4 refuses, and one before it
  // (whose LDC subscription is read as manual with no price) would open an order in the retired currency that no page can pay.
  const unpriced = seats.provider === "manual" && !seats.currency;
  // React can batch an earlier account read with the charge reply. Only a read started after the
  // charge can clear its invoice. A reported payment, renewal or fulfilled target still takes priority.
  const freshRead = lastRead !== seats;
  if (freshRead) setLastRead(seats);
  const reported = seats.pendingSeatPayment;
  const clearsInvoice = reported === null && readId > payment.confirmedAfter;
  if (
    (freshRead && (reported || clearsInvoice) && reported !== awaiting) ||
    lastRead.provider !== seats.provider ||
    payment.periodEnd !== seats.periodEnd ||
    (awaiting && seats.seats >= awaiting.targetSeats)
  ) {
    setPayment(accountPayment(seats));
  }
  // A newly discovered invoice or withdrawn price invalidates any open form and its quote.
  if (((awaiting || pending) && mode !== null) || (unpriced && mode === "add")) {
    setMode(null);
    setQuote(null);
  } else if (quote && busy !== "add" && !matchesSubscription(quote, seats)) {
    setMode(null);
    setQuote(null);
    setError(t.seatsQuoteChanged);
  }
  useEffect(() => {
    if (unpriced || awaiting || pending) quoteRequest.current?.abort();
  }, [unpriced, awaiting, pending]);
  const removable = seats.seats - seats.min;
  function mailboxList(ids: readonly string[], empty: string) {
    const leaving = mailboxes.filter((mailbox) => ids.includes(mailbox.id));
    if (leaving.length === 0) return empty;
    return (
      <ul className="grid gap-0.5 text-right">
        {leaving.map((mailbox) => (
          <li className="font-mono wrap-anywhere" key={mailbox.id}>
            {mailbox.email}
          </li>
        ))}
      </ul>
    );
  }

  function open(next: "add" | "remove" | null) {
    quoteRequest.current?.abort();
    setMode(next);
    setCount(1);
    setQuote(null);
    setChosen([]);
    setError("");
    setNotice("");
  }

  async function run(kind: "add" | "remove" | "keep", work: () => Promise<string | PaymentRequired | void>) {
    if (busy) return;
    setBusy(kind);
    setError("");
    setNotice("");
    try {
      const result = await work();
      if (!mounted.current) return;
      setMode(null);
      setQuote(null);
      const confirmedAfter = onChanged();
      if (typeof result === "string") setNotice(result);
      else if (result) {
        // A newer payment read from the account wins even if this reply arrived last.
        setPayment((current) => (current === payment ? { ...result, confirmedAfter } : current));
      }
    } catch (cause) {
      if (!mounted.current) return;
      const uncertain = !(cause instanceof ShopApiError) || !cause.status || cause.status >= 500;
      if (card && (kind === "add" || uncertain)) {
        // A charge or renewal change may have succeeded even if its reply was lost.
        setMode(null);
        setQuote(null);
        onChanged();
        if (uncertain) {
          setError(kind === "add" ? t.seatsCheckBeforeRetry : t.seatsCheckChange);
          return;
        }
      }
      setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      if (mounted.current) setBusy(null);
    }
  }

  async function askQuote() {
    if (busy) return;
    quoteRequest.current?.abort();
    const controller = new AbortController();
    quoteRequest.current = controller;
    setBusy("quote");
    setError("");
    try {
      const next = await quoteSeats(orderId, count, controller.signal, lang);
      if (controller.signal.aborted) return;
      if (!matchesSubscription(next, seats)) {
        setMode(null);
        setError(t.seatsQuoteChanged);
        onChanged();
      } else if (card && !next.quoteId) {
        // A server before quote IDs cannot distinguish a retry from the next purchase.
        setError(t.seatsQuoteUnavailable);
      } else {
        setQuote(next);
      }
    } catch (cause) {
      if (!controller.signal.aborted) setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      if (mounted.current && quoteRequest.current === controller) setBusy(null);
    }
  }

  // How many mailboxes have to go for the rest to fit the seats that stay.
  const need = Math.max(0, mailboxes.length - (seats.seats - count));
  const picked = need === 0 ? [] : chosen;
  const removeProblem =
    picked.length < need
      ? intl("seatsRemoveChooseMore", { n: need - chosen.length })
      : picked.length > count
        ? intl("seatsRemoveChooseFewer", { n: count })
        : "";

  return (
    <div className="mt-5 rounded-control border border-border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="text-sm/normal font-medium">{t.seatsTitle}</h4>
        <p className="text-sm/normal">{intl("seatsUsed", { used: mailboxes.length, total: seats.seats })}</p>
      </div>
      <ShopMeta>
        {/* The length of the period comes from mail (`seats.periodDays`); a mail before the field says "per period". */}
        <ShopMetaRow label={t.seatsPriceLabel}>
          {intl("seatsPriceValue", { price: money(seats.seatPriceCents), days: seats.periodDays ?? 0 })}
        </ShopMetaRow>
        <ShopMetaRow label={t.seatsPeriodEnd}>{periodEnd}</ShopMetaRow>
        {/* A replacement can still fail, or the renewal can already have been invoiced under the confirmed plan. */}
        {seats.seatsNext !== null && (
          <>
            <ShopMetaRow label={change ? t.seatsConfirmed : t.seatsRemove}>
              {intl("seatsPending", { next: seats.seatsNext, date: periodEnd })}
            </ShopMetaRow>
            <ShopMetaRow label={t.seatsPendingMailboxes}>
              {mailboxList(seats.removing, t.seatsPendingNoMailboxes)}
            </ShopMetaRow>
          </>
        )}
        {change && (
          <>
            <ShopMetaRow label={t.seatsRequested}>
              {cancelling
                ? t.seatsKeepUnconfirmed
                : intl("seatsRemovalUnconfirmed", { next: change.targetSeats, date: periodEnd })}
            </ShopMetaRow>
            {!cancelling && (
              <ShopMetaRow label={t.seatsAffected}>{mailboxList(change.removing, t.seatsNoneSelected)}</ShopMetaRow>
            )}
          </>
        )}
      </ShopMeta>
      {error && <ShopAlert className="mt-4 mb-0">{error}</ShopAlert>}
      {notice && !change && (
        <p className="mt-4 text-sm/[1.7]" role="status">
          {notice}
        </p>
      )}
      {awaiting && (
        <div className="mt-4 rounded-control bg-indigo-soft p-4" role="status">
          <p className="text-sm/[1.7]">{awaiting.invoiceUrl ? t.seatsPaymentRequired : t.seatsPaymentRequiredNoLink}</p>
          <ShopActions>
            {awaiting.invoiceUrl && (
              <ShopButton render={<a href={awaiting.invoiceUrl} target="_blank" rel="noreferrer" />}>
                {t.seatsOpenInvoice}
                <span aria-hidden="true">↗</span>
              </ShopButton>
            )}
            <ShopButton variant="outline" type="button" disabled={disabled} onClick={onChanged}>
              {t.seatsRefresh}
            </ShopButton>
          </ShopActions>
        </div>
      )}

      {mode === "add" && !unpriced && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (unpriced || disabled) return;
            if (!quote) return void askQuote();
            void run("add", async () => {
              const result = await addSeats(orderId, quote, lang);
              if (result.kind === "order") {
                // An order to pay, like a renewal order: the seats rise when it is paid.
                router.push(localePath(lang, `/shop/orders/?id=${encodeURIComponent(result.orderId)}`));
                return;
              }
              if (result.kind === "payment_required") {
                const invoice = { invoiceUrl: result.invoiceUrl, targetSeats: quote.seats };
                return { periodEnd: quote.periodEnd, invoice };
              }
              return intl("seatsApplied", { n: result.seats });
            });
          }}
        >
          <ShopField
            htmlFor={`${id}-add`}
            label={t.seatsAddCount}
            hint={intl("seatsAddRoom", { n: room })}
            hintId={`${id}-add-hint`}
          >
            <ShopSeatStepper
              id={`${id}-add`}
              value={count}
              min={1}
              max={room}
              disabled={busy !== null}
              fewerLabel={t.seatFewer}
              moreLabel={t.seatMore}
              describedBy={`${id}-add-hint`}
              onChange={(value) => {
                // The price shown was for the count before.
                quoteRequest.current?.abort();
                setCount(value);
                setQuote(null);
              }}
            />
          </ShopField>
          {quote && (
            <div className="rounded-control bg-indigo-soft p-4 text-sm/[1.7]" role="status">
              <p>
                {quote.provider === "usdt"
                  ? intl("seatsQuoteOrder", {
                      n: quote.add,
                      price: formatUsdt(quote.priceCents),
                      date: formatDateTime(quote.periodEnd),
                    })
                  : quote.exact
                    ? intl("seatsQuoteOrder", {
                        n: quote.add,
                        price: formatMoney(quote.priceCents, quote.currency, lang),
                        date: formatDateTime(quote.periodEnd),
                      })
                    : intl("seatsQuoteCard", {
                        n: quote.add,
                        price: formatMoney(quote.priceCents, quote.currency, lang),
                        date: formatDateTime(quote.periodEnd),
                      })}
              </p>
              <p className="mt-1 text-muted-foreground">
                {intl("seatsQuoteAfter", {
                  total: quote.seats,
                  renew: money(seats.seatPriceCents * quote.seats),
                  days: seats.periodDays ?? 0,
                })}
              </p>
            </div>
          )}
          <ShopActions>
            <ShopButton type="submit" variant={quote ? "default" : "outline"} disabled={busy !== null || disabled}>
              {busy === "quote"
                ? t.seatsQuoting
                : busy === "add"
                  ? t.seatsAdding
                  : !quote
                    ? t.seatsQuote
                    : card
                      ? t.seatsConfirmCard
                      : t.seatsConfirmOrder}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy === "add"} onClick={() => open(null)}>
              {t.passwordCancel}
            </ShopButton>
          </ShopActions>
        </form>
      )}

      {mode === "remove" && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (removeProblem) return setError(removeProblem);
            void run("remove", async () => {
              const result = await removeSeats(orderId, count, picked, lang);
              return intl("seatsRemovalScheduled", {
                next: result.seatsNext ?? seats.seats - count,
                date: formatDateTime(result.effective),
              });
            });
          }}
        >
          <ShopField
            htmlFor={`${id}-remove`}
            label={t.seatsRemoveCount}
            hint={intl("seatsRemoveRoom", { n: removable })}
            hintId={`${id}-remove-hint`}
          >
            <ShopSeatStepper
              id={`${id}-remove`}
              value={count}
              min={1}
              max={removable}
              disabled={busy !== null}
              fewerLabel={t.seatFewer}
              moreLabel={t.seatMore}
              describedBy={`${id}-remove-hint`}
              onChange={(value) => {
                setCount(value);
                setError("");
              }}
            />
          </ShopField>
          <p className="text-sm/[1.7] text-muted-foreground">{intl("seatsRemoveHint", { date: periodEnd })}</p>
          {need === 0 ? (
            <p className="mt-3 text-sm/[1.7]">{t.seatsRemoveChooseNone}</p>
          ) : (
            <fieldset className="mt-4" aria-describedby={`${id}-remove-warning`}>
              <legend className="text-sm/body">{intl("seatsRemoveChoose", { n: need })}</legend>
              <ul className="mt-2 grid gap-1.5">
                {mailboxes.map((mailbox) => (
                  <li key={mailbox.id}>
                    <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm/normal">
                      <Checkbox
                        checked={chosen.includes(mailbox.id)}
                        disabled={busy !== null}
                        onCheckedChange={(checked) => {
                          setError("");
                          setChosen((current) =>
                            checked === true ? [...current, mailbox.id] : current.filter((item) => item !== mailbox.id),
                          );
                        }}
                      />
                      <span className="font-mono wrap-anywhere">{mailbox.email}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-label/[1.6] text-destructive" id={`${id}-remove-warning`}>
                {t.seatsRemoveWarning}
              </p>
            </fieldset>
          )}
          <ShopActions>
            <ShopButton type="submit" variant="destructive" disabled={busy !== null || disabled}>
              {busy === "remove" ? t.seatsRemoving : t.seatsRemoveSubmit}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy !== null} onClick={() => open(null)}>
              {t.passwordCancel}
            </ShopButton>
          </ShopActions>
        </form>
      )}

      {mode === null && !locked && !awaiting && (
        <>
          <ShopActions>
            {change && (
              <ShopButton variant="outline" type="button" disabled={busy !== null || disabled} onClick={onChanged}>
                {t.seatsRefresh}
              </ShopButton>
            )}
            {pending ? (
              <ShopButton
                variant="outline"
                type="button"
                disabled={busy !== null || disabled}
                onClick={() =>
                  void run("keep", async () => {
                    await keepSeats(orderId, lang);
                    return t.seatsKept;
                  })
                }
              >
                {busy === "keep" ? t.seatsKeeping : t.seatsKeep}
              </ShopButton>
            ) : (
              <>
                {!ended && !unpriced && room > 0 && (
                  <ShopButton variant="outline" type="button" disabled={disabled} onClick={() => open("add")}>
                    {t.seatsAdd}
                  </ShopButton>
                )}
                {removable > 0 && (
                  <ShopButton variant="outline" type="button" disabled={disabled} onClick={() => open("remove")}>
                    {t.seatsRemove}
                  </ShopButton>
                )}
              </>
            )}
          </ShopActions>
          {!pending && (ended || unpriced || room <= 0 || removable <= 0) && (
            <p className={shopTextClass}>
              {[
                ended
                  ? t.seatsEnded
                  : unpriced
                    ? t.seatsUnpriced
                    : room <= 0
                      ? intl("seatsAtMax", { max: seats.max })
                      : "",
                removable <= 0 ? intl("seatsAtMin", { min: seats.min }) : "",
              ]
                .filter(Boolean)
                .join(" ")}
            </p>
          )}
        </>
      )}
    </div>
  );
}
