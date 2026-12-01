import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "~/lib/utils";

/**
 * A row of feature cards on a landing page: one column on phones, two from `sm`, three from `lg` (pass grid classes
 * for four). Cards sit 24px apart (12px on a phone), the first on the page's left edge and the last on its right, and
 * every card in a row is the same height, so plan rows that come out full. Pass `asChild` with a `ul role="list"` and
 * give each card `asChild` with an `li` when the cards are a list: the grid takes the list markers away, and Safari then
 * stops announcing a list unless the role says so.
 */
function Bento({ className, asChild = false, ...props }: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="bento"
      className={cn("grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3", className)}
      {...props}
    />
  );
}

/**
 * One card: barely off the page (the popover color, a faint border, no shadow at rest), 20px corners and generous
 * padding, a title, at most two lines of text and a visual at the foot. Its colour lives in the visual, not in the card.
 * A card that is a link (`asChild` with an `a`) lifts 2px on hover and its border darkens a step; a card without one
 * stays still. A `wide` card takes two columns from `sm` up.
 */
function BentoTile({
  className,
  wide = false,
  asChild = false,
  ...props
}: React.ComponentProps<"article"> & {
  /** Spans two columns from `sm` up. */
  wide?: boolean;
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "article";
  return (
    <Comp
      data-slot="bento-tile"
      data-wide={wide || undefined}
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-tile border border-border bg-popover p-6 text-left sm:p-7 lg:p-8 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]",
        "[&[href]]:transition-[translate,border-color,box-shadow] [&[href]]:duration-[120ms] [&[href]]:ease-[cubic-bezier(0.2,0.8,0.2,1)]",
        "[@media(hover:hover)_and_(pointer:fine)]:motion-safe:[&[href]]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:[&[href]]:hover:shadow-[0_8px_24px_rgb(20_20_18/0.08)] [&[href]]:hover:border-border-strong [&[href]]:hover:duration-[180ms]",
        wide && "sm:col-span-2",
        className,
      )}
      {...props}
    />
  );
}

/** The card's title, 20px at weight 500 on one line; an h3 unless `asChild` gives it the level the page needs. */
function BentoTitle({ className, asChild = false, ...props }: React.ComponentProps<"h3"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h3";
  return (
    <Comp
      data-slot="bento-title"
      className={cn("text-xl/[1.35] font-medium tracking-title text-foreground", className)}
      {...props}
    />
  );
}

/** At most two lines at 16px in the text color, never small gray text. */
function BentoDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="bento-description"
      className={cn("mt-2 max-w-[46ch] text-md/[1.5] text-pretty text-foreground/80", className)}
      {...props}
    />
  );
}

/**
 * The picture at the foot of a card: a lit panel (bg-lit) 32px under the text, its sides on the text's edges, its top
 * corners at 12px, running off the card's bottom edge. On it stands a piece of the product at true size, cut by the
 * panel's edge where it is larger and fading into the ground over the last 64px, a glimpse of something bigger rather
 * than a toy in the middle of a box. Set its height with `h-*` and keep it the same across a row. When it only
 * illustrates what the text already says, mark it `aria-hidden`.
 */
function BentoVisual({ className, children, ...props }: Omit<React.ComponentProps<"div">, "dangerouslySetInnerHTML">) {
  return (
    <div
      data-slot="bento-visual"
      className={cn(
        "relative -mb-6 mt-8 min-h-48 overflow-hidden rounded-t-panel bg-lit p-6 pb-0 sm:-mb-7 lg:-mb-8 lg:p-8 lg:pb-0",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-t-panel after:shadow-[inset_0_0_0_1px_rgb(20_20_18/0.06)]",
        className,
      )}
      {...props}
    >
      <div className="h-full mask-b-from-[calc(100%-4rem)] mask-b-to-100%">{children}</div>
    </div>
  );
}

export { Bento, BentoTile, BentoTitle, BentoDescription, BentoVisual };
