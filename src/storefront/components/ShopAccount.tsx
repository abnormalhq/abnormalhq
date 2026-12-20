"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";
import { CheckIcon } from "lucide-react";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { PasswordInput } from "~/components/ui/password-input";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { LANG_PATHS, type Lang } from "~/storefront/i18n";
import {
  ACCOUNT_PASSWORD_MAX,
  ACCOUNT_PASSWORD_MIN,
  formatAmount,
  formatDateTime,
  finishGoogleLogin,
  formatMoney,
  formatUsdt,
  getAccount,
  LOGIN_TURNSTILE_ACTION,
  logoutAccount,
  openBillingPortal,
  passwordLogin,
  peekLoginWithRetry,
  registerAccount,
  requestLogin,
  requestPasswordReset,
  resetPassword,
  setAccountPassword,
  ShopApiError,
  startGoogleLogin,
  unlinkGoogle,
  verifyLogin,
  type CustomerAccount,
} from "~/storefront/lib/shop";
import { shopCatalogQuery } from "~/storefront/lib/catalog-query";
import { describeShopError } from "~/storefront/lib/shop-error";
import type { ShopText } from "~/storefront/lib/shop-copy.types";
import { useShopCopy } from "./copy/hooks";
import { cn } from "~/lib/utils";
import { withBase } from "~/storefront/site";
import {
  ShopActions,
  ShopAlert,
  ShopButton,
  ShopField,
  ShopHero,
  ShopMailboxes,
  ShopMeta,
  ShopMetaRow,
  ShopOrderCode,
  ShopPanel,
  ShopStatus,
  ShopTextLink,
  shopAccountItemClass,
  shopEmptyClass,
  shopHeadingClass,
  shopHeadingRowClass,
  shopInputClass,
  shopFillClass,
  shopOrderPageClass,
  shopTextClass,
} from "./ShopParts";
import { ShopTrial } from "./ShopTrial";
import { ShopDomains } from "./ShopDomains";
import { ShopMailboxManager } from "./ShopMailboxManager";
import { useTurnstile } from "./Turnstile";
import { planName } from "~/storefront/lib/plan-text";
import { LoadingState } from "~/components/ui/spinner";

/** Reveal only the current field and keep its password manager and validation attributes. */
function AccountPasswordInput(props: Omit<ComponentProps<typeof PasswordInput>, "showLabel" | "hideLabel">) {
  const { t } = useShopCopy();
  return <PasswordInput {...props} size="lg" toggle="text" showLabel={t.mailboxShow} hideLabel={t.mailboxHide} />;
}

/** What stops a new password typed twice from being sent: its length (counted in characters), then the two entries differing; the empty string when nothing does. */
function newPasswordProblem(password: string, again: string, { t, intl }: ShopText): string {
  const length = [...password].length;
  if (length < ACCOUNT_PASSWORD_MIN || length > ACCOUNT_PASSWORD_MAX)
    return intl("passwordLength", { min: ACCOUNT_PASSWORD_MIN, max: ACCOUNT_PASSWORD_MAX });
  return password === again ? "" : t.passwordMismatch;
}

/** The login link has been used or declined: drop the token from the address bar so a reload does not ask again. */
function forgetLoginToken() {
  window.history.replaceState(null, "", window.location.pathname);
}

/**
 * Shop account page: when logged out it is the login / register form (email + password; a forgotten password sends a reset email, or use the login link in the email);
 * when a reset link (?reset=...) is opened it first says which account it is for, then lets the buyer set a new password; when logged in it is the "My mailboxes" manager (activate, reset password, suspend, delete),
 * the login password, and the subscriptions (expiry, status, mailbox, renewal entry) and orders (paid orders carry their redeem code).
 * Opening a login link (?login=...) does not log in directly: it first asks mail which mailbox the link belongs to, asks "Log in as ...?", and only swaps the session once the buyer confirms.
 * Otherwise someone could send their own login link and this browser would be logged into their account on open, so later orders, redeem codes and renewal links would all be theirs.
 * "Sign in with Google" first goes to Google, which then sends the browser back to this page (?code=...&state=..., or ?error=... on cancel): the page hands that to mail to finish logging in.
 * That answer is only valid in the browser that started the login (mail checks it against this browser's state cookie), so such a link sent by someone else logs into nothing.
 */
/** A text button inside a sentence ("Forgot your password?"): the registry's link Button, at the sentence's size, wrapping with it. */
const inlineLinkButtonClass = "h-auto p-0 text-[length:inherit] leading-[inherit] whitespace-normal";

