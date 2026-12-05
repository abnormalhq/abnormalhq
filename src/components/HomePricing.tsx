"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Lang } from "~/data/site";
import type { Copy } from "~/i18n/types";
import { planViews, trialText, type PlanView } from "~/lib/pricing";
import { sharedCatalog, type ShopCatalog } from "~/storefront";
import { Icon } from "./Icon";
import type { PlanCopy } from "./PlanCards";

export type HomePricingCopy = PlanCopy &
  Pick<
    Copy["pricing"],
    | "loading"
    | "closedTitle"
    | "closedBody"
    | "errorTitle"
    | "errorBody"
    | "retry"
    | "shopLink"
    | "priceNote"
    | "compareLink"
    | "trial"
  >;

/**
 * The plans on the home page, from the editorial design (editorial.css): the free trial on a ruled line, then one card per
 * plan on sale with its live price; each card's button goes to the shop with that plan. The home page is prerendered at build time and prices must never be the build's, so this reads the
 * catalog in the browser, the way the shop page does; the pricing page (/pricing/) renders the full comparison and the
 * calculator from the catalog it reads on the Worker.
 * Copy comes in through props, so the bundle carries one language's pricing wording and nothing else of the copy.
 */
export function HomePricing({
  lang,
  copy,
  shop,
  pricing,
  account,
}: {
  lang: Lang;
  copy: HomePricingCopy;
  shop: string;
  /** The buyer account page, where the free trial is claimed. */
  account: string;
  /** The full pricing page: shown while plans load, and as the no-JavaScript path. */
  pricing: string;
}) {
  const [catalog, setCatalog] = useState<ShopCatalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    sharedCatalog(lang).then(
      (value) => current && setCatalog(value),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [attempt, lang]);

  const shopLink = (
    <a className="j-pill j-pill-outline" href={shop}>
      {copy.shopLink} <Icon name="arrow" className="size-3.5" />
    </a>
  );
  const pricingLink = (
    <a className="j-pill j-pill-outline" href={pricing}>
      {copy.compareLink} <Icon name="arrow" className="size-3.5" />
    </a>
  );

  if (failed) {
    return (
      <Notice title={copy.errorTitle} role="alert">
        {copy.errorBody}
        <Actions>
          <button
            type="button"
            className="j-pill j-pill-yellow"
            onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            {copy.retry}
          </button>
          {shopLink}
          {pricingLink}
        </Actions>
      </Notice>
    );
  }
  if (!catalog) {
    return (
      <Notice role="status">
        {copy.loading}
        <Actions>
          {pricingLink}
          {shopLink}
        </Actions>
      </Notice>
    );
  }
  const trial = trialText(catalog.trial, copy.trial);
  // The trial is its own offer: the shop shows it even when no paid plan is on sale, and so does this section.
  const trialLine = trial && (
    <div className="j-promo-line">
      <span>{trial.title}</span>
      <a href={account}>
        {copy.trial.action} <Icon name="arrow" className="inline size-3" />
      </a>
    </div>
  );
  const plans = planViews(catalog, lang, copy, shop);
  if (plans.length === 0)
    return (
      <>
        {trialLine}
        <Notice title={copy.closedTitle}>{copy.closedBody}</Notice>
      </>
    );
  return (
    <>
      {trialLine}
      <Plans plans={plans} copy={copy} />
      <p className="j-price-note">{copy.priceNote}</p>
    </>
  );
}

/**
 * The cards, one per plan. One card is marked at a time, outlined in ink with its ring filled with the highlighter: the first
 * at first, then the one last clicked or tabbed into. The mark is only a pointer to the card being read; each card's own
 * button is what chooses the plan, so the cards carry no selection semantics of their own.
 */
function Plans({ plans, copy }: { plans: readonly PlanView[]; copy: HomePricingCopy }) {
  const [marked, setMarked] = useState(plans[0]?.id);
  return (
    <div className="j-plans-grid" data-count={plans.length}>
      {plans.map((plan) => (
        <article
          className="j-plan-card"
          data-marked={plan.id === marked || undefined}
          key={plan.id}
          onClick={() => setMarked(plan.id)}
          onFocus={() => setMarked(plan.id)}
        >
          <div>
            <div className="j-plan-top">
              <h3 className="j-plan-name">{plan.name}</h3>
              <span className="j-radio-ring" aria-hidden="true" />
            </div>
            <p className="j-plan-desc">
              {plan.rows.mailboxes} · {plan.rows.storage}
            </p>
            <div className="j-plan-price-wrap">
              <div className="j-plan-price">
                {plan.amount}
                <sup>{plan.unit}</sup>
              </div>
              {plan.discount && (
                <p className="j-plan-was">
                  <span>{plan.discount.label}</span>
                  <s>
                    <span className="sr-only">{copy.plan.originalPrice} </span>
                    {plan.discount.original}
                  </s>
                </p>
              )}
              {plan.card && <p className="j-plan-note">{plan.card}</p>}
              {plan.note && <p className="j-plan-note">{plan.note}</p>}
            </div>
          </div>
          <a className="j-pill j-pill-yellow w-full" href={plan.href} aria-label={plan.chooseLabel}>
            {copy.plan.choose}
          </a>
        </article>
      ))}
    </div>
  );
}

/** Shown instead of plans: loading, shop closed, or catalog unreadable. */
function Notice({ title, role, children }: { title?: string; role?: "status" | "alert"; children: ReactNode }) {
  return (
    <div className="j-plan-notice" role={role}>
      {title && <p className="j-plan-notice-title">{title}</p>}
      <div className="j-plan-notice-body">{children}</div>
    </div>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="j-plan-notice-actions">{children}</div>;
}
