"use client";

import { Button } from "~/components/ui/button";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Label } from "~/components/ui/label";
import { NativeSelect } from "~/components/ui/native-select";
import type { Lang } from "~/data/site";
import type { Copy } from "~/i18n/types";
import { calculatorOptions, calculatorRange, nearbyCounts, OWN_DOMAIN } from "~/lib/calculator";
import { cn } from "~/lib/utils";
import { catalogDomains, catalogPlans, type ShopCatalog } from "~/storefront";
import { ShopSeatStepper } from "~/storefront/components/ShopSeatStepper";
import { Icon } from "./Icon";

export type PriceCalculatorCopy = Pick<Copy["pricing"], "plan" | "compare" | "calculator">;

/**
 * "Pay for the mailboxes you need": a count, the plans that sell that many with each one's total, the chosen plan's total
 * large with what it comes with, and the way to the shop with the plan and count chosen. The arithmetic is
 * src/lib/calculator.ts. The pricing page reads the catalog on the Worker.
 * Nothing is shown when nothing is on sale: the page says so itself.
 */
export function PriceCalculator({
  catalog,
  lang,
  copy,
  shop,
}: {
  catalog: ShopCatalog;
  lang: Lang;
  copy: PriceCalculatorCopy;
  shop: string;
}) {
  const intl = useTranslations("marketing");
  const id = useId();
  const c = copy.calculator;
  const range = calculatorRange(catalog);
  const [count, setCount] = useState(range?.min ?? 1);
  const [domain, setDomain] = useState("");
  const [chosenId, setChosenId] = useState<string | null>(null);
  if (!range) return null;
  const domains = catalogDomains(catalog);
  const own = catalogPlans(catalog).some((product) => product.customDomains);
  const options = calculatorOptions(catalog, count, lang, copy, shop, intl, domain);
  const alternatives = options.length ? [] : nearbyCounts(catalog, count, domain);
  const mailboxCount = (n: number) => (n === 1 ? copy.plan.mailboxOne : intl("pricing.plan.mailboxes", { count: n }));
  // The plan picked stays picked while it still fits the count; otherwise the first plan that fits.
  const chosen = options.find((option) => option.id === chosenId) ?? options[0];

  return (
    <div className="page-calculator grid overflow-hidden rounded-tile border border-border bg-card lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      {/* Left: interactive configuration (quantity + matching plans). */}
      <div className="flex min-w-0 flex-col gap-7 p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Label className="page-subheading" htmlFor={`${id}-count`}>
            {c.count}
          </Label>
          <ShopSeatStepper
            id={`${id}-count`}
            value={count}
            min={range.min}
            max={range.max}
            onChange={setCount}
            fewerLabel={c.fewer}
            moreLabel={c.more}
          />
        </div>

        {(domains.length > 1 || own) && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Label className="page-subheading" htmlFor={`${id}-domain`}>
              {c.domain}
            </Label>
            <NativeSelect
              size="lg"
              className="w-auto max-w-full"
              id={`${id}-domain`}
              value={domain}
              onChange={(event) => setDomain(event.currentTarget.value)}
            >
              <option value="">{c.anyDomain}</option>
              {own && <option value={OWN_DOMAIN}>{c.ownDomain}</option>}
              {domains.map((value) => (
                <option key={value} value={value}>
                  @{value}
                </option>
              ))}
            </NativeSelect>
          </div>
        )}

        {options.length > 0 ? (
          <div role="group" aria-labelledby={`${id}-plans`}>
            <p className="text-sm/body text-muted-foreground" id={`${id}-plans`}>
              {c.plans}
            </p>
            <ul className="mt-3 grid gap-2.5">
              {options.map((option) => {
                const selected = option.id === chosen?.id;
                return (
                  <li key={option.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setChosenId(option.id)}
                      className={cn(
                        "flex min-h-12 w-full items-center flex-wrap justify-between gap-3 rounded-control border px-4 py-3 text-left text-sm/body wrap-anywhere transition-colors duration-150",
                        selected
                          ? "border-foreground bg-muted font-bold text-foreground"
                          : "border-input text-muted-foreground hover:border-border-strong hover:text-foreground",
                      )}
                    >
                      <span className="min-w-0">{option.name}</span>
                      <span className="max-w-full shrink-0 font-mono text-label tabular-nums">
                        {option.amount} {option.unit}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div>
            <p className="text-sm/prose text-muted-foreground" role="status">
              {intl("pricing.calculator.none", { count: String(count) })}
            </p>
            {alternatives.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={c.nearby}>
                {alternatives.map((n) => (
                  <Button type="button" variant="outline" key={n} onClick={() => setCount(n)}>
                    {mailboxCount(n)}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="mt-auto text-label/prose text-muted-foreground">{c.estimate}</p>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-8 border-border bg-muted p-5 max-lg:border-t md:p-8 lg:border-l">
        {chosen ? (
          <>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 text-muted-foreground">
                <span className="text-sm font-bold text-foreground">{c.summaryTitle}</span>
                <span className="min-w-0 font-mono text-label wrap-anywhere tabular-nums">
                  {chosen.name} · {mailboxCount(count)}
                </span>
              </div>

              <div className="mt-5">
                <p className="text-label/body text-muted-foreground">{c.total}</p>
                {/* Read out when the count or the plan changes: the total is what the controls on the left are for. */}
                <p className="mt-2" role="status">
                  <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="font-display text-section leading-none font-bold tracking-section wrap-anywhere lining-nums tabular-nums">
                      {chosen.amount}
                    </span>
                    <span className="text-sm/body text-muted-foreground">{chosen.unit}</span>
                  </span>
                </p>
                {chosen.usdt && <p className="mt-2.5 text-label/prose text-muted-foreground">{chosen.usdt}</p>}
                {chosen.renewal && <p className="mt-1 text-label/prose text-muted-foreground">{chosen.renewal}</p>}
              </div>

              <div className="mt-8">
                <p className="text-label/body font-medium text-muted-foreground">{c.includes}</p>
                <ul className="mt-3.5 grid gap-2.5 text-sm/prose">
                  {chosen.facts.map((fact) => (
                    <li className="flex items-start gap-2.5" key={fact}>
                      <Icon name="check" className="mt-1 size-4 shrink-0 text-sage" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Button size="lg" className="w-full justify-between" render={<a href={chosen.href} />}>
              {c.checkout} <Icon name="arrow" className="size-4" />
            </Button>
          </>
        ) : (
          <div className="my-auto">
            <p className="text-sm font-bold">{c.summaryTitle}</p>
            <p className="mt-2 text-sm/prose text-muted-foreground">{c.intro}</p>
          </div>
        )}
      </div>
    </div>
  );
}
