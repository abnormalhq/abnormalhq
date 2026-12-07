"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Lang } from "~/data/site";
import type { Copy } from "~/i18n/types";
import { planViews, trialText, type PlanView } from "~/lib/pricing";
import { useQuery } from "@tanstack/react-query";
import { shopCatalogQuery } from "~/storefront";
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
  const intl = useTranslations("marketing");
  const { data: catalog, isError, refetch } = useQuery(shopCatalogQuery(lang));
  // A later read that fails keeps the plans already shown.
  const failed = isError && !catalog;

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
          <button type="button" className="j-pill j-pill-yellow" onClick={() => void refetch()}>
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
  const trial = trialText(catalog.trial, copy.trial, intl);
  // The trial is its own offer: the shop shows it even when no paid plan is on sale, and so does this section.
  const trialLine = trial && (
    <div className="j-promo-line">
      <span>{trial.title}</span>
      <a href={account}>
        {copy.trial.action} <Icon name="arrow" className="inline size-3" />
      </a>
    </div>
  );
  const plans = planViews(catalog, lang, copy, shop, intl);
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
 * The cards, one per plan, in the catalog's order. The first is the featured one, as on the pricing page (PlanCards):
 * outlined in ink, with the section's one highlighter button; the others choose their plan with the outline button. The
 * cards are not choices themselves, so they draw no selection.
 */
function Plans({ plans, copy }: { plans: readonly PlanView[]; copy: HomePricingCopy }) {
  return (
    <div className="j-plans-grid" data-count={plans.length}>
      {plans.map((plan, index) => (
        <article className="j-plan-card" data-featured={index === 0 || undefined} key={plan.id}>
          <div>
            <h3 className="j-plan-name">{plan.name}</h3>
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
          <a
            className={index === 0 ? "j-pill j-pill-yellow w-full" : "j-pill j-pill-outline w-full"}
            href={plan.href}
            aria-label={plan.chooseLabel}
          >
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