export function ShopAccount({ lang }: { lang: Lang }) {
  const { t, intl } = useShopCopy();
  const params = useSearchParams();
  const loginToken = params.get("login") ?? "";
  const resetToken = params.get("reset") ?? "";
  // The answer Google sent back: only counts when it carries state together with either code or error.
  const googleState = params.get("state") ?? "";
  const googleCode = params.get("code") ?? "";
  const googleError = params.get("error") ?? "";
  const googleReturn = Boolean(googleState && (googleCode || googleError));
  // undefined: still loading; null: logged out.
  const [account, setAccount] = useState<CustomerAccount | null | undefined>(undefined);
  // Bumped when one of the buyer's own domains goes live: "My mailboxes" then reads its list again and offers the domain.
  const [mailboxRefresh, setMailboxRefresh] = useState(0);
  // Bumped when a mailbox is created, changed or deleted: the domain cards' address panels read their destinations again.
  const [addressRefresh, setAddressRefresh] = useState(0);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  // Form: log in with password (default), register, forgot password (sends a reset email), or send a login link.
  // "Create account" on the main site links to ?mode=register, which opens the register form directly.
  const [method, setMethod] = useState<"password" | "register" | "forgot" | "link">(() =>
    params.get("mode") === "register" ? "register" : "password",
  );
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [registeredTo, setRegisteredTo] = useState("");
  const [forgotTo, setForgotTo] = useState("");
  // Only the login form needs it: read the Turnstile site key from the catalog (null when verification is off).

  // The form appears only when logged out and not confirming a login link or resetting a password.
  const showsLoginForm = account === null && !loginToken && !resetToken && !googleReturn;
  // The widget lives as long as the form: hiding the form (after logging in) removes it, and showing it again (after logging out) renders a new one into the new container.
  // If the catalog cannot be read the Turnstile widget is not rendered; submit as usual and let the backend decide.
  const turnstileSiteKey =
    useQuery({ ...shopCatalogQuery(lang), enabled: showsLoginForm }).data?.turnstileSiteKey ?? null;
  const check = useTurnstile(showsLoginForm ? turnstileSiteKey : null, LOGIN_TURNSTILE_ACTION, lang);
  // A press while the human check still runs is kept and goes through once the check is done, rather than greying the
  // button out without saying why. The press itself is a ref, used up when it is replayed or when another form is
  // chosen; the state only says on the button that a press is waiting, and only while the check runs.
  const [queued, setQueued] = useState(false);
  const pendingPress = useRef(false);
  const loginForm = useRef<HTMLFormElement>(null);
  // When the check stops running the held press is used up (sent or dropped), so the button stops saying it waits; a
  // later check (an expired token) holds nothing until the buyer presses again.
  const [checkWasWaiting, setCheckWasWaiting] = useState(check.waiting);
  if (checkWasWaiting !== check.waiting) {
    setCheckWasWaiting(check.waiting);
    if (!check.waiting) setQueued(false);
  }
  const holding = queued && check.waiting;
  const checkToken = check.token;
  useEffect(() => {
    if (check.waiting || !pendingPress.current) return;
    // Used up before the replay: when the browser's own validation stops the submit (a field emptied meanwhile), the
    // next press is a new one.
    pendingPress.current = false;
    // Only a passed check sends the held press. When the check failed or its script did not load, the button still
    // works, but sending without a token is the buyer's own second press, not something the page does for them.
    if (checkToken()) loginForm.current?.requestSubmit();
  }, [check.waiting, checkToken]);

  useEffect(() => {
    const controller = new AbortController();
    getAccount(controller.signal, lang)
      .then((next) => {
        if (!controller.signal.aborted) setAccount(next);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(describeShopError(cause, lang, { t, intl }));
        setAccount(null);
      });
    return () => controller.abort();
  }, [lang, reload, t, intl]);

  /** Login confirmed: the token has been used, re-read the account. */
  const signedIn = useCallback(
    (claimed: number) => {
      setError("");
      setNotice(claimed > 0 ? intl("claimedNotice", { n: claimed }) : "");
      setAccount(undefined);
      setReload((value) => value + 1);
    },
    [intl],
  );

  async function sendLink() {
    if (sending) return;
    setSending(true);
    setError("");
    try {
      await requestLogin(email.trim(), lang, check.token());
      setSentTo(email.trim());
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      // The token can only be used once.
      check.reset();
      setSending(false);
    }
  }

  async function sendReset() {
    if (sending) return;
    setSending(true);
    setError("");
    try {
      await requestPasswordReset(email.trim(), lang, check.token());
      setForgotTo(email.trim());
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      check.reset();
      setSending(false);
    }
  }

  async function signInWithPassword() {
    if (sending) return;
    setSending(true);
    setError("");
    try {
      const result = await passwordLogin(email.trim(), password, lang, check.token());
      setPassword("");
      signedIn(result.claimed);
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      check.reset();
      setSending(false);
    }
  }

  async function register() {
    if (sending) return;
    const problem = newPasswordProblem(password, passwordAgain, { t, intl });
    if (problem) return setError(problem);
    setSending(true);
    setError("");
    try {
      await registerAccount(email.trim(), password, lang, check.token());
      setPassword("");
      setPasswordAgain("");
      setRegisteredTo(email.trim());
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      check.reset();
      setSending(false);
    }
  }

  // After a login link or registration email has been sent, that mode shows only "sent"; switching to another mode shows the form as usual.
  const sentMessage =
    method === "link" && sentTo
      ? intl("loginSent", { email: sentTo })
      : method === "register" && registeredTo
        ? intl("registerSent", { email: registeredTo })
        : method === "forgot" && forgotTo
          ? intl("forgotSent", { email: forgotTo })
          : "";

  const [googleStarting, setGoogleStarting] = useState(false);

  /** "Sign in with Google": mail sets the state cookie and returns Google's consent page; do a full-page jump there, coming back as ?code=...&state=.... */
  async function signInWithGoogle() {
    if (googleStarting || sending) return;
    // A password press still waiting on the human check is dropped: one sign-in at a time.
    dropPress();
    setGoogleStarting(true);
    setError("");
    try {
      window.location.assign(await startGoogleLogin(lang));
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
      setGoogleStarting(false);
    }
  }

  function chooseMethod(next: "password" | "register" | "forgot" | "link") {
    setMethod(next);
    setError("");
    dropPress();
  }

  // A press kept for the human check belongs to the form, and the email and password, it was made with: another form or
  // an edited field waits for a press of its own, so no email goes to an address the buyer did not send it to.
  function dropPress() {
    pendingPress.current = false;
    setQueued(false);
  }

  const [opening, setOpening] = useState<string | null>(null);

  /** "Manage auto-renewal": open a Stripe customer portal session and jump there; the buyer changes card, cancels or resumes there. */
  async function managePortal(subscriptionId: string) {
    if (opening) return;
    setOpening(subscriptionId);
    setError("");
    try {
      window.location.assign(await openBillingPortal(subscriptionId, lang));
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
      setOpening(null);
    }
  }

  async function signOut() {
    setError("");
    try {
      await logoutAccount(lang);
      setAccount(null);
      setNotice("");
    } catch (cause) {
      setError(describeShopError(cause, lang, { t, intl }));
    }
  }

  const date = (value: string) => formatDateTime(value);

  const waiting = !googleReturn && !resetToken && !loginToken && account === undefined;
  const showSignIn = !googleReturn && !resetToken && !loginToken && account === null;
  return (
    <div className={cn(shopOrderPageClass, waiting && shopFillClass, showSignIn && "store-signin max-w-250")}>
      <ShopTextLink href={`/${LANG_PATHS[lang]}shop/`}>← {t.backToShop}</ShopTextLink>
      <ShopHero eyebrow={t.accountEyebrow} title={t.accountTitle}>
        {t.accountDescription}
      </ShopHero>
      {error && <ShopAlert>{error}</ShopAlert>}
      {notice && (
        <Alert variant="success" className="my-5">
          <CheckIcon aria-hidden="true" />
          <AlertDescription className="text-foreground">{notice}</AlertDescription>
        </Alert>
      )}
      {googleReturn ? (
        <ShopGoogleFinish
          lang={lang}
          code={googleCode}
          state={googleState}
          error={googleError}
          onSignedIn={(claimed, created, linked) => {
            signedIn(claimed);
            if (created) setNotice(t.googleCreated);
            else if (linked) setNotice(t.googleLinkDone);
          }}
          onRejected={setError}
        />
      ) : resetToken ? (
        <ShopPasswordReset
          key={resetToken}
          lang={lang}
          token={resetToken}
          onReset={(claimed) => {
            signedIn(claimed);
            setNotice(t.resetDone);
          }}
          onRejected={setError}
        />
      ) : loginToken ? (
        <ShopLoginConfirm
          key={loginToken}
          lang={lang}
          token={loginToken}
          current={account?.email ?? null}
          onSignedIn={signedIn}
          onRejected={setError}
        />
      ) : account === undefined ? (
        <LoadingState>{t.loading}</LoadingState>
      ) : account === null ? (
        <ShopPanel className="min-[58rem]:col-start-2">
          <ToggleGroup
            variant="outline"
            size="lg"
            className="w-full rounded-control"
            aria-label={t.loginMethods}
            // Forgot password and the email link both belong to "log in".
            value={[method === "register" ? "register" : "password"]}
            // Pressing the chosen one again comes back as no value: "log in" then returns from the link or reset form to the
            // password form, as it always did, and "create an account" stays.
            onValueChange={([value]) =>
              chooseMethod(value === "register" || (!value && method === "register") ? "register" : "password")
            }
            disabled={sending}
          >
            {(["password", "register"] as const).map((option) => (
              <ToggleGroupItem key={option} value={option} className="rounded-control px-2 font-semibold">
                {option === "password" ? t.loginTab : t.registerTab}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <p className={shopTextClass}>
            {method === "link"
              ? t.loginHint
              : method === "register"
                ? t.registerHint
                : method === "forgot"
                  ? t.forgotHint
                  : t.passwordLoginHint}
          </p>
          {/* The form and the Turnstile widget stay mounted: switching modes or sending an email never re-renders the widget. */}
          <form
            ref={loginForm}
            onSubmit={(event) => {
              event.preventDefault();
              // Google sign-in is leaving the page: a password press now would race it.
              if (googleStarting) return;
              if (check.waiting) {
                pendingPress.current = true;
                return setQueued(true);
              }
              setQueued(false);
              void (method === "link"
                ? sendLink()
                : method === "register"
                  ? register()
                  : method === "forgot"
                    ? sendReset()
                    : signInWithPassword());
            }}
          >
            {sentMessage ? (
              <p className={shopTextClass} role="status">
                {sentMessage}
              </p>
            ) : (
              <>
                <ShopField htmlFor="shop-login-email" label={t.loginEmail}>
                  <Input
                    className={shopInputClass}
                    id="shop-login-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => {
                      dropPress();
                      setEmail(event.target.value);
                    }}
                    disabled={sending}
                  />
                </ShopField>
                {(method === "password" || method === "register") && (
                  <ShopField
                    htmlFor="shop-login-password"
                    label={t.loginPassword}
                    hint={
                      method === "register"
                        ? intl("passwordLength", { min: ACCOUNT_PASSWORD_MIN, max: ACCOUNT_PASSWORD_MAX })
                        : undefined
                    }
                  >
                    <AccountPasswordInput
                      key={method}
                      id="shop-login-password"
                      autoComplete={method === "register" ? "new-password" : "current-password"}
                      required
                      maxLength={ACCOUNT_PASSWORD_MAX * 2}
                      value={password}
                      onChange={(event) => {
                        dropPress();
                        setPassword(event.target.value);
                      }}
                      disabled={sending}
                    />
                  </ShopField>
                )}
                {method === "register" && (
                  <ShopField htmlFor="shop-login-password-again" label={t.registerPasswordAgain}>
                    <AccountPasswordInput
                      id="shop-login-password-again"
                      autoComplete="new-password"
                      required
                      maxLength={ACCOUNT_PASSWORD_MAX * 2}
                      value={passwordAgain}
                      onChange={(event) => {
                        dropPress();
                        setPasswordAgain(event.target.value);
                      }}
                      disabled={sending}
                    />
                  </ShopField>
                )}
              </>
            )}
            {check.widget}
            {!sentMessage && (
              <ShopActions>
                <ShopButton className="w-full" type="submit" disabled={sending} loading={holding}>
                  {holding
                    ? t.humanCheck
                    : method === "link"
                      ? sending
                        ? t.loginSending
                        : t.loginButton
                      : method === "forgot"
                        ? sending
                          ? t.forgotSending
                          : t.forgotButton
                        : method === "register"
                          ? sending
                            ? t.registering
                            : t.registerButton
                          : sending
                            ? t.verifying
                            : t.passwordLoginButton}
                </ShopButton>
              </ShopActions>
            )}
            {method === "password" && (
              <p className={shopTextClass}>
                {t.passwordForgot}{" "}
                <Button
                  type="button"
                  variant="link"
                  className={inlineLinkButtonClass}
                  onClick={() => chooseMethod("forgot")}
                >
                  {t.forgotLink}
                </Button>
                <span aria-hidden="true"> · </span>
                <Button
                  type="button"
                  variant="link"
                  className={inlineLinkButtonClass}
                  onClick={() => chooseMethod("link")}
                >
                  {t.passwordUseLink}
                </Button>
              </p>
            )}
            {(method === "link" || method === "forgot") && (
              <p className={shopTextClass}>
                <Button
                  type="button"
                  variant="link"
                  className={inlineLinkButtonClass}
                  onClick={() => chooseMethod("password")}
                >
                  ← {t.linkBack}
                </Button>
              </p>
            )}
          </form>
          {(method === "password" || method === "register") && !sentMessage && (
            <div className="mt-5">
              <p className="flex items-center gap-3 text-sm/body text-muted-foreground before:flex-1 before:border-t before:border-border after:flex-1 after:border-t after:border-border">
                {t.googleOr}
              </p>
              <ShopButton
                className="mt-5 w-full"
                variant="outline"
                type="button"
                disabled={googleStarting || sending}
                onClick={() => void signInWithGoogle()}
              >
                <GoogleMark />
                {googleStarting ? t.googleStarting : t.googleButton}
              </ShopButton>
            </div>
          )}
        </ShopPanel>
      ) : (
        <>
          <ShopPanel>
            <div className={shopHeadingRowClass}>
              <h2 className={shopHeadingClass}>{intl("signedInAs", { email: account.email })}</h2>
              <ShopButton variant="outline" type="button" onClick={() => void signOut()}>
                {t.logout}
              </ShopButton>
            </div>
          </ShopPanel>
          <ShopTrial
            key={account.email}
            lang={lang}
            onClaimed={() => {
              setMailboxRefresh((value) => value + 1);
              setReload((value) => value + 1);
            }}
          />
          <ShopMailboxManager
            lang={lang}
            refresh={mailboxRefresh}
            onChanged={() => setAddressRefresh((value) => value + 1)}
          />
          {/* "Use my own domain": hidden by itself while the backend or the account's plans do not offer it. */}
          <ShopDomains
            lang={lang}
            addressRefresh={addressRefresh}
            onLive={() => setMailboxRefresh((value) => value + 1)}
          />
          {/* Old backends without password login do not return hasPassword; this block is hidden then. */}
          {account.hasPassword !== undefined && (
            <ShopPasswordPanel
              lang={lang}
              hasPassword={account.hasPassword}
              onSaved={() => {
                setError("");
                setNotice(t.passwordSaved);
                // Read the latest account: if the user logged out while saving (account became null) the old account must not be written back.
                setAccount((current) => (current ? { ...current, hasPassword: true } : current));
              }}
            />
          )}
          {/* Old backends without Google login do not return google; this block is hidden then. */}
          {account.google !== undefined && (
            <ShopGooglePanel
              lang={lang}
              google={account.google}
              onUnlinked={() => {
                setError("");
                setNotice(t.googleUnlinked);
                setAccount((current) => (current ? { ...current, google: null } : current));
              }}
              onError={setError}
            />
          )}
          <ShopPanel>
            <h2 className={shopHeadingClass}>{t.subscriptionsTitle}</h2>
            {account.subscriptions.length === 0 ? (
              <p className={shopTextClass}>{t.noSubscriptions}</p>
            ) : (
              account.subscriptions.map((subscription) => (
                <div key={subscription.id} className={shopAccountItemClass}>
                  <div className={shopHeadingRowClass}>
                    <h3 className="text-md/[1.2]">{planName(subscription.productName)}</h3>
                    <ShopStatus active={subscription.state === "active"}>
                      {subscription.trial ? `${t.trial.title} · ` : ""}
                      {t.subscriptionStates[subscription.state]}
                      {subscription.provider === "stripe" &&
                        ` · ${subscription.autoRenew ? t.autoRenewOn : t.autoRenewOff}`}
                    </ShopStatus>
                  </div>
                  <ShopMeta>
                    <ShopMetaRow label={t.subscriptionEnds}>{date(subscription.currentPeriodEnd)}</ShopMetaRow>
                    <ShopMetaRow label={subscription.trial ? t.trial.paidPeriod : t.period}>
                      {intl("periodValue", { days: subscription.periodDays })}
                      {subscription.provider === "usdt" ? (
                        // Bought with USDT: renews with USDT, at a price in hundredths of a USDT, through the renewal link below.
                        <>
                          <br />
                          {intl("usdtRenewAt", { price: formatUsdt(subscription.renewPriceCents) })}
                        </>
                      ) : subscription.provider !== "stripe" ? (
                        // Renewed by hand with a card, at the price in `currency`; none while it cannot be renewed online.
                        subscription.renewPriceCents > 0 &&
                        subscription.currency && (
                          <>
                            <br />
                            {intl("renewAt", {
                              price: formatMoney(subscription.renewPriceCents, subscription.currency, lang),
                            })}
                          </>
                        )
                      ) : (
                        // Without the amount or its currency there is no price to show: none rather than a guessed one.
                        subscription.fiatRenewMinor !== undefined &&
                        subscription.currency && (
                          <>
                            <br />
                            {intl("cardPrice", {
                              price: formatMoney(subscription.fiatRenewMinor, subscription.currency, lang),
                              days: subscription.periodDays,
                            })}
                          </>
                        )
                      )}
                    </ShopMetaRow>
                    <ShopMetaRow label={t.renewMailboxes}>
                      {subscription.mailboxes.length > 0 ? (
                        <ShopMailboxes mailboxes={subscription.mailboxes} />
                      ) : (
                        t.noMailboxes
                      )}
                    </ShopMetaRow>
                  </ShopMeta>
                  {subscription.provider === "stripe" && (
                    <ShopActions>
                      <ShopButton
                        variant="outline"
                        type="button"
                        disabled={opening !== null}
                        onClick={() => void managePortal(subscription.id)}
                      >
                        {opening === subscription.id ? t.portalOpening : t.manageAutoRenew}
                        <span aria-hidden="true">↗</span>
                      </ShopButton>
                    </ShopActions>
                  )}
                  {subscription.renewToken && (
                    <ShopActions>
                      <ShopButton
                        variant="outline"
                        render={
                          <Link
                            href={`/${LANG_PATHS[lang]}shop/renew/?t=${encodeURIComponent(subscription.renewToken)}`}
                          />
                        }
                      >
                        {subscription.trial ? t.trial.teamUpgrade : t.renewLink}
                        <span aria-hidden="true">→</span>
                      </ShopButton>
                    </ShopActions>
                  )}
                </div>
              ))
            )}
          </ShopPanel>
          <ShopPanel>
            <h2 className={shopHeadingClass}>{t.ordersTitle}</h2>
            {account.orders.length === 0 ? (
              <p className={shopTextClass}>{t.noOrders}</p>
            ) : (
              account.orders.map((order) => (
                <div key={order.id} className={shopAccountItemClass}>
                  <div className={shopHeadingRowClass}>
                    <h3 className="text-md/[1.2]">
                      {order.productName}
                      {order.kind === "renewal" &&
                        ` · ${order.seatsAdded ? t.seatOrderLabel : order.trialUpgrade ? t.trial.upgradeOrder : t.renewalLabel}`}
                    </h3>
                    <ShopStatus active={order.status === "paid"}>
                      {order.trial ? t.trial.title : order.status === "paid" ? t.paid : t.pending}
                    </ShopStatus>
                  </div>
                  <ShopMeta>
                    <ShopMetaRow label={t.orderId}>
                      <ShopOrderCode>{order.id}</ShopOrderCode>
                    </ShopMetaRow>
                    <ShopMetaRow label={t.createdAt}>
                      {date(order.created)}
                      {/* A card amount without its currency cannot be read: none rather than a guessed one. */}
                      {(order.provider !== "stripe" || order.currency) &&
                        ` · ${formatAmount(order.priceCents, order.provider, order.currency, lang)}`}
                    </ShopMetaRow>
                    {order.seatsAdded ? (
                      <ShopMetaRow label={t.seatOrderCount}>{intl("quantity", { n: order.seatsAdded })}</ShopMetaRow>
                    ) : (
                      order.kind === "renewal" && (
                        <ShopMetaRow label={t.period}>
                          {order.trialUpgrade
                            ? intl("trial.paidPeriods", {
                                count: order.periods,
                                totalDays: order.periods * order.periodDays,
                              })
                            : intl("renewalPeriods", {
                                periods: order.periods,
                                totalDays: order.periods * order.periodDays,
                              })}
                        </ShopMetaRow>
                      )
                    )}
                    {/* The order's discount code and what it took off the price above, as mail publishes them with the list. */}
                    {Boolean(order.couponDiscountCents) && (order.provider !== "stripe" || order.currency) && (
                      <ShopMetaRow label={intl("orderCoupon", { code: "", codeForm: "withoutCode" })}>
                        {order.couponCode && (
                          <>
                            <ShopOrderCode>{order.couponCode}</ShopOrderCode>
                            {" · "}
                          </>
                        )}
                        −{formatAmount(order.couponDiscountCents ?? 0, order.provider, order.currency, lang)}
                      </ShopMetaRow>
                    )}
                    {order.code && (
                      <ShopMetaRow label={t.codeTitle}>
                        <ShopOrderCode>{order.code}</ShopOrderCode>
                        {order.codeStatus && ` · ${t.statuses[order.codeStatus]}`}
                      </ShopMetaRow>
                    )}
                  </ShopMeta>
                  <ShopActions>
                    {/* An order still awaiting payment is paid on its order page, so that is the button that stands out. */}
                    <ShopButton
                      variant={order.status === "pending" ? "default" : "outline"}
                      render={<Link href={`/${LANG_PATHS[lang]}shop/orders/?id=${encodeURIComponent(order.id)}`} />}
                    >
                      {order.status === "pending" ? t.payOrder : t.viewOrder}
                      <span aria-hidden="true">→</span>
                    </ShopButton>
                  </ShopActions>
                </div>
              ))
            )}
          </ShopPanel>
        </>
      )}
    </div>
  );
}

/**
 * Confirmation after opening a login link: says which mailbox the link is for, and the link is only spent for a session when the buyer clicks "Log in". If the question fails temporarily it is asked again after a moment;
 * if the mailbox still cannot be named (an old backend without peek, a persistent failure) confirming still works, only without showing the mailbox; an invalid or expired link goes straight back to the login form with the reason.
 */
function ShopLoginConfirm({
  lang,
  token,
  current,
  onSignedIn,
  onRejected,
}: {
  lang: Lang;
  token: string;
  /** The account currently logged in; null when logged out. */
  current: string | null;
  onSignedIn: (claimed: number) => void;
  onRejected: (message: string) => void;
}) {
  const { t, intl } = useShopCopy();
  // undefined: still asking; null: the backend cannot say which mailbox.
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  // Registration confirmation link: the copy says "complete registration" rather than "log in".
  const [registers, setRegisters] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    peekLoginWithRetry(token, controller.signal, lang)
      .then((next) => {
        if (controller.signal.aborted) return;
        setEmail(next.email);
        setRegisters(next.register);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        if (cause instanceof ShopApiError && cause.status === 400) {
          forgetLoginToken();
          onRejected(describeShopError(cause, lang, { t, intl }));
        } else {
          setEmail(null);
        }
      });
    return () => controller.abort();
  }, [token, lang, onRejected, t, intl]);

  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await verifyLogin(token, lang);
      forgetLoginToken();
      onSignedIn(result.claimed);
    } catch (cause) {
      setBusy(false);
      if (cause instanceof ShopApiError && cause.status === 400) {
        forgetLoginToken();
        onRejected(describeShopError(cause, lang, { t, intl }));
      } else {
        // Temporary failure: the link has not been spent, keep it and try again.
        setError(describeShopError(cause, lang, { t, intl }));
      }
    }
  }

  return (
    <ShopPanel>
      <h2 className={shopHeadingClass}>{registers ? t.confirmRegisterTitle : t.confirmLoginTitle}</h2>
      {email === undefined ? (
        <p className={shopTextClass} role="status">
          {t.checkingLink}
        </p>
      ) : (
        <>
          <p className="mt-2.5 text-md/[1.6] wrap-anywhere">
            {email
              ? registers
                ? intl("confirmRegisterAs", { email })
                : intl("confirmLoginAs", { email })
              : t.confirmLoginUnknown}
          </p>
          <p className={shopTextClass}>{registers ? t.confirmRegisterHint : t.confirmLoginHint}</p>
          {current && current !== email && (
            <p className={shopTextClass}>{intl("confirmLoginSwitch", { email: current })}</p>
          )}
          {error && <ShopAlert>{error}</ShopAlert>}
          <ShopActions>
            <ShopButton type="button" disabled={busy} onClick={() => void confirm()}>
              {busy ? t.verifying : registers ? t.confirmRegisterButton : t.confirmLoginButton}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy} onClick={forgetLoginToken}>
              {t.confirmLoginCancel}
            </ShopButton>
          </ShopActions>
        </>
      )}
    </ShopPanel>
  );
}

