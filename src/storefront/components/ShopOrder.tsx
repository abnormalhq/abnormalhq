"use client";

import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { focusManager, useQuery, useQueryClient, type Query } from "@tanstack/react-query";
import { Badge } from "~/components/ui/badge";
import { EmptyState, EmptyStateActions, EmptyStateDescription } from "~/components/ui/empty-state";
import { CopyButton } from "~/components/ui/copy-button";
import { PricingPrice } from "~/components/ui/pricing-card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import { LANG_PATHS, storePath, type Lang } from "~/storefront/i18n";
import {
  getShopOrder,
  reconcileShopOrder,
  shopApiRoot,
  type PublicShopOrder,
  formatAmount,
  formatLegacyAmount,
  LEGACY_PROVIDER,
  ShopApiError,
  formatDateTime,
  formatMoney,
} from "~/storefront/lib/shop";
import { orderCoupon, recallCoupon } from "~/storefront/lib/coupon";
import {
  CARD_POLL_LIMIT_MS,
  CARD_POLL_MS,
  cardPollDelay,
  markAwaiting,
  orderSteps,
  takeAwaiting,
} from "~/storefront/lib/order-progress";
import { keepConfirmedPayment } from "~/storefront/lib/order-query";
import { describeShopError } from "~/storefront/lib/shop-error";
import { useShopCopy } from "./copy/hooks";
import { cn } from "~/lib/utils";
import { withBase } from "~/storefront/site";
import { supportEmail } from "~/storefront/config";
import { celebrate } from "./onboard/celebrate";
import { ShopDetails } from "./ShopDetails";
import {
  ShopActions,
  ShopAlert,
  ShopButton,
  ShopHero,
  ShopMeta,
  ShopMetaRow,
  ShopOrderCode,
  ShopPanel,
  ShopProgress,
  shopChipClass,
  ShopSuccessMark,
  ShopTextLink,
  shopArriveClass,
  shopEmptyStateClass,
  shopEmptyTextClass,
  shopHeadingClass,
  shopHeadingRowClass,
  shopInputClass,
  shopNoteClass,
  shopOrderPageClass,
  shopTextClass,
} from "./ShopParts";
import { ShopSession } from "./ShopSession";
import { ShopStripeCheckout } from "./ShopStripeCheckout";
import { ShopUsdtCheckout } from "./ShopUsdtCheckout";
import { planName } from "~/storefront/lib/plan-text";

export function ShopOrder({ lang }: { lang: Lang }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id") ?? "";
  return (
    <ShopOrderContent
      key={orderId}
      lang={lang}
      orderId={orderId}
      paymentError={searchParams.get("error") === "payment"}
    />
  );
}

/** The remembered code never changes while the order page is open; it is read once the page runs in the browser. */
const noSubscription = () => () => {};
/** After pay/usdt answers paid: how many times the order is read until it shows paid, and how long apart. */
const USDT_PAID_READS = 6;
const USDT_PAID_READ_MS = 2_000;

type OrderKey = readonly ["shop-order", string, Lang];

/** What refreshOrder's reads throw while the order still reads pending, so Query asks again. */
class OrderStillPending extends Error {
  constructor(readonly order: PublicShopOrder) {
    super("The order is still pending");
  }
}

/** An order paid in a way the shop no longer offers (or one from before providers were published): shown, never paid. */
function isLegacy(order: PublicShopOrder["order"]): boolean {
  return order.provider === LEGACY_PROVIDER || order.provider === undefined;
}

/** The wait before the next look at a pending card order in this round, or false: not a pending card order, or the round ran out. */
function cardPollInterval(
  query: Query<PublicShopOrder, Error, PublicShopOrder, OrderKey>,
  start: { at: number; reads: number },
): number | false {
  const order = query.state.data?.order;
  // A USDT order's panel asks by itself, and a legacy order can no longer be paid.
  if (order?.status !== "pending" || order.provider === "usdt" || isLegacy(order)) return false;
  const reads = query.state.dataUpdateCount + query.state.errorUpdateCount;
  // The first read that finds the order pending starts the first round; the page starts the later ones.
  if (!start.at) Object.assign(start, { at: Date.now(), reads });
  if (Date.now() - start.at >= CARD_POLL_LIMIT_MS) return false;
  return cardPollDelay(reads - start.reads);
}

