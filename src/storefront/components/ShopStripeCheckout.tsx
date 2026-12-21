"use client";

/**
 * A card order paid on the order page itself: mail's pay/stripe hands out the Checkout Session's client secret (ui_mode elements)
 * and the publishable key, and this component embeds Stripe Elements with Stripe.js (an email field when the order has no contact
 * email, then the payment method field); the "Pay" button calls confirm. The card number only passes through Stripe's iframe, never
 * this site. A card confirmed in place tells the parent to reconcile the order; a payment method that authenticates on a bank or
 * wallet page is sent back to the order page by Stripe (the return_url mail set), where polling goes on as usual.
 * Without a publishable key in the backend, with a backend or Worker too old, or when Stripe.js cannot load, the "Pay with Stripe"
 * form (rendered by the parent) takes over.
 */
import type { Appearance, StripeCheckoutLoadActionsSuccess, StripeCheckoutElementsSdk } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "~/storefront/i18n";
import { startStripePayment } from "~/storefront/lib/shop";
import { describeShopError } from "~/storefront/lib/shop-error";
import { useShopCopy } from "./copy/hooks";
import { cn } from "~/lib/utils";
import { ShopActions, ShopAlert, ShopButton, shopArriveClass, shopTextClass } from "./ShopParts";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import { usePageTheme } from "~/components/use-page-theme";

/**
 * The Elements appearance follows the site theme: the colors are read from the theme's custom properties on <html> when the
 * form mounts and again when the theme changes, so the iframe matches the page without a copy of the palette here. ink
 * primary, paper or charcoal background, the control corner radius. The font is the system stack: Inter is self-hosted
 * through next/font and the iframe cannot load it. Stripe takes literal values, not var(), hence the lookup.
 */
function appearanceFor(dark: boolean): Appearance {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(`--${name}`).trim();
  return {
    theme: dark ? "night" : "stripe",
    variables: {
      colorPrimary: token("brand"),
      colorBackground: token("bg"),
      colorText: token("text"),
      colorTextSecondary: token("text-secondary"),
      colorTextPlaceholder: token("focus"),
      colorDanger: token("destructive"),
      colorSuccess: token("success"),
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
      // text-md and radius-control: the theme emits only the variables a page uses, so these two are written out.
      fontSizeBase: "15px",
      borderRadius: "6px",
      focusBoxShadow: `0 0 0 1px ${token("focus")}`,
    },
    rules: {
      ".Input": { borderColor: token("input"), boxShadow: "none" },
      ".Input:focus": { borderColor: token("focus") },
      ".Tab, .Block": { borderColor: token("border"), boxShadow: "none" },
    },
  };
}

type Phase =
  /** Asking mail for the session, loading Stripe.js, mounting the form. */
  | "loading"
  /** The form is usable, waiting for the buyer to fill in the card. */
  | "ready"
  /** confirm is in progress. */
  | "paying"
  /** Confirmed in place; the parent is reconciling the order. */
  | "paid"
  /** The buyer already paid and the bank debit is on its way: nothing to pay. */
  | "processing"
  /** The form cannot load: the parent may use the hosted page instead. */
  | "unavailable";