/**
 * Login password: set or change. Within 10 minutes of logging in through a login link the current password can be left out (first-time setup and resets after a forgotten password rely on this);
 * otherwise mail requires the current password and answers 403 with what to do when it is wrong. After saving, mail logs this account out in every other browser.
 */
function ShopPasswordPanel({ lang, hasPassword, onSaved }: { lang: Lang; hasPassword: boolean; onSaved: () => void }) {
  const { t, intl } = useShopCopy();
  const [editing, setEditing] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // If the user logs out before the save returns, this block unmounts: the late result is not reported (no "saved", no account change).
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function close() {
    setEditing(false);
    setCurrent("");
    setNext("");
    setAgain("");
    setError("");
  }

  async function save() {
    if (busy) return;
    const problem = newPasswordProblem(next, again, { t, intl });
    if (problem) return setError(problem);
    setBusy(true);
    setError("");
    try {
      await setAccountPassword(next, current, lang);
      if (!mounted.current) return;
      close();
      onSaved();
    } catch (cause) {
      if (mounted.current) setError(describeShopError(cause, lang, { t, intl }));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  return (
    <ShopPanel>
      <div className={shopHeadingRowClass}>
        <h2 className={shopHeadingClass}>{t.passwordTitle}</h2>
        {!editing && (
          <ShopButton variant="outline" type="button" onClick={() => setEditing(true)}>
            {hasPassword ? t.passwordChangeButton : t.passwordSetButton}
          </ShopButton>
        )}
      </div>
      <p className={shopTextClass}>{hasPassword ? t.passwordSet : t.passwordNone}</p>
      {editing && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          {hasPassword && (
            <ShopField
              htmlFor="shop-password-current"
              label={t.passwordCurrent}
              hint={t.passwordCurrentHint}
              hintId="shop-password-current-hint"
            >
              <AccountPasswordInput
                className="max-w-105"
                id="shop-password-current"
                autoComplete="current-password"
                aria-describedby="shop-password-current-hint"
                maxLength={ACCOUNT_PASSWORD_MAX * 2}
                value={current}
                onChange={(event) => setCurrent(event.target.value)}
                disabled={busy}
              />
            </ShopField>
          )}
          <ShopField
            htmlFor="shop-password-new"
            label={t.passwordNew}
            hint={intl("passwordRule", { min: ACCOUNT_PASSWORD_MIN, max: ACCOUNT_PASSWORD_MAX })}
            hintId="shop-password-new-hint"
          >
            <AccountPasswordInput
              className="max-w-105"
              id="shop-password-new"
              autoComplete="new-password"
              aria-describedby="shop-password-new-hint"
              required
              maxLength={ACCOUNT_PASSWORD_MAX * 2}
              value={next}
              onChange={(event) => setNext(event.target.value)}
              disabled={busy}
            />
          </ShopField>
          <ShopField htmlFor="shop-password-again" label={t.passwordConfirm}>
            <AccountPasswordInput
              className="max-w-105"
              id="shop-password-again"
              autoComplete="new-password"
              required
              maxLength={ACCOUNT_PASSWORD_MAX * 2}
              value={again}
              onChange={(event) => setAgain(event.target.value)}
              disabled={busy}
            />
          </ShopField>
          {error && <ShopAlert>{error}</ShopAlert>}
          <ShopActions>
            <ShopButton type="submit" disabled={busy}>
              {busy ? t.passwordSaving : t.passwordSave}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy} onClick={close}>
              {t.passwordCancel}
            </ShopButton>
          </ShopActions>
        </form>
      )}
    </ShopPanel>
  );
}

