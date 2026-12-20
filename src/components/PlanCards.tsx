import type { ReactNode } from "react";
import { Button } from "~/components/ui/button";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle } from "~/components/ui/empty-state";
import { PricingPrice } from "~/components/ui/pricing-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import type { Copy } from "~/i18n/types";
import { planRowsFor, type PlanView } from "~/lib/pricing";
import { cn } from "~/lib/utils";
import { planName } from "~/storefront";
import { Icon } from "./Icon";

/** What the table needs from the copy; the home page's client section passes exactly this through props. */
export type PlanCopy = Pick<Copy["pricing"], "plan" | "compare">;

/**
 * The same values side by side: one column per plan, one row per fact. The registry's Table scrolls sideways inside its own
 * frame on narrow screens, and takes keyboard focus as a region named by the heading while it does.
 */
export function PlanComparison({
  plans,
  copy,
  labelledBy,
}: {
  plans: readonly PlanView[];
  copy: PlanCopy;
  /** id of the heading that names the table. */
  labelledBy: string;
}) {
  // Table's cells are dense and do not wrap; these keep the comparison's roomier cells, wrapping long values.
  const cell = "h-auto px-5 py-3.5 text-left align-top whitespace-normal";
  // The row labels stay put while the plans scroll sideways on a narrow screen, so every value keeps its label in view.
  // Table pins columns on the right only, so this one is pinned here: a background of its own to cover the cells sliding
  // under it, and a hairline on the right to show the edge.
  const labelCell =
    "sticky left-0 z-1 bg-table-surface shadow-[inset_-1px_0_0_var(--border)] max-sm:w-34 max-sm:px-4 md:shadow-none";
  const rows = planRowsFor(plans);
  return (
    <div className="overflow-hidden rounded-panel border border-border">
      <Table className="min-w-136 bg-card text-sm/body" aria-labelledby={labelledBy}>
        {/* Keep each pinned label opaque and match its row, including the tinted header. */}
        <TableHeader className="bg-transparent">
          <TableRow className="hover:bg-transparent">
            <TableHead
              scope="col"
              className={cn(cell, labelCell, "w-44 bg-table-header text-sm/body font-[650] text-muted-foreground")}
            >
              {copy.compare.feature}
            </TableHead>
            {plans.map((plan) => (
              <TableHead
                scope="col"
                className={cn(cell, "bg-table-header text-base font-[650] wrap-anywhere text-foreground")}
                key={plan.id}
              >
                {planName(plan.name)}
                {plan.description && (
                  <span className="mt-1.5 block text-sm/[1.6] font-normal whitespace-pre-line text-muted-foreground">
                    {plan.description}
                  </span>
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow className="hover:bg-transparent" key={row}>
              <TableHead scope="row" className={cn(cell, labelCell, "text-sm/body font-normal text-muted-foreground")}>
                {copy.compare.rows[row]}
              </TableHead>
              {plans.map((plan) => (
                <TableCell className={cn(cell, "wrap-anywhere")} key={plan.id}>
                  {/* The card price as the cards write it, smaller; a plan without one says so in words. */}
                  {row === "card" && plan.rows.card !== copy.compare.none ? (
                    <PricingPrice size="sm" price={plan.amount} period={plan.unit} />
                  ) : (
                    plan.rows[row]
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {/* Each column ends with the way into the shop for that plan. */}
          <TableRow className="hover:bg-transparent">
            <TableCell className={cn(cell, labelCell)} />
            {plans.map((plan) => (
              <TableCell className={cell} key={plan.id}>
                <Button variant="outline" render={<a href={plan.href} aria-label={plan.chooseLabel} />}>
                  {copy.plan.choose}
                  <Icon name="arrow" className="size-4" />
                </Button>
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

/** Shown instead of plans: loading, shop closed, or catalog unreadable. The registry's EmptyState, at the pricing page's size. */
export function PlanNotice({
  title,
  children,
  actions,
  role,
}: {
  title?: string;
  children: ReactNode;
  actions?: ReactNode;
  role?: "status" | "alert";
}) {
  return (
    <EmptyState className="gap-0 bg-card px-7 py-12" role={role}>
      {title && <EmptyStateTitle className="text-xl/[1.4]">{title}</EmptyStateTitle>}
      <EmptyStateDescription className={cn("max-w-xl text-base/prose", title && "mt-2.5")}>
        {children}
      </EmptyStateDescription>
      {actions && <EmptyStateActions className="mt-6 gap-3">{actions}</EmptyStateActions>}
    </EmptyState>
  );
}
