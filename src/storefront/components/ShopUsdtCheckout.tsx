"use client";

/**
 * A USDT order paid on the order page itself: mail's pay/usdt gives the address that belongs to this order alone, on the chain the
 * buyer chose (TRON, BNB Smart Chain, Ethereum or Solana), and the order total. Each poll updates the transfers we deduct
 * from that total before showing the remaining balance. Before
 * the order has an address, a shop that offers more than one chain lets the buyer choose first (the catalog's
 * `payment.usdt.chains`): the address is for that chain alone, and the choice is the order's for good. This component shows both with copy buttons and a QR
 * code of the address (wallets scan an address; amounts in payment URIs are not the same across wallets), warns about the network,
 * and asks pay/usdt again every POLL_MS while the tab is visible (and at once when the buyer comes back to it), for up to
 * POLL_LIMIT_MS; then, after one last look made while the tab is visible, it stops and offers "Check again".
 * When mail answers `paid` it tells the parent, which reads the order again and shows the code as for any other way of paying.
 * Nothing here holds a key or signs anything: the buyer pays from their own wallet.
 */
import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { CopyButton } from "~/components/ui/copy-button";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "~/components/ui/description-list";
import { Skeleton } from "~/components/ui/skeleton";
import { QrCode } from "~/components/ui/qr-code";
import { Spinner } from "~/components/ui/spinner";
import type { Lang } from "~/storefront/i18n";
import {
  ShopApiError,
  startUsdtPayment,
  usdtDecimal,
  usdtUnits,
  type UsdtChain,
  type UsdtChainOption,
  type UsdtPaymentStart,
} from "~/storefront/lib/shop";
import { shopCatalogQuery } from "~/storefront/lib/catalog-query";
import { catalogSettles } from "~/storefront/lib/order-query";
import { describeShopError } from "~/storefront/lib/shop-error";
import { useShopCopy } from "./copy/hooks";
import { ShopActions, ShopAlert, ShopButton, ShopTestnetBadge, shopArriveClass, shopTextClass } from "./ShopParts";

/** How often pay/usdt is asked while the page is visible: mail expects about this and throttles its own look at the chain. */
export const USDT_POLL_MS = 5_000;
/**
 * How long the page keeps asking by itself before it stops and offers "Check again". Time in a hidden tab counts too; when it
 * runs out there, the page asks once more when the buyer comes back and stops after that answer.
 */
export const USDT_POLL_LIMIT_MS = 2 * 60 * 60 * 1000;

type Open = Extract<UsdtPaymentStart, { status: "open" }>;

/** The chains' names, for an answer whose chain the catalog did not list (an address handed out before it stopped). */
const CHAIN_NAMES: Record<UsdtChain, string> = {
  tron: "TRON",
  bsc: "BNB Smart Chain",
  ethereum: "Ethereum",
  solana: "Solana",
};

/**
 * Which chain pay/usdt is asked for: `ready` once known (the order's own, the only one offered, or the one the buyer chose;
 * `chain` undefined lets mail pick its first); until then `options` are the chains to choose from, empty while the catalog
 * is being read.
 */
type Choice = { ready: true; chain?: UsdtChain } | { ready: false; options: UsdtChainOption[] };

type Phase =
  /** Asking mail for the address the first time. */
  | "loading"
  /** The address and amount are shown; waiting for the transfer. */
  | "open"
  /** mail says paid: the parent is reading the order again. */
  | "paid"
  /** mail answered that this order cannot be paid with USDT here (not offered, switched off, gone stale) or could not be reached. */
  | "unavailable";