/**
 * After opening a password reset link: first ask mail which account the link is for (read-only), say "set a new password for ...", and only spend the link once the buyer has typed the new password twice.
 * On success mail logs this account out in every browser and logs the current browser in; an invalid, expired or non-reset link goes back to the login form with the reason.
 */
function ShopPasswordReset({
  lang,
  token,
  onReset,
  onRejected,
}: {
  lang: Lang;
  token: string;
  onReset: (claimed: number) => void;
  onRejected: (message: string) => void;
}) {
  const { t, intl } = useShopCopy();
  // undefined: still asking; null: could not ask (temporary failure), submitting still works.
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    peekLoginWithRetry(token, controller.signal, lang)
      .then((next) => {
        if (controller.signal.aborted) return;
        if (!next.reset) {
          forgetLoginToken();
          onRejected(t.resetNotReset);
          return;
        }
        setEmail(next.email);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        if (cause instanceof ShopApiError && cause.status === 400) {
          forgetLoginToken();
          onRejected(describeShopError(cause, lang, { t, intl }));
        } else {
          setEmail(null);
        }
      });
    return () => controller.abort();
  }, [token, lang, onRejected, t, intl]);

  async function submit() {
    if (busy) return;
    const problem = newPasswordProblem(password, again, { t, intl });
    if (problem) return setError(problem);
    setBusy(true);
    setError("");
    try {
      const result = await resetPassword(token, password, lang);
      forgetLoginToken();
      onReset(result.claimed);
    } catch (cause) {
      setBusy(false);
      // The form already checks the password, so a 400 means the link is used up, expired or not a reset link.
      if (cause instanceof ShopApiError && cause.status === 400) {
        forgetLoginToken();
        onRejected(describeShopError(cause, lang, { t, intl }));
      } else {
        setError(describeShopError(cause, lang, { t, intl }));
      }
    }
  }

  return (
    <ShopPanel>
      <h2 className={shopHeadingClass}>{t.resetTitle}</h2>
      {email === undefined ? (
        <p className={shopTextClass} role="status">
          {t.checkingLink}
        </p>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <p className="mt-2.5 text-md/[1.6] wrap-anywhere">
            {email ? intl("resetFor", { email }) : t.resetForUnknown}
          </p>
          <p className={shopTextClass}>{t.resetHint}</p>
          <ShopField
            htmlFor="shop-reset-password"
            label={t.passwordNew}
            hint={intl("passwordLength", { min: ACCOUNT_PASSWORD_MIN, max: ACCOUNT_PASSWORD_MAX })}
          >
            <AccountPasswordInput
              className="max-w-105"
              id="shop-reset-password"
              autoComplete="new-password"
              required
              maxLength={ACCOUNT_PASSWORD_MAX * 2}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
            />
          </ShopField>
          <ShopField htmlFor="shop-reset-password-again" label={t.passwordConfirm}>
            <AccountPasswordInput
              className="max-w-105"
              id="shop-reset-password-again"
              autoComplete="new-password"
              required
              maxLength={ACCOUNT_PASSWORD_MAX * 2}
              value={again}
              onChange={(event) => setAgain(event.target.value)}
              disabled={busy}
            />
          </ShopField>
          {error && <ShopAlert>{error}</ShopAlert>}
          <ShopActions>
            <ShopButton type="submit" disabled={busy}>
              {busy ? t.passwordSaving : t.resetButton}
            </ShopButton>
            <ShopButton variant="outline" type="button" disabled={busy} onClick={forgetLoginToken}>
              {t.passwordCancel}
            </ShopButton>
          </ShopActions>
        </form>
      )}
    </ShopPanel>
  );
}

