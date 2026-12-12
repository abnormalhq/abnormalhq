/** Layout shared by the shop pages: page skeleton, panels, notices and order details. */
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { PostageStamp } from "~/components/ui/coast-art";
import { Alert } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { FieldMessage } from "~/components/ui/field-message";
import { Label } from "~/components/ui/label";
import { DescriptionItem, DescriptionList } from "~/components/ui/description-list";
import { Eyebrow, PageLead, PageTitle } from "~/components/ui/section-heading";
import { LoadingState } from "~/components/ui/spinner";
import { StatusLabel } from "~/components/ui/status-label";
import { Stepper, StepperContent, StepperIndicator, StepperItem, StepperTitle } from "~/components/ui/stepper";
import { TextLink } from "~/components/ui/text-link";
import { cn } from "~/lib/utils";

export const shopPageClass = "pt-5 max-narrow:pt-3";
export const shopOrderPageClass = cn(shopPageClass, "mx-auto max-w-195");
/**
 * A shop page while its content loads: the site's main is a plain block under a fixed header, so the page column has no height of its
 * own. This gives it the viewport less what sits outside it, as a column, so a LoadingState after the page's heading takes the rest
 * and sits in the middle of what is left of the screen, with the footer just below the fold. Subtract the shared masthead
 * and StorePage's bottom padding (pb-20, pb-16 at tablet). Its own top padding is inside the min-height.
 */
export const shopFillClass =
  "flex min-h-[calc(100dvh-var(--masthead-height)-5rem)] flex-col max-tablet:min-h-[calc(100dvh-var(--masthead-height)-4rem)]";
export const shopHeadingClass = "text-2xl wrap-anywhere max-narrow:text-xl";
export const shopTextClass = "mt-2 text-sm/[1.65] text-muted-foreground";
export const shopInputClass = "h-auto min-h-11 py-2 text-md/body disabled:cursor-default disabled:opacity-100";
export const shopNoteClass = "mt-6 max-w-200 text-label/[1.9] text-muted-foreground";
export const shopHeadingRowClass = "flex flex-wrap items-center justify-between gap-4";
export const shopPriceLineClass = "flex flex-wrap items-baseline gap-2.5";
export const shopPriceAmountClass = "font-display text-display leading-[1.1] font-bold tracking-display tabular-nums";
export const shopPriceUnitClass = "text-label/body text-muted-foreground";
/** A panel standing in for content that is loading. */
export const shopEmptyClass = "block px-7 py-12 text-center";
/** The registry's EmptyState where the shop has nothing to show (closed, or a page that could not load), at the shop's spacing. */
export const shopEmptyStateClass = "gap-0 bg-card px-7 py-12";
export const shopEmptyTextClass = "mt-2.5 max-w-none text-sm/[1.7]";
/** One subscription or order block on the account page; from the second block on there is a thin line above. */
export const shopAccountItemClass = "[&+&]:mt-5 [&+&]:border-t [&+&]:border-border [&+&]:pt-5";

/** Panels and cards rise into place as they appear; the registry's reduced-motion rule leaves them simply shown. */
export const shopArriveClass = "animate-arrive [animation-duration:0.28s]";

export function ShopHero({
  eyebrow,
  title,
  motif = "letter",
  mark,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  motif?: ComponentProps<typeof PostageStamp>["motif"];
  /** The success mark beside the label on a paid order. */
  mark?: ReactNode;
  children: ReactNode;
}) {
  return (
    <header className="store-heading">
      <div className="flex items-center gap-3">
        {mark}
        <Eyebrow className="store-label">{eyebrow}</Eyebrow>
      </div>
      <PageTitle className="mt-3 text-section font-bold tracking-display wrap-anywhere">{title}</PageTitle>
      {children && <PageLead className="mt-3 max-w-[62ch] text-md/[1.65] text-muted-foreground">{children}</PageLead>}
      <PostageStamp motif={motif} className="store-postage" />
    </header>
  );
}

export function ShopTextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <TextLink className="min-h-10 gap-2 text-sm/body font-semibold" render={<Link href={href} />}>
      {children}
    </TextLink>
  );
}

/** Shop buttons are taller than the registry default: the primary action is solid ink, secondary actions use outline. */
export function ShopButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      size="lg"
      className={cn("h-auto min-h-11 max-w-full gap-2 rounded-control py-2 font-semibold whitespace-normal", className)}
      {...props}
    />
  );
}

export function ShopPanel({ className, ...props }: ComponentProps<typeof Card>) {
  return <Card className={cn("store-panel mb-6 block p-8 max-narrow:p-5", className)} {...props} />;
}

export function ShopAlert({ className, ...props }: ComponentProps<typeof Alert>) {
  return (
    <Alert
      variant="destructive"
      className={cn("my-5 block border-destructive/35 bg-destructive/8 px-4.5 text-sm/[1.7]", className)}
      {...props}
    />
  );
}

