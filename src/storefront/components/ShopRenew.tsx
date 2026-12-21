"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EmptyState, EmptyStateDescription } from "~/components/ui/empty-state";
import { Input } from "~/components/ui/input";
import { NativeSelect } from "~/components/ui/native-select";
import { localePath } from "~/i18n/paths";
import type { Lang } from "~/storefront/i18n";
import {
  createRenewalOrder,
  formatMoney,
  formatUsdt,
  type ShopPaymentProvider,
  formatDateTime,
  getRenewal,
  type RenewalSummary,
} from "~/storefront/lib/shop";
import { QuoteBoard, upgradeCardCents, viewOf } from "~/storefront/lib/quote";
import { describeShopError } from "~/storefront/lib/shop-error";
import type { ShopText } from "~/storefront/lib/shop-copy.types";
import { useShopCopy } from "./copy/hooks";
import { cn } from "~/lib/utils";
import {
  ShopActions,
  ShopAlert,
  ShopButton,
  ShopField,
  ShopHero,
  ShopMailboxes,
  ShopMeta,
  ShopMetaRow,
  ShopPanel,
  ShopStatus,
  ShopTextLink,
  shopEmptyStateClass,
  shopEmptyTextClass,
  shopHeadingClass,
  shopHeadingRowClass,
  shopInputClass,
  shopNoteClass,
  shopFillClass,
  shopOrderPageClass,
  shopPriceAmountClass,
  shopPriceLineClass,
  shopPriceUnitClass,
  shopTextClass,
} from "./ShopParts";
import { COUPON_MAX_LENGTH, normalizeCoupon } from "~/storefront/lib/coupon";
import { paidPeriodLimit } from "~/storefront/lib/trial";
import { ShopSeatStepper } from "./ShopSeatStepper";
import { ShopSession } from "./ShopSession";
import { planName, sizeLabel } from "~/storefront/lib/plan-text";
import { LoadingState } from "~/components/ui/spinner";

export function ShopRenew({ lang }: { lang: Lang }) {
  const token = useSearchParams().get("t") ?? "";
  return <ShopRenewContent key={token} lang={lang} token={token} />;
}

/** When the renewal link cannot be opened (404) and the backend gives no explanation, say the link is no longer valid. */
function renewalError(error: unknown, lang: Lang, text: ShopText): string {
  return describeShopError(error, lang, text, { notFound: text.t.renewInvalid });
}