/** Google's "G" logo (official colours), placed inside the "Sign in with Google" button. */
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4 shrink-0">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

/**
 * After Google sends the browser back to the account page: hand code and state to mail to finish logging in (only once: mail spends this browser's state cookie),
 * then drop them from the address bar. If the login started on the English page, return to the English account page afterwards. If the buyer cancels on Google's side, Google returns error and mail need not be asked.
 */
function ShopGoogleFinish({
  lang,
  code,
  state,
  error,
  onSignedIn,
  onRejected,
}: {
  lang: Lang;
  code: string;
  state: string;
  error: string;
  onSignedIn: (claimed: number, created: boolean, linked: boolean) => void;
  onRejected: (message: string) => void;
}) {
  const { t, intl } = useShopCopy();
  // In development the effect runs twice; the answer can only be handed over once, so the second run does nothing.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (error || !code) {
      forgetLoginToken();
      onRejected(error === "access_denied" ? t.googleCancelled : t.googleFailed);
      return;
    }
    finishGoogleLogin(code, state, lang)
      .then((result) => {
        if (result.lang !== lang) {
          window.location.replace(withBase(`${LANG_PATHS[result.lang]}shop/account/`));
          return;
        }
        forgetLoginToken();
        onSignedIn(result.claimed, result.created, result.linked);
      })
      .catch((cause: unknown) => {
        forgetLoginToken();
        onRejected(describeShopError(cause, lang, { t, intl }));
      });
  }, [code, state, error, lang, onSignedIn, onRejected, t, intl]);

  return (
    <Card className={shopEmptyClass} render={<p role="status" />}>
      {t.googleFinishing}
    </Card>
  );
}