export function ShopStripeCheckout({
  orderId,
  lang,
  onPaid,
  onHosted,
}: {
  orderId: string;
  lang: Lang;
  /** The card was confirmed in place: reconcile the order (the code comes from the webhook or the active check). */
  onPaid: () => void | Promise<void>;
  /** This order goes to Stripe's hosted page (no publishable key, or an endpoint too old): the parent renders the "Pay" form instead. */
  onHosted: () => void;
}) {
  const { t, intl } = useShopCopy();
  const resolvedTheme = usePageTheme() ?? "light";
  const [phase, setPhase] = useState<Phase>("loading");
  const [error, setError] = useState("");
  const [total, setTotal] = useState("");
  const [canConfirm, setCanConfirm] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const checkoutRef = useRef<StripeCheckoutElementsSdk | null>(null);
  const actionsRef = useRef<StripeCheckoutLoadActionsSuccess | null>(null);
  // Callbacks and theme live in refs: the effect that mounts Stripe reruns only with the order and the language (the parent keys
  // by order id, so in practice once on mount), never rebuilding the form because the parent rerendered or the theme changed.
  const callbacks = useRef({ onPaid, onHosted });
  useEffect(() => {
    callbacks.current = { onPaid, onHosted };
  });
  const dark = useRef(false);
  useEffect(() => {
    dark.current = resolvedTheme === "dark";
    checkoutRef.current?.changeAppearance(appearanceFor(dark.current));
  }, [resolvedTheme]);

  useEffect(() => {
    let cancelled = false;
    const destroy: (() => void)[] = [];
    (async () => {
      const start = await startStripePayment(orderId, lang);
      if (cancelled) return;
      if (start.status !== "open") {
        if (start.status === "hosted") callbacks.current.onHosted();
        else if (start.status === "paid") await callbacks.current.onPaid();
        else setPhase("processing");
        return;
      }
      // The page language sets the language of Stripe's form; locale zh gives Simplified Chinese.
      const stripe = await loadStripe(start.publishableKey, { locale: lang === "zh" ? "zh" : "en" });
      if (cancelled) return;
      if (!stripe) throw new Error("Stripe.js did not load");
      const checkout = stripe.initCheckoutElementsSdk({
        clientSecret: start.clientSecret,
        elementsOptions: { appearance: appearanceFor(dark.current) },
      });
      checkoutRef.current = checkout;
      checkout.on("change", (session) => {
        if (cancelled) return;
        setCanConfirm(session.canConfirm);
        setTotal(session.total.total.amount);
      });
      const loaded = await checkout.loadActions();
      if (cancelled) return;
      if (loaded.type === "error") throw new Error(loaded.error.message);
      actionsRef.current = loaded.actions;
      const session = loaded.actions.getSession();
      setTotal(session.total.total.amount);
      setCanConfirm(session.canConfirm);
      if (!contactRef.current || !paymentRef.current) throw new Error("The payment form has no place to mount");
      // An order placed with a contact email has it on the session already (not editable); otherwise it is collected here, and Stripe recognizes Link accounts along the way.
      if (!session.email) {
        const contact = checkout.createContactDetailsElement();
        destroy.push(() => contact.destroy());
        contact.mount(contactRef.current);
      }
      const payment = checkout.createPaymentElement({ layout: "tabs" });
      destroy.push(() => payment.destroy());
      payment.on("ready", () => {
        if (!cancelled) setPhase("ready");
      });
      payment.on("loaderror", () => {
        if (!cancelled) setPhase("unavailable");
      });
      payment.mount(paymentRef.current);
    })().catch((cause: unknown) => {
      if (cancelled) return;
      // Backend answers such as "order not found" or a rate limit are shown as they are; when Stripe.js cannot load, only that the form cannot open.
      setError(
        cause instanceof Error && cause.name === "ShopApiError" ? describeShopError(cause, lang, { t, intl }) : "",
      );
      setPhase("unavailable");
    });
    return () => {
      cancelled = true;
      for (const dispose of destroy) dispose();
      checkoutRef.current = null;
      actionsRef.current = null;
    };
  }, [orderId, lang, t, intl]);

  async function pay() {
    const actions = actionsRef.current;
    if (!actions || phase !== "ready") return;
    setPhase("paying");
    setError("");
    try {
      // Payment methods with an immediate result (cards) do not redirect; those that authenticate on a bank or wallet page are sent back to the order page by Stripe.
      const result = await actions.confirm({ redirect: "if_required" });
      if (result.type === "error") {
        setError(result.error.message || t.cardFailed);
        setPhase("ready");
        return;
      }
      setPhase("paid");
      await callbacks.current.onPaid();
    } catch {
      setError(t.cardFailed);
      setPhase("ready");
    }
  }

  if (phase === "processing") {
    return (
      <p className={shopTextClass} role="status">
        {t.cardProcessing}
      </p>
    );
  }
  if (phase === "unavailable") {
    return (
      <>
        <ShopAlert>{error || t.cardUnavailable}</ShopAlert>
        <ShopActions>
          <ShopButton variant="outline" type="button" onClick={() => callbacks.current.onHosted()}>
            {t.payStripe}
            <span aria-hidden="true">↗</span>
          </ShopButton>
        </ShopActions>
      </>
    );
  }
  return (
    <div className="mt-6">
      {phase === "loading" && (
        // The outline of the card form while Stripe loads; the form itself mounts below, unseen until it is ready.
        <div role="status" aria-busy="true">
          <span className="sr-only">{t.cardLoading}</span>
          <Skeleton className="h-11 w-full" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Skeleton className="h-11" />
            <Skeleton className="h-11" />
          </div>
          <Skeleton className="mt-6 h-10 w-36" />
        </div>
      )}
      {/* Hidden by visibility, not display: Stripe measures the place it mounts in, and it must have its width. */}
      <div className={cn(phase === "loading" ? "invisible h-0 overflow-hidden" : "animate-fade-in")}>
        <div ref={contactRef} className="mb-4 empty:mb-0" />
        <div ref={paymentRef} className="min-h-10" />
      </div>
      {error && <ShopAlert className={shopArriveClass}>{error}</ShopAlert>}
      {phase !== "loading" && (
        <ShopActions>
          <ShopButton type="button" onClick={() => void pay()} disabled={phase !== "ready" || !canConfirm}>
            {(phase === "paying" || phase === "paid") && <Spinner />}
            {phase === "paying" ? t.cardPaying : phase === "paid" ? t.cardPaid : intl("cardPay", { amount: total })}
          </ShopButton>
        </ShopActions>
      )}
    </div>
  );
}