function ShopRenewContent({ lang, token }: { lang: Lang; token: string }) {
  const { t, intl } = useShopCopy();
  const router = useRouter();
  const [summary, setSummary] = useState<RenewalSummary | null>(null);
  const [loadError, setLoadError] = useState(token ? "" : t.renewInvalid);
  const [error, setError] = useState("");
  const [periods, setPeriods] = useState(1);
  const [email, setEmail] = useState("");
  const [coupon, setCoupon] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(2);
  const trial = t.trial;
  const selected = summary?.trial ? summary.upgradePlans?.find((plan) => plan.id === productId) : undefined;
  const periodDays = selected?.periodDays ?? summary?.periodDays ?? 30;
  // A subscription bought with USDT renews with USDT only: its renewal price is in hundredths of a USDT, and its `currency`
  // ("usdt") is no card currency. Every other one this page renews (a manual one, a trial and its upgrade) is paid by card:
  // the renewal price is then in the smallest unit of `currency`, and 0 while it cannot be renewed online.
  const usdtRenewal = summary?.provider === "usdt" && !summary.trial;
  const currency =
    (selected ? summary?.upgradePayment?.stripe?.currency : usdtRenewal ? undefined : summary?.currency) || undefined;
  // An upgrade to a seat plan is priced by mail for the seats chosen (POST /api/shop/quote; src/storefront/lib/quote.ts).
  // The board asks again when the plan or the seats change, after a pause and cancelling what was asked before; without a
  // quote (a mail before the endpoint, one on its way, the rate limit, a refusal) the page works the figure out itself, as
  // it did before. No discount code goes with the quote: `renew` applies it.
  const [board] = useState(() => new QuoteBoard({ lang }));
  const quotes = useSyncExternalStore(board.subscribe, board.snapshot, board.snapshot);
  useEffect(() => () => board.clear(), [board]);
  const upgradeId = selected?.id ?? "";
  const quoteCard = Boolean(selected && currency && selected.fiatPriceMinor > 0);
  useEffect(() => {
    if (quoteCard) board.want("upgrade", { productId: upgradeId, providers: ["stripe"], quantity });
    else board.drop("upgrade");
  }, [board, upgradeId, quantity, quoteCard]);
  const cardPeriod = selected
    ? upgradeCardCents(
        selected,
        quantity,
        quoteCard ? viewOf(quotes, "upgrade", selected.id, quantity, "stripe") : undefined,
      )
    : usdtRenewal
      ? 0
      : (summary?.renewPriceCents ?? 0);
  const usdtPeriod = usdtRenewal ? summary.renewPriceCents : 0;
  const cardTotal = cardPeriod * periods;
  const cardMaxPeriods = currency && cardPeriod > 0 ? paidPeriodLimit(cardPeriod, cardPeriod) : 0;
  const maxPeriods = usdtRenewal ? summary.maxPeriods : cardMaxPeriods;
  // Nothing to pay with: a manual subscription while the shop takes no cards (or, on a mail before contract version 4,
  // one first paid with LDC that has no card price yet).
  const renewable = usdtRenewal ? usdtPeriod > 0 && maxPeriods > 0 : cardMaxPeriods > 0;
  const expired = Boolean(summary?.trial && summary.state === "expired");
  const [creating, setCreating] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    getRenewal(token, controller.signal, lang)
      .then(setSummary)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setLoadError(renewalError(cause, lang, { t, intl }));
      });
    return () => controller.abort();
  }, [token, lang, t, intl]);

  async function submit(provider: ShopPaymentProvider) {
    if (lock.current) return;
    lock.current = true;
    setCreating(true);
    setError("");
    try {
      const id = await createRenewalOrder(
        token,
        periods,
        lang,
        email.trim(),
        provider,
        summary?.trial ? normalizeCoupon(coupon) : "",
        selected ? { productId: selected.id, quantity } : undefined,
      );
      router.push(localePath(lang, `/shop/orders/?id=${encodeURIComponent(id)}`));
    } catch (cause) {
      setError(renewalError(cause, lang, { t, intl }));
      setCreating(false);
      lock.current = false;
    }
  }

  const date = (value: string) => formatDateTime(value);

  return (
    <div className={cn(shopOrderPageClass, !loadError && !summary && shopFillClass)}>
      <ShopTextLink href={localePath(lang, "/shop/")}>← {t.backToShop}</ShopTextLink>
      <ShopSession lang={lang} />
      <ShopHero
        eyebrow={summary?.trial ? trial.upgradeOrder : t.renewEyebrow}
        title={summary?.trial ? trial.upgradeTitle : t.renewTitle}
      >
        {summary?.trial ? trial.expiry : t.renewDescription}
      </ShopHero>
      {loadError ? (
        <EmptyState className={shopEmptyStateClass}>
          <EmptyStateDescription className={shopEmptyTextClass} role="alert">
            {loadError}
          </EmptyStateDescription>
        </EmptyState>
      ) : !summary ? (
        <LoadingState>{t.loading}</LoadingState>
      ) : (
        <>
          <ShopPanel>
            <div className={shopHeadingRowClass}>
              <h2 className={shopHeadingClass}>{planName(summary.productName)}</h2>
              <ShopStatus active={summary.state === "active"}>{t.subscriptionStates[summary.state]}</ShopStatus>
            </div>
            {summary.trial && <p className={shopTextClass}>{trial.manual}</p>}
            <ShopMeta>
              <ShopMetaRow label={t.subscriptionEnds}>{date(summary.currentPeriodEnd)}</ShopMetaRow>
              <ShopMetaRow label={summary.trial ? trial.paidPeriod : t.period}>
                {intl("periodValue", { days: summary.periodDays })}
                <br />
                {usdtRenewal
                  ? intl("usdtRenewAt", { price: formatUsdt(summary.renewPriceCents) })
                  : !summary.trial && summary.renewPriceCents > 0 && currency
                    ? intl("renewAt", { price: formatMoney(summary.renewPriceCents, currency, lang) })
                    : null}
              </ShopMetaRow>
              <ShopMetaRow label={t.renewMailboxes}>
                {summary.mailboxes.length > 0 ? <ShopMailboxes mailboxes={summary.mailboxes} /> : t.noMailboxes}
              </ShopMetaRow>
            </ShopMeta>
          </ShopPanel>
          {expired ? (
            <ShopAlert>{trial.unavailable}</ShopAlert>
          ) : summary.provider === "stripe" ? (
            <ShopPanel>
              <p className={shopTextClass}>{t.renewalStripeNote}</p>
              <ShopActions>
                <ShopButton render={<Link href={localePath(lang, "/shop/account/")} />}>
                  {t.manageInAccount}
                  <span aria-hidden="true">→</span>
                </ShopButton>
              </ShopActions>
            </ShopPanel>
          ) : !renewable && !(summary.trial && (summary.upgradePlans?.length ?? 0) > 0) ? (
            <ShopAlert>{t.renewUnavailable}</ShopAlert>
          ) : (
            <ShopPanel>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void submit(usdtRenewal ? "usdt" : "stripe");
                }}
              >
                {summary.trial && (summary.upgradePlans?.length ?? 0) > 0 && (
                  <>
                    <ShopField
                      htmlFor="shop-upgrade-plan"
                      label={trial.choosePlan}
                      hint={trial.chooseTeam}
                      hintId="shop-upgrade-plan-hint"
                    >
                      <NativeSelect
                        id="shop-upgrade-plan"
                        className={cn(shopInputClass, "max-w-160")}
                        value={productId}
                        disabled={creating}
                        onChange={(event) => {
                          const id = event.target.value;
                          setProductId(id);
                          setQuantity(summary.upgradePlans?.find((plan) => plan.id === id)?.seatMin ?? 2);
                          setPeriods(1);
                        }}
                      >
                        <option value="">
                          {trial.keepPlan} · {summary.productName}
                        </option>
                        {summary.upgradePlans?.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name}
                          </option>
                        ))}
                      </NativeSelect>
                    </ShopField>
                    {selected && (
                      <>
                        <p className={shopTextClass}>
                          {intl("trial.planSummary", {
                            size: selected.quotaMb ? sizeLabel(selected.quotaMb) : t.unlimitedQuota,
                            domains: selected.customDomains,
                          })}
                        </p>
                        <ShopField htmlFor="shop-upgrade-seats" label={trial.seats}>
                          {/* The stepper keeps what is typed until the field loses focus: bringing each keystroke into the range turned
                              "15" into "25" when the plan starts at two mailboxes. A change of plan starts the field again. */}
                          <ShopSeatStepper
                            key={selected.id}
                            id="shop-upgrade-seats"
                            value={quantity}
                            min={selected.seatMin}
                            max={selected.seatMax}
                            disabled={creating}
                            fewerLabel={t.seatFewer}
                            moreLabel={t.seatMore}
                            onChange={setQuantity}
                          />
                        </ShopField>
                      </>
                    )}
                  </>
                )}
                <ShopField htmlFor="shop-renew-periods" label={summary.trial ? trial.paidPeriod : t.periodsLabel}>
                  <NativeSelect
                    className={cn(
                      shopInputClass,
                      "max-w-105 text-base/[normal] hover:border-input disabled:opacity-70 [&_option]:bg-transparent",
                    )}
                    id="shop-renew-periods"
                    value={periods}
                    onChange={(event) => setPeriods(Number(event.target.value))}
                    disabled={creating}
                  >
                    {Array.from({ length: Math.max(1, maxPeriods) }, (_, index) => index + 1).map((count) => (
                      <option key={count} value={count}>
                        {intl("periodsOption", { periods: count, totalDays: count * periodDays })}
                      </option>
                    ))}
                  </NativeSelect>
                </ShopField>
                <ShopField
                  htmlFor="shop-renew-email"
                  label={t.emailLabel}
                  hint={summary.hasContactEmail ? t.renewContactSaved : t.emailHint}
                  hintId="shop-renew-email-hint"
                >
                  <Input
                    className={cn(shopInputClass, "max-w-105")}
                    id="shop-renew-email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={creating}
                    aria-describedby="shop-renew-email-hint"
                  />
                </ShopField>
                {summary.trial && (
                  <ShopField
                    htmlFor="shop-upgrade-coupon"
                    label={trial.couponLabel}
                    hint={trial.couponHint}
                    hintId="shop-upgrade-coupon-hint"
                  >
                    <Input
                      id="shop-upgrade-coupon"
                      className={cn(shopInputClass, "max-w-105")}
                      value={coupon}
                      onChange={(event) => setCoupon(event.target.value)}
                      maxLength={COUPON_MAX_LENGTH}
                      disabled={creating}
                      placeholder={trial.couponPlaceholder}
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-describedby="shop-upgrade-coupon-hint"
                    />
                  </ShopField>
                )}
                {usdtRenewal && <p className={shopTextClass}>{t.renewalUsdtNote}</p>}
                {(usdtRenewal ? usdtPeriod > 0 : Boolean(cardPeriod && currency)) && (
                  <p className={shopPriceLineClass}>
                    <span className={shopPriceUnitClass}>{summary.trial ? trial.estimate : t.total}</span>
                    <strong className={shopPriceAmountClass}>
                      {usdtRenewal ? formatUsdt(usdtPeriod * periods) : formatMoney(cardTotal, currency!, lang)}
                    </strong>
                  </p>
                )}
                {selected && currency && cardPeriod > 0 && (
                  <p className={shopTextClass}>
                    {trial.regularRenewal} {intl("renewAt", { price: formatMoney(cardPeriod, currency, lang) })}
                  </p>
                )}
                {error && <ShopAlert>{error}</ShopAlert>}
                <ShopActions>
                  <ShopButton type="submit" disabled={creating || !renewable || periods > maxPeriods}>
                    {creating ? t.renewing : usdtRenewal ? t.renewUsdtButton : trial.card}
                    <span aria-hidden="true">→</span>
                  </ShopButton>
                </ShopActions>
              </form>
            </ShopPanel>
          )}
        </>
      )}
      <p className={shopNoteClass}>{t.browserNote}</p>
    </div>
  );
}