/**
 * When logged in: the Google account linked to this account, which can be unlinked (password and email links still log in afterwards); when none is linked, link one from here: jump to Google to pick an account,
 * and on return mail links it to the account currently logged in (the Google account's email need not match the account email).
 */
function ShopGooglePanel({
  lang,
  google,
  onUnlinked,
  onError,
}: {
  lang: Lang;
  google: { email: string } | null;
  onUnlinked: () => void;
  onError: (message: string) => void;
}) {
  const { t, intl } = useShopCopy();
  const [busy, setBusy] = useState(false);

  async function link() {
    if (busy) return;
    setBusy(true);
    try {
      window.location.assign(await startGoogleLogin(lang, true));
    } catch (cause) {
      onError(describeShopError(cause, lang, { t, intl }));
      setBusy(false);
    }
  }

  async function unlink() {
    if (busy) return;
    setBusy(true);
    try {
      await unlinkGoogle(lang);
      onUnlinked();
    } catch (cause) {
      onError(describeShopError(cause, lang, { t, intl }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ShopPanel>
      <h2 className={shopHeadingClass}>{t.googleTitle}</h2>
      <p className={cn(shopTextClass, "wrap-anywhere")}>
        {google ? intl("googleLinked", { email: google.email }) : t.googleNotLinked}
      </p>
      <ShopActions>
        {google ? (
          <ShopButton variant="outline" type="button" disabled={busy} onClick={() => void unlink()}>
            {busy ? t.googleUnlinking : t.googleUnlink}
          </ShopButton>
        ) : (
          <ShopButton variant="outline" type="button" disabled={busy} onClick={() => void link()}>
            <GoogleMark />
            {busy ? t.googleStarting : t.googleLink}
          </ShopButton>
        )}
      </ShopActions>
    </ShopPanel>
  );
}
