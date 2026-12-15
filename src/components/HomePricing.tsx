"use client";

import { Button } from "~/components/ui/button";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Lang } from "~/data/site";
import type { Copy } from "~/i18n/types";
import { planViews, trialText, type PlanView } from "~/lib/pricing";
import { useQuery } from "@tanstack/react-query";
import { planName, shopCatalogQuery } from "~/storefront";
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

/** A prerendered page must never freeze prices at build time. Share a catalog with the address check and trial. */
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
    <Button size="lg" variant="outline" render={<a href={shop} />}>
      {copy.shopLink} <Icon name="arrow" className="size-3.5" />
    </Button>
  );
  const pricingLink = (
    <Button size="lg" variant="outline" render={<a href={pricing} />}>
      {copy.compareLink} <Icon name="arrow" className="size-3.5" />
    </Button>
  );

  if (failed) {
    return (
      <Notice title={copy.errorTitle} role="alert">
        {copy.errorBody}
        <Actions>
          <Button type="button" size="lg" onClick={() => void refetch()}>
            {copy.retry}
          </Button>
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
    <div className="plan-trial">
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
      <p className="price-note">{copy.priceNote}</p>
    </>
  );
}

/** Preserve the order and prices from the catalog, including plans billed per mailbox. */
function Plans({ plans, copy }: { plans: readonly PlanView[]; copy: HomePricingCopy }) {
  return (
    <div className="plans-grid" data-count={plans.length}>
      {plans.map((plan, index) => (
        <article className="plan-card" key={plan.id}>
          <div>
            <h3>{planName(plan.name)}</h3>
            <div className="plan-price">
              <strong>{plan.amount}</strong> <span>{plan.unit}</span>
            </div>
            {plan.usdt && plan.rows.card !== copy.compare.none && (
              <p className="plan-note">
                {copy.compare.rows.usdt} · {plan.usdt}
              </p>
            )}
            {plan.note && <p className="plan-note">{plan.note}</p>}
          </div>
          <ul>
            {[plan.rows.mailboxes, plan.rows.storage, ...(plan.customDomains ? [plan.rows.ownDomains] : [])].map(
              (row) => (
                <li key={row}>
                  <Icon name="check" className="size-4 shrink-0" />
                  {row}
                </li>
              ),
            )}
          </ul>
          <Button
            size="lg"
            variant={index === 0 ? "default" : "outline"}
            render={<a href={plan.href} aria-label={plan.chooseLabel} />}
          >
            {copy.plan.choose}
            <Icon name="arrow" className="size-4" />
          </Button>
        </article>
      ))}
    </div>
  );
}

/** Shown instead of plans: loading, shop closed, or catalog unreadable. */
function Notice({ title, role, children }: { title?: string; role?: "status" | "alert"; children: ReactNode }) {
  return (
    <div className="plan-notice" role={role}>
      {title && <p className="plan-notice-title">{title}</p>}
      <div className="plan-notice-body">{children}</div>
    </div>
  );
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="plan-notice-actions">{children}</div>;
}