export function ShopActions({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-wrap items-center gap-4 max-narrow:gap-3">{children}</div>;
}

/** Order, subscription, mailbox and domain status: the registry's status label, in the success tone once paid, active or live. */
export function ShopStatus({ active, children }: { active?: boolean; children: ReactNode }) {
  return (
    <StatusLabel
      tone={active ? "success" : "muted"}
      // Long statuses wrap on a phone rather than push the heading beside them.
      className="h-auto min-h-6 shrink py-0.75 text-label/body whitespace-normal"
    >
      {children}
    </StatusLabel>
  );
}

/** A small grey chip beside a heading that is not a status, or that draws its own indicator. */
export const shopChipClass = "h-auto w-auto shrink border-0 py-0.75 text-label/body whitespace-normal";

/**
 * "Testnet (Nile)" beside a USDT price or payment panel while the shop takes USDT on TRON's test network: what is sent there is
 * test tokens, never real money, so it is marked in the destructive colour where the buyer looks.
 */
export function ShopTestnetBadge({ children }: { children: ReactNode }) {
  return (
    <Badge
      variant="outline"
      className="h-auto w-auto shrink border-destructive/40 py-0.75 text-label/body whitespace-normal text-destructive"
    >
      {children}
    </Badge>
  );
}

/** An order's or a subscription's facts: the registry's receipt-style DescriptionList, each value at the end of its row. */
export function ShopMeta({ children }: { children: ReactNode }) {
  return (
    <DescriptionList variant="spread" className="mt-5 border-t border-dashed border-border text-sm/body">
      {children}
    </DescriptionList>
  );
}

export function ShopMetaRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return <DescriptionItem label={label}>{children}</DescriptionItem>;
}

/** Order number and redeem code: one click selects all. */
export function ShopOrderCode({ children }: { children: ReactNode }) {
  return <code className="font-mono select-all">{children}</code>;
}

export function ShopMailboxes({ mailboxes }: { mailboxes: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {mailboxes.map((mailbox) => (
        <li className="font-[ui-monospace,SFMono-Regular,Menlo,Consolas,monospace] text-sm/body" key={mailbox}>
          {mailbox}
        </li>
      ))}
    </ul>
  );
}

/**
 * A labelled field with a hint below: the registry's Label and FieldMessage. hintId goes on the hint so the control can point at it
 * with aria-describedby; with invalid the hint is the field's error: it takes the error tone and is inserted anew as an assertive
 * alert, so it is read out even when the wording is the rule that was already shown.
 */
export function ShopField({
  htmlFor,
  label,
  hint,
  hintId,
  invalid = false,
  children,
}: {
  htmlFor: string;
  label: ReactNode;
  hint?: ReactNode;
  hintId?: string;
  invalid?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mt-5 mb-6 grid gap-2">
      <Label className="block text-sm/body font-semibold" htmlFor={htmlFor}>
        {label}
      </Label>
      {children}
      {hint !== undefined && (
        <FieldMessage
          key={invalid ? "error" : "hint"}
          className="mt-0 max-w-140"
          tone={invalid ? "error" : "default"}
          id={hintId}
          role={invalid ? "alert" : undefined}
          aria-live={invalid ? "assertive" : "polite"}
        >
          {hint}
        </FieldMessage>
      )}
    </div>
  );
}

/**
 * What a session page shows until it hydrates (it reads the query string in the browser): the sentence with a spinner, which turns
 * without JavaScript, so the prerendered page is seen to be waiting.
 */
export function ShopPageLoading({ children }: { children: ReactNode }) {
  return (
    <div className={cn(shopPageClass, shopFillClass)}>
      <LoadingState>{children}</LoadingState>
    </div>
  );
}

/**
 * Payment went through: a highlighter disc pops in and its check draws itself. Decorative, the heading beside it says
 * the same in words.
 */
export function ShopSuccessMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-12 animate-pop place-items-center rounded-full bg-highlight text-highlight-foreground [animation-duration:0.32s]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2.5}>
        <path
          className="animate-draw"
          d="M5 12.5l4.5 4.5L19 7.5"
          pathLength={1}
          strokeDasharray={1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Where the order is: created, paid, and what the payment gives. The line after a step that has just been completed fills
 * from that step (keyed by status, so it runs again when the order turns paid on the open page).
 */
export function ShopProgress({
  label,
  doneLabel,
  steps,
}: {
  label: string;
  /** "Completed", read out after a finished step's title. */
  doneLabel: string;
  steps: { key: string; title: ReactNode; status: "complete" | "current" | "upcoming" }[];
}) {
  return (
    <Stepper aria-label={label} className="mb-8 max-w-140">
      {steps.map((step, index) => (
        <StepperItem
          key={`${step.key}:${step.status}`}
          status={step.status}
          statusLabel={step.status === "complete" ? doneLabel : undefined}
          className="data-[status=complete]:after:animate-fill-line"
        >
          <StepperIndicator
            className={cn(
              "transition-[background-color,border-color,color] duration-300",
              step.status === "current" && "animate-pop",
            )}
          >
            {index + 1}
          </StepperIndicator>
          <StepperContent>
            <StepperTitle className="text-sm/body transition-colors duration-300">{step.title}</StepperTitle>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  );
}