function ShopOrderContent({ lang, orderId, paymentError }: { lang: Lang; orderId: string; paymentError: boolean }) {
  const { t, intl } = useShopCopy();
  const validId = /^[a-z0-9]{15}$/.test(orderId);
  const queryClient = useQueryClient();
  const orderKey: OrderKey = ["shop-order", orderId, lang];
  // The current round of looking at a pending card order: when it began, and how many reads came before it.
  const pollStart = useRef({ at: 0, reads: 0 });
  const orderQuery = useQuery({
    queryKey: orderKey,
    queryFn: ({ signal }) => getShopOrder(orderId, signal, lang),
    enabled: validId,
    // A failed first read shows the error and a Retry button; a failed look while polling leaves the manual check available.
    retry: false,
    structuralSharing: keepConfirmedPayment,
    // The order can hold a redeem code and may be the account's alone: once the page is left it is not kept, so coming
    // back (through the browser's history after signing out, say) reads it again instead of showing the copy.
    gcTime: 0,
    // A card payment is confirmed by mail's webhook a little after the payment page: look again at the pace of cardPollDelay while the tab is visible, until the round runs out. The USDT panel asks pay/usdt instead, which also
    // has mail look at the chain.
    refetchInterval: (query) => cardPollInterval(query, pollStart.current),
    refetchIntervalInBackground: false,
    // The buyer coming back (from the bank's page, a 3-D Secure app or another tab) is handled below, with a new round.
    refetchOnWindowFocus: false,
  });
  const result = orderQuery.data ?? null;
  // Errors of what the buyer pressed (the manual check, a USDT payment's last reads); a failed first read is loadError.
  const [error, setError] = useState("");
  const loadError =
    !result && orderQuery.error ? describeShopError(orderQuery.error, lang, { t, intl }, { notFound: t.notFound }) : "";
  // No order with this number in this browser (or the account it is signed in to): trying again finds nothing, signing in may.
  const missing = Boolean(loadError) && orderQuery.error instanceof ShopApiError && orderQuery.error.status === 404;
  const [notice, setNotice] = useState("");
  const [checking, setChecking] = useState(false);
  const checkLock = useRef(false);
  // A card order is paid on this page with Stripe Elements by default; without a publishable key in the backend, or when the form cannot load, the "Pay with Stripe" form takes over.
  const [hostedCard, setHostedCard] = useState(false);
  // Each time the buyer pays on this page, polling starts over (the first round may have run out while they typed the card).
  const [pollRound, setPollRound] = useState(0);
  // The round of polling that ran out without a payment: until then the page says it is waiting for the payment.
  const [pollEnded, setPollEnded] = useState(-1);
  const successMark = useRef<HTMLDivElement>(null);
  // This tab showed the order waiting for payment (now or before the trip to the payment page): its payment is celebrated.
  const awaited = useRef(false);
  const order = result?.order;
  const paid = order?.status === "paid";
  const pending = order?.status === "pending";
  const renewal = order?.kind === "renewal";
  const seatsAdded = renewal ? (order.seatsAdded ?? 0) : 0;
  const embeddedCard = order?.provider === "stripe" && !hostedCard;
  // A USDT order is paid to its own address on this page: its panel asks mail (pay/usdt) by itself, and says when it does.
  const usdt = order?.provider === "usdt";
  const legacy = Boolean(order && isLegacy(order));
  const [usdtWatching, setUsdtWatching] = useState(false);
  const watching = pending && !legacy && (usdt ? usdtWatching : pollEnded !== pollRound);
  const status = order?.status;
  // The discount code of this order: mail's own fields once it publishes them, until then what the shop page remembered at
  // checkout, as text so the store's value is stable (src/storefront/lib/coupon.ts).
  const remembered = useSyncExternalStore(
    noSubscription,
    () => JSON.stringify(recallCoupon(orderId)),
    () => "null",
  );
  const couponUsed = order ? orderCoupon(order, JSON.parse(remembered) as ReturnType<typeof recallCoupon>) : null;
  const amount = (cents: number) => formatAmount(cents, order?.provider, order?.currency, lang);

  // Each round of looking starts when the order is first seen pending, again after a payment made on this page (pollRound),
  // and again, with a look at once, each time the buyer comes back to the tab, also when this round had already run out.
  const cardPolling = pending && !usdt && !legacy;
  useEffect(() => {
    if (!cardPolling) return;
    const restart = () => {
      const { dataUpdateCount, errorUpdateCount } = queryClient.getQueryState(orderKey) ?? {};
      pollStart.current = { at: Date.now(), reads: (dataUpdateCount ?? 0) + (errorUpdateCount ?? 0) };
      setPollEnded(-1);
    };
    restart();
    const ended = window.setInterval(() => {
      if (Date.now() - pollStart.current.at >= CARD_POLL_LIMIT_MS) setPollEnded(pollRound);
    }, CARD_POLL_MS);
    const unsubscribe = focusManager.subscribe((focused) => {
      if (!focused) return;
      restart();
      void queryClient.refetchQueries({ queryKey: orderKey, exact: true });
    });
    return () => {
      window.clearInterval(ended);
      unsubscribe();
    };
    // orderKey is rebuilt each render from orderId and lang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardPolling, pollRound, queryClient, orderId, lang]);

  // Confetti for a payment that was just made, once: not for opening an order that was paid some other day.
  useEffect(() => {
    if (!validId || !status) return;
    if (status === "pending") {
      awaited.current = true;
      markAwaiting(orderId);
      return;
    }
    if (status !== "paid") return;
    if (takeAwaiting(orderId)) awaited.current = true;
    if (!awaited.current) return;
    const controller = new AbortController();
    void celebrate(successMark.current, controller.signal);
    return () => controller.abort();
  }, [orderId, validId, status]);

  async function reconcile() {
    if (checkLock.current) return;
    checkLock.current = true;
    setChecking(true);
    setError("");
    setNotice("");
    try {
      await reconcileShopOrder(orderId, lang);
      // A look already on its way is cancelled, so the answer shown is the one read after the reconcile.
      const { data: next } = await orderQuery.refetch({ throwOnError: true });
      if (next?.order.status !== "paid") setNotice(t.checked);
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }, { notFound: t.notFound }));
    } finally {
      setChecking(false);
      checkLock.current = false;
    }
  }

  /**
   * pay/usdt says the order is paid: read it again, and the code appears (and is celebrated) as for any other way of paying.
   * The USDT panel stops polling once paid and the page's own polling is off for USDT orders, so a read that fails (or that
   * a replica answers with the order still pending) is tried again a few times before the error is shown.
   */
  async function refreshOrder() {
    try {
      await queryClient.fetchQuery({
        queryKey: orderKey,
        queryFn: async ({ signal }) => {
          const next = await getShopOrder(orderId, signal, lang);
          if (next.order.status !== "paid") throw new OrderStillPending(next);
          return next;
        },
        retry: USDT_PAID_READS - 1,
        retryDelay: USDT_PAID_READ_MS,
      });
    } catch (cause) {
      // Still pending after every read: show what mail last said, as before the payment; any other failure is shown.
      if (cause instanceof OrderStillPending) queryClient.setQueryData(orderKey, cause.order);
      else setError(describeShopError(cause, lang, { t, intl }, { notFound: t.notFound }));
    }
  }

  // Keep the label, title and description together: adding seats and renewing share a public order kind.
  function orderHeading() {
    if (!validId || loadError) return { label: t.orderLabel, title: t.lookupTitle, description: t.lookupDescription };
    if (!order) return { label: t.orderLabel, title: t.orderTitle, description: null };
    if (seatsAdded)
      return {
        label: t.seatOrderLabel,
        title: paid ? t.seatOrderPaid : t.seatOrderConfirm,
        description: t.seatOrderDescription,
      };
    if (order.trialUpgrade)
      return {
        label: t.trial.upgradeOrder,
        title: paid ? t.trial.upgradePaid : t.trial.upgradeConfirm,
        description: paid ? t.trial.upgradePaidDescription : t.trial.upgradeCheck,
      };
    if (order.trial) return { label: t.orderLabel, title: t.trial.title, description: t.trial.expiry };
    if (renewal)
      return {
        label: t.renewalLabel,
        title: paid ? t.renewalPaidTitle : t.renewalOrderTitle,
        description: paid ? t.renewalPaidDescription : t.renewalOrderDescription,
      };
    if (paid) return { label: t.orderLabel, title: t.paidTitle, description: t.paidDescription };
    return {
      label: t.orderLabel,
      title: t.orderTitle,
      description:
        order.provider === "stripe"
          ? hostedCard
            ? t.orderDescriptionStripeHosted
            : t.orderDescriptionStripe
          : usdt
            ? t.orderDescriptionUsdt
            : t.orderDescriptionLegacy,
    };
  }

  const heading = orderHeading();
  const date = (value: string) => formatDateTime(value);

  return (
    <div className={shopOrderPageClass}>
      <ShopTextLink href={`/${LANG_PATHS[lang]}shop/`}>← {t.backToShop}</ShopTextLink>
      <ShopSession
        lang={lang}
        onSignedOut={() => {
          // This order may only be visible to the account: re-read it after logging out. Reading a paid order again is
          // not a new payment: it is not celebrated a second time.
          awaited.current = false;
          setError("");
          void queryClient.resetQueries({ queryKey: orderKey, exact: true });
        }}
      />
      <ShopHero
        mark={
          paid && (
            <div ref={successMark} className="w-fit">
              <ShopSuccessMark />
            </div>
          )
        }
        eyebrow={heading.label}
        title={heading.title}
      >
        {heading.description}
      </ShopHero>
      {!validId ? (
        <ShopPanel>
          <h2 className={shopHeadingClass}>{t.search}</h2>
          <p className={shopTextClass}>{t.searchHint}</p>
          {paymentError && <ShopAlert>{t.paymentError}</ShopAlert>}
          {orderId && <ShopAlert>{t.invalidId}</ShopAlert>}
          <form method="get" action={withBase(`${LANG_PATHS[lang]}shop/orders/`)} className="mt-6 grid gap-3">
            <Label className="block text-sm/body font-normal" htmlFor="shop-order-id">
              {t.orderId}
            </Label>
            <Input
              className={cn(shopInputClass, "hover:border-[color-mix(in_oklab,var(--input),var(--text)_15%)]")}
              id="shop-order-id"
              name="id"
              required
              pattern="[a-z0-9]{15}"
              maxLength={15}
              autoComplete="off"
              defaultValue={orderId}
            />
            <ShopButton type="submit">{t.searchButton}</ShopButton>
          </form>
        </ShopPanel>
      ) : loadError ? (
        <EmptyState className={shopEmptyStateClass}>
          <EmptyStateDescription className={shopEmptyTextClass} role="alert">
            {loadError}
          </EmptyStateDescription>
          <EmptyStateActions className="mt-4.5">
            {missing ? (
              <>
                <ShopButton render={<Link href={`/${LANG_PATHS[lang]}shop/account/`} />}>
                  {t.notFoundSignIn}
                  <span aria-hidden="true">→</span>
                </ShopButton>
                <ShopButton
                  variant="outline"
                  render={
                    <a
                      href={`mailto:${supportEmail}?subject=${encodeURIComponent(intl("notFoundSubject", { id: orderId }))}`}
                    />
                  }
                >
                  {t.notFoundSupport}
                </ShopButton>
              </>
            ) : (
              <ShopButton variant="outline" onClick={() => void orderQuery.refetch()}>
                {t.retry}
              </ShopButton>
            )}
          </EmptyStateActions>
        </EmptyState>
      ) : !result ? (
        // The shape of the order to come: the plan and its price, then the payment panel.
        <div role="status" aria-busy="true">
          <span className="sr-only">{t.loading}</span>
          <ShopPanel>
            <div className={shopHeadingRowClass}>
              <Skeleton className="h-6 w-2/5" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="mt-7.5 h-11 w-1/3" />
            <Skeleton className="mt-7.5 h-4 w-4/5" />
            <Skeleton className="mt-2 h-4 w-3/5" />
            <Skeleton className="mt-8 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-full" />
          </ShopPanel>
          <ShopPanel>
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="mt-4 h-4 w-4/5" />
            <Skeleton className="mt-6 h-10 w-40" />
          </ShopPanel>
        </div>
      ) : order ? (
        <div className={shopArriveClass}>
          {!order.trial && (
            <ShopProgress
              label={t.progressLabel}
              doneLabel={t.stepDone}
              steps={orderSteps(order).map((step) => ({ ...step, title: t.progress[step.key] }))}
            />
          )}
          {!paid && paymentError && (
            <ShopAlert>
              {t.paymentError}
              {/* Older backends publish seat additions as renewals without the count. */}
              {renewal && order.seatsAdded !== 0 && (
                <>
                  {" "}
                  {t.seatsOrderHint}{" "}
                  <Link className="underline underline-offset-4" href={`/${LANG_PATHS[lang]}shop/account/`}>
                    {t.accountNav}
                  </Link>
                </>
              )}
            </ShopAlert>
          )}
          <ShopPanel>
            <div className={shopHeadingRowClass}>
              <h2 className={shopHeadingClass}>{planName(order.productName)}</h2>
              {/* Not StatusLabel: this badge draws its own indicator, a tick that pops or a beating dot. */}
              <Badge className={cn(shopChipClass, paid && "text-success")}>
                {/* A paid order ticks; one that is being watched for its payment shows a beating dot. */}
                {paid ? (
                  <CheckIcon className="size-3 animate-pop" strokeWidth={3} aria-hidden="true" />
                ) : (
                  watching && (
                    <span className="relative grid size-1.5 place-items-center" aria-hidden="true">
                      <span className="absolute size-full animate-ping rounded-full bg-current opacity-60" />
                      <span className="size-full rounded-full bg-current" />
                    </span>
                  )
                )}
                {order.trial ? t.trial.title : paid ? t.paid : t.pending}
              </Badge>
            </div>
            {order.trial ? (
              <p className={shopTextClass}>{t.trial.title}</p>
            ) : order.provider === "stripe" ? (
              // Without the currency the amount cannot be read: show none rather than a guessed one.
              order.currency && (
                <PricingPrice
                  className={cn("mt-6.5", couponUsed ? "mb-0" : "mb-6.5")}
                  price={formatMoney(order.priceCents, order.currency, lang)}
                />
              )
            ) : order.provider === "usdt" ? (
              // Hundredths of a USDT, written with two decimals and the token's name (USDT is not an ISO 4217 currency).
              <PricingPrice
                className={cn("mt-6.5", couponUsed ? "mb-0" : "mb-6.5")}
                price={formatLegacyAmount(order.priceCents)}
                period="USDT"
              />
            ) : (
              // A legacy order: the amount as it was paid, in a unit the shop no longer names.
              <PricingPrice
                className={cn("mt-6.5", couponUsed ? "mb-0" : "mb-6.5")}
                price={formatLegacyAmount(order.priceCents)}
                period={t.legacyPayment}
              />
            )}
            {couponUsed && (order.provider !== "stripe" || order.currency) && (
              // What the code took off, and the price before it: without this an order with a code looks like a plain
              // lower price (mail publishes such an order's original price as the price paid).
              <p className="mt-3 mb-6.5 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-label/body text-muted-foreground">
                <Badge variant="brand" className="h-auto border-0 py-0.75 text-label/body font-medium">
                  {intl("orderCoupon", {
                    code: couponUsed.code,
                    codeForm: couponUsed.code ? "withCode" : "withoutCode",
                  })}
                </Badge>
                <span className="text-foreground">−{amount(couponUsed.discountCents)}</span>
                <span>
                  <span className="sr-only">{t.orderCouponBase} </span>
                  <s>{amount(couponUsed.baseCents)}</s>
                </span>
                {Boolean(order.periodDays) && <span className="basis-full">{t.couponFirstPeriod}</span>}
              </p>
            )}
            {seatsAdded ? null : renewal ? (
              <p className={shopTextClass}>
                {order.trialUpgrade
                  ? intl("trial.paidPeriods", {
                      count: order.periods ?? 1,
                      totalDays: (order.periods ?? 1) * (order.periodDays ?? 0),
                    })
                  : intl("renewalPeriods", {
                      periods: order.periods ?? 1,
                      totalDays: (order.periods ?? 1) * (order.periodDays ?? 0),
                    })}
              </p>
            ) : (
              <ShopDetails
                item={order}
                lang={lang}
                stripeCurrency={order.provider === "stripe" ? (order.currency ?? "") : undefined}
                usdt={order.provider === "usdt"}
              />
            )}
            <ShopMeta>
              {seatsAdded > 0 && (
                <ShopMetaRow label={t.seatOrderCount}>{intl("quantity", { n: seatsAdded })}</ShopMetaRow>
              )}
              {order.trialUpgrade && (
                <ShopMetaRow label={t.trial.seats}>{intl("quantity", { n: order.mailboxCount })}</ShopMetaRow>
              )}
              <ShopMetaRow label={t.orderId}>
                <ShopOrderCode>{order.id}</ShopOrderCode>
              </ShopMetaRow>
              <ShopMetaRow label={t.createdAt}>{date(order.created)}</ShopMetaRow>
              {order.paidAt && <ShopMetaRow label={t.paidAt}>{date(order.paidAt)}</ShopMetaRow>}
            </ShopMeta>
          </ShopPanel>
          {paid && renewal ? null : paid ? (
            // Keyed apart from the payment panel it replaces, so it arrives rather than changing in place.
            <ShopPanel key="code" className={shopArriveClass}>
              <h2 className={shopHeadingClass}>{t.codeTitle}</h2>
              {result.code ? (
                <>
                  <code className="mt-6 block animate-flash rounded-mark border border-dashed border-border bg-muted px-4.5 py-6.5 text-center font-mono text-[clamp(16px,3vw,24px)] tracking-caps wrap-anywhere select-all">
                    {result.code}
                  </code>
                  {result.codeStatus && result.codeStatus in t.statuses && (
                    <p className={shopTextClass}>
                      {t.codeStatus}: {t.statuses[result.codeStatus]}
                    </p>
                  )}
                  <p className={shopTextClass}>{t.expiryNote}</p>
                  {result.codeStatus === "available" && <p className={shopTextClass}>{t.setUpInAccountNote}</p>}
                  <ShopActions>
                    <CopyButton
                      variant="outline"
                      size="lg"
                      className="h-auto min-h-10 gap-3 py-2 whitespace-normal"
                      text={result.code}
                      label={t.copy}
                      copiedLabel={t.copied}
                      failedLabel={t.copyFailed}
                    >
                      {t.copy}
                    </CopyButton>
                    {result.codeStatus === "available" && (
                      <>
                        <ShopButton render={<Link href={`/${LANG_PATHS[lang]}shop/account/`} />}>
                          {t.setUpInAccount}
                          <span aria-hidden="true">→</span>
                        </ShopButton>
                        <ShopButton variant="outline" render={<Link href={storePath(lang)} />}>
                          {t.redeem}
                          <span aria-hidden="true">→</span>
                        </ShopButton>
                      </>
                    )}
                  </ShopActions>
                </>
              ) : order.trial ? (
                <>
                  <p className={shopTextClass}>{t.trial.claimed}</p>
                  <ShopButton render={<Link href={`/${LANG_PATHS[lang]}shop/account/`} />}>
                    {t.setUpInAccount}
                  </ShopButton>
                </>
              ) : (
                <p className={shopTextClass} role="alert">
                  {t.codeMissing}
                </p>
              )}
            </ShopPanel>
          ) : legacy ? (
            <ShopPanel key="legacy">
              <p className={shopTextClass}>{t.legacyOrderNote}</p>
              <ShopActions>
                <ShopButton render={<Link href={`/${LANG_PATHS[lang]}shop/`} />}>
                  {t.backToShop}
                  <span aria-hidden="true">→</span>
                </ShopButton>
              </ShopActions>
            </ShopPanel>
          ) : usdt ? (
            <ShopPanel key="usdt">
              <h2 className={shopHeadingClass}>{t.usdtTitle}</h2>
              <p className={shopTextClass}>{t.usdtNote}</p>
              <ShopUsdtCheckout
                orderId={order.id}
                lang={lang}
                chain={result?.usdtChain}
                onPaid={refreshOrder}
                onWatching={setUsdtWatching}
              />
              <ShopActions>
                <ShopButton variant="outline" type="button" loading={checking} onClick={() => void reconcile()}>
                  {checking ? t.refreshing : t.refresh}
                </ShopButton>
              </ShopActions>
              {error && <ShopAlert className={shopArriveClass}>{error}</ShopAlert>}
              <p className={shopTextClass} role="status">
                {notice}
              </p>
            </ShopPanel>
          ) : embeddedCard ? (
            <ShopPanel key="card">
              <h2 className={shopHeadingClass}>{t.cardTitle}</h2>
              <p className={shopTextClass}>{t.cardNote}</p>
              <ShopStripeCheckout
                orderId={order.id}
                lang={lang}
                onPaid={async () => {
                  setPollRound((value) => value + 1);
                  await reconcile();
                }}
                onHosted={() => setHostedCard(true)}
              />
              <ShopActions>
                <ShopButton variant="outline" type="button" loading={checking} onClick={() => void reconcile()}>
                  {checking ? t.refreshing : t.refresh}
                </ShopButton>
              </ShopActions>
              {error && <ShopAlert className={shopArriveClass}>{error}</ShopAlert>}
              {watching && !checking && !notice && (
                <p className={cn(shopTextClass, "flex items-center gap-2")}>
                  <Spinner className="size-3" />
                  {t.watching}
                </p>
              )}
              <p className={shopTextClass} role="status">
                {notice}
              </p>
            </ShopPanel>
          ) : (
            <ShopPanel key="pay">
              <h2 className={shopHeadingClass}>{t.payStripe}</h2>
              <p className={shopTextClass}>{order.trialUpgrade ? t.trial.paymentNote : t.stripePaymentNote}</p>
              <ShopActions>
                <form method="post" action={`${shopApiRoot}/pay`}>
                  <input type="hidden" name="orderId" value={order.id} />
                  {/* Page language: mail uses it to send payment, cancellation and failure back to the order page in this language, and the Worker uses it when turning a failure into a redirect. */}
                  <input type="hidden" name="lang" value={lang} />
                  <ShopButton type="submit" disabled={checking}>
                    {t.payStripe}
                    <span aria-hidden="true">↗</span>
                  </ShopButton>
                </form>
                <ShopButton variant="outline" type="button" loading={checking} onClick={() => void reconcile()}>
                  {checking ? t.refreshing : t.refresh}
                </ShopButton>
              </ShopActions>
              {error && <ShopAlert className={shopArriveClass}>{error}</ShopAlert>}
              {watching && !checking && !notice && (
                <p className={cn(shopTextClass, "flex items-center gap-2")}>
                  <Spinner className="size-3" />
                  {t.watching}
                </p>
              )}
              <p className={shopTextClass} role="status">
                {notice}
              </p>
            </ShopPanel>
          )}
          {paid && result.subscription && (
            <ShopPanel className={shopArriveClass}>
              <h2 className={shopHeadingClass}>{t.subscriptionTitle}</h2>
              <ShopMeta>
                <ShopMetaRow label={t.subscriptionEnds}>{date(result.subscription.currentPeriodEnd)}</ShopMetaRow>
                <ShopMetaRow label={t.subscriptionState}>
                  {t.subscriptionStates[result.subscription.state]}
                  {result.subscription.provider === "stripe" &&
                    ` · ${result.subscription.autoRenew ? t.autoRenewOn : t.autoRenewOff}`}
                </ShopMetaRow>
              </ShopMeta>
              {result.subscription.provider === "stripe" ? (
                <>
                  <p className={shopTextClass}>
                    {result.subscription.autoRenew ? t.autoRenewNote : t.autoRenewOffNote}
                  </p>
                  <ShopActions>
                    <ShopButton variant="outline" render={<Link href={`/${LANG_PATHS[lang]}shop/account/`} />}>
                      {t.manageInAccount}
                      <span aria-hidden="true">→</span>
                    </ShopButton>
                  </ShopActions>
                </>
              ) : result.subscription.renewToken ? (
                <>
                  <p className={shopTextClass}>{t.renewNote}</p>
                  <ShopActions>
                    <ShopButton
                      variant="outline"
                      render={
                        <Link
                          href={`/${LANG_PATHS[lang]}shop/renew/?t=${encodeURIComponent(result.subscription.renewToken)}`}
                        />
                      }
                    >
                      {t.renewLink}
                      <span aria-hidden="true">→</span>
                    </ShopButton>
                  </ShopActions>
                </>
              ) : null}
            </ShopPanel>
          )}
        </div>
      ) : null}
      <p className={shopNoteClass}>{t.browserNote}</p>
    </div>
  );
}