export function ShopUsdtCheckout({
  orderId,
  lang,
  chain,
  onPaid,
  onWatching,
}: {
  orderId: string;
  lang: Lang;
  /**
   * The chain the order already has its address on (the order's `usdtChain`); null when it has none yet, so the buyer may
   * choose; undefined on a mail that offers TRON only.
   */
  chain?: UsdtChain | null;
  /** mail answered `paid`: read the order again (the code appears as for any other way of paying). */
  onPaid: () => void | Promise<void>;
  /** Whether the page is asking mail by itself right now: the order's status badge beats while it is. */
  onWatching?: (watching: boolean) => void;
}) {
  // The page language's copy from its provider: the bundle carries one language (copy/hooks.ts).
  const { t, intl } = useShopCopy();
  const [phase, setPhase] = useState<Phase>("loading");
  const [payment, setPayment] = useState<Open | null>(null);
  const [error, setError] = useState("");
  // Each press of "Check again" starts a new round of polling, with a new two-hour allowance.
  const [round, setRound] = useState(0);
  // The round that ran out of time without a payment (or stopped on an answer that asking again will not change).
  const [stopped, setStopped] = useState(-1);
  const chooseId = useId();
  // The chain the buyer picked from the catalog's, when the order had none yet.
  const [picked, setPicked] = useState<UsdtChain | null>(null);
  // No address yet: the chains to choose from. With one (or a catalog that cannot be read) there is nothing to choose:
  // mail gives the address on its first chain.
  // Read once: the address is asked for as soon as the choice is settled, so a later read must not reopen it.
  const catalog = useQuery({
    ...shopCatalogQuery(lang),
    enabled: chain === null && picked === null,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const options = catalog.data?.payment.usdt?.chains ?? [];
  const choice: Choice =
    chain !== null
      ? { ready: true, ...(chain ? { chain } : {}) }
      : picked
        ? { ready: true, chain: picked }
        : options.length > 1
          ? { ready: false, options }
          : catalogSettles(catalog)
            ? { ready: true, chain: options[0]?.chain }
            : catalog.isError
              ? { ready: true }
              : { ready: false, options: [] };
  const callbacks = useRef({ onPaid, onWatching });
  useEffect(() => {
    callbacks.current = { onPaid, onWatching };
  });
  const polling = choice.ready && phase !== "paid" && stopped !== round;
  useEffect(() => {
    callbacks.current.onWatching?.(polling);
  }, [polling]);
  useEffect(() => () => callbacks.current.onWatching?.(false), []);

  const chosen = choice.ready ? choice.chain : undefined;

  useEffect(() => {
    if (!choice.ready) return;
    const controller = new AbortController();
    const started = Date.now();
    let timer = 0;
    // Whether the address has been shown in this round: a passing failure after that leaves it on screen and asks again.
    let shown = false;
    // A request is on its way: coming back to the tab meanwhile does not send a second one.
    let busy = false;
    // Paid or stopped: nothing more is asked in this round, whatever the tab does.
    let done = false;
    // When mail may be asked again: the buyer coming back to the tab sooner waits for the timer (mail's 429 asks for a pause).
    let notBefore = 0;

    const stop = () => {
      done = true;
      if (!controller.signal.aborted) setStopped(round);
    };

    async function check() {
      if (controller.signal.aborted || done || busy) return;
      window.clearTimeout(timer);
      const visible = document.visibilityState === "visible";
      // The time is up, but the stop comes after one more look at the chain, made while the buyer is here to see it: a
      // withdrawal from an exchange can take hours, and a buyer coming back to the tab after it should see it counted.
      const last = Date.now() - started >= USDT_POLL_LIMIT_MS;
      let wait = USDT_POLL_MS;
      // A hidden tab asks nothing; it picks up again when the buyer comes back (the wallet is often in another tab or on the phone).
      if (visible) {
        busy = true;
        try {
          const answer = await startUsdtPayment(orderId, lang, controller.signal, chosen);
          if (controller.signal.aborted) return;
          if (answer.status === "paid") {
            done = true;
            setPhase("paid");
            setError("");
            await callbacks.current.onPaid();
            return;
          }
          shown = true;
          setPayment(answer);
          setPhase("open");
          setError("");
        } catch (cause) {
          if (controller.signal.aborted) return;
          if (cause instanceof ShopApiError && cause.status === 429) {
            // A final 429 has no scheduled retry. Leave loading even if this round never got a payment.
            if (last && !shown) {
              setPhase("unavailable");
              setError(describeShopError(cause, lang, { t, intl }));
            }
            wait = Math.max(USDT_POLL_MS, (cause.retryAfter ?? 0) * 1000);
          } else if (
            cause instanceof ShopApiError &&
            (cause.status === 404 || cause.status === 409 || (cause.status === 503 && cause.answered && !shown))
          ) {
            // Not a USDT order of this buyer, USDT switched off or not configured, a backend without USDT, or an order that
            // can no longer be paid: asking again by itself changes nothing. "Check again" asks once more. An address shown
            // before is taken away unless mail is only out of reach (503): nothing should be sent to an order that cannot be paid.
            if (cause.status !== 503) setPayment(null);
            setPhase("unavailable");
            setError(
              cause.status === 404 && !cause.message.trim()
                ? t.usdtUnavailable
                : describeShopError(cause, lang, { t, intl }),
            );
            return stop();
          } else if (!shown) {
            // Nothing to show yet and the request failed (offline, an outage, an answer that does not parse).
            setPhase("unavailable");
            setError(
              cause instanceof ShopApiError && cause.message.trim()
                ? describeShopError(cause, lang, { t, intl })
                : t.usdtUnavailable,
            );
          }
          // Once the address is on screen a passing failure (a request that timed out among them) is not worth an alert:
          // the next round asks again.
        } finally {
          busy = false;
        }
        notBefore = Date.now() + wait;
        if (last) return stop();
      }
      timer = window.setTimeout(() => void check(), wait);
    }

    // The buyer is back (often from their wallet or an exchange): ask at once rather than at the next tick.
    function resume() {
      if (document.visibilityState === "visible" && Date.now() >= notBefore) void check();
    }

    void check();
    document.addEventListener("visibilitychange", resume);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [orderId, lang, round, t, intl, choice.ready, chosen]);

  function checkAgain() {
    setError("");
    // A transfer that was still confirming at the last check may have disappeared.
    setPayment(null);
    setPhase("loading");
    setRound((value) => value + 1);
  }

  if (!choice.ready && choice.options.length > 1) {
    return (
      <div className="mt-6">
        <h3 className="text-sm/body font-medium" id={`${chooseId}-title`}>
          {t.usdtChoose}
        </h3>
        <p className={shopTextClass}>{t.usdtChooseHint}</p>
        {/* Registry Buttons, not a toggle-group or radio-group: each one is an action that settles the order's chain for good,
            there is no selected state to hold. The group names them by the heading above. */}
        <div role="group" aria-labelledby={`${chooseId}-title`}>
          <ShopActions>
            {choice.options.map((option) => (
              <ShopButton key={option.chain} variant="outline" type="button" onClick={() => setPicked(option.chain)}>
                {intl("usdtChainOption", { name: option.name, standard: option.standard })}
              </ShopButton>
            ))}
          </ShopActions>
        </div>
        {choice.options.some((option) => option.chain === "ethereum") && (
          <p className={`${shopTextClass} text-muted-foreground`}>{t.usdtEthereumFees}</p>
        )}
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="mt-6" role="status" aria-busy="true">
        <span className="sr-only">{t.usdtLoading}</span>
        <div className="flex flex-wrap gap-6">
          <Skeleton className="size-44" />
          <div className="min-w-55 flex-1">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-2 h-8 w-1/2" />
            <Skeleton className="mt-6 h-4 w-1/3" />
            <Skeleton className="mt-2 h-6 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (phase === "paid") {
    return (
      <p className="flex items-center gap-2 text-success" role="status">
        <CheckIcon className="size-4 animate-pop" aria-hidden="true" />
        {t.usdtPaid}
      </p>
    );
  }

  if (!payment) {
    return (
      <>
        <ShopAlert className={shopArriveClass}>{error || t.usdtUnavailable}</ShopAlert>
        <ShopActions>
          <ShopButton variant="outline" type="button" onClick={checkAgain}>
            {t.usdtCheckAgain}
          </ShopButton>
        </ShopActions>
      </>
    );
  }

  const amount = usdtUnits(payment.amount) ?? 0;
  const received = usdtUnits(payment.received) ?? 0;
  const confirming = usdtUnits(payment.confirming) ?? 0;
  const chainName = CHAIN_NAMES[payment.chain];
  // What is on its way counts too: an amount still confirming is never asked for a second time.
  const counted = received + confirming;
  const balance = Math.max(0, amount - counted);
  const remaining = usdtDecimal(balance);
  const partial = counted > 0 && balance > 0;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="h-auto w-auto py-0.75 text-label/body">
          {intl("usdtNetwork", { name: chainName, standard: payment.standard })}
        </Badge>
        {payment.network === "nile" && <ShopTestnetBadge>{t.usdtTestnet}</ShopTestnetBadge>}
      </div>
      {polling && balance > 0 && (
        <>
          <div className="mt-5 flex flex-wrap items-start gap-x-7 gap-y-5">
            <figure className="shrink-0">
              <QrCode
                value={payment.address}
                label={intl("usdtQr", { address: payment.address })}
                className="size-44"
              />
              <figcaption className="mt-2 max-w-44 text-label/[1.6] text-muted-foreground">{t.usdtQrHint}</figcaption>
            </figure>
            <DescriptionList variant="stacked" className="min-w-0 flex-1 basis-65 gap-y-5">
              <CopyRow
                key={remaining}
                label={t.usdtAmount}
                copyLabel={t.usdtCopyAmount}
                copiedLabel={t.usdtAmountCopied}
                failedLabel={t.usdtCopyFailed}
                value={remaining}
              >
                <span className="text-3xl leading-[1.2] font-medium tracking-heading tabular-nums">{remaining}</span>{" "}
                <span className="text-label/body text-muted-foreground">USDT</span>
              </CopyRow>
              <CopyRow
                label={t.usdtAddress}
                copyLabel={t.usdtCopyAddress}
                copiedLabel={t.usdtAddressCopied}
                failedLabel={t.usdtCopyFailed}
                value={payment.address}
              >
                <code className="font-mono text-sm/[1.6] break-all select-all">{payment.address}</code>
              </CopyRow>
            </DescriptionList>
          </div>
          <Alert role="note" className="my-5 px-4.5">
            <TriangleAlertIcon />
            <AlertDescription className="text-sm/[1.7] text-foreground">
              {intl("usdtWarning", { amount: `${remaining} USDT`, network: `${chainName} (${payment.standard})` })}
            </AlertDescription>
          </Alert>
        </>
      )}
      <div className="text-sm/[1.7]" role="status" aria-label={t.usdtStatus}>
        {polling && balance === 0 && <p className="mt-5 font-medium">{t.usdtCovered}</p>}
        {polling && partial && (
          <p className="font-medium">
            {intl("usdtPartial", {
              received: usdtDecimal(counted),
              amount: payment.amount,
              remaining,
            })}
          </p>
        )}
        {!polling ? (
          <p className="text-muted-foreground">{t.usdtStopped}</p>
        ) : confirming > 0 ? (
          <p className="flex items-center gap-2">
            <Spinner className="size-3" />
            {t.usdtConfirming}
          </p>
        ) : (
          counted === 0 && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Spinner className="size-3" />
              {t.usdtWaiting}
            </p>
          )
        )}
      </div>
      {error && <ShopAlert className={shopArriveClass}>{error}</ShopAlert>}
      {!polling && (
        <ShopActions>
          <ShopButton variant="outline" type="button" onClick={checkAgain}>
            {t.usdtCheckAgain}
          </ShopButton>
        </ShopActions>
      )}
    </div>
  );
}

/** One fact to copy: its label, the value, and a button that copies it and shows how that went. */
function CopyRow({
  label,
  copyLabel,
  copiedLabel,
  failedLabel,
  value,
  children,
}: {
  label: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
  value: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <DescriptionItem>
      <DescriptionTerm className="text-label/body" id={id}>
        {label}
      </DescriptionTerm>
      <DescriptionDetails className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="min-w-0">{children}</span>
        <CopyButton
          variant="outline"
          size="sm"
          className="h-auto min-h-9 gap-3 py-2 whitespace-normal"
          text={value}
          label={copyLabel}
          copiedLabel={copiedLabel}
          failedLabel={failedLabel}
          aria-describedby={id}
        >
          {copyLabel}
        </CopyButton>
      </DescriptionDetails>
    </DescriptionItem>
  );
}
