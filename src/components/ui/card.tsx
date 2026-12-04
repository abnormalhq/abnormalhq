import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cn } from "~/lib/utils";

/**
 * A card has a thin border and no background fill; table content can extend to the panel edge via p-0.
 * `interactive` deepens the border on hover, for cards that are links; `featured` keeps it deepened, for the one that leads.
 */
const cardVariants = cva("flex min-w-0 flex-col rounded-panel border border-border bg-card", {
  variants: {
    variant: {
      default: "",
      interactive: "transition-[border-color] duration-100 hover:border-border-strong",
      featured: "border-[color-mix(in_oklab,var(--brand)_55%,var(--border))]",
    },
  },
  defaultVariants: { variant: "default" },
});

function Card({
  className,
  variant,
  render,
  ...props
}: React.ComponentProps<"section"> & VariantProps<typeof cardVariants> & { render?: RenderProp }) {
  return renderElement(
    "section",
    {
      "data-slot": "card",
      className: cn(cardVariants({ variant }), className),
      ...props,
    },
    render,
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-center gap-x-4 gap-y-1 px-4 pt-4 pb-2 has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * An h2 by default. The right level depends on where the card sits, so pass the element that fits the
 * outline, such as `<CardTitle render={<h3 />}>…</CardTitle>` under a section's h2, or a div for no heading at all.
 */
function CardTitle({ className, render, ...props }: React.ComponentProps<"h2"> & { render?: RenderProp }) {
  return renderElement(
    "h2",
    {
      "data-slot": "card-title",
      className: cn("flex items-center gap-2 text-lg font-bold", className),
      ...props,
    },
    render,
  );
}

/**
 * Under a title with an action, on a phone the description takes the header's full width, under both (see CardAction).
 */
function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-pretty text-muted-foreground max-sm:col-span-full", className)}
      {...props}
    />
  );
}

/**
 * The header's button, at the right of the title and the description. On a phone it sits level with the title only,
 * and the description runs under both: beside a button, a paragraph on a 320px screen was a column a few words wide.
 */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-center justify-self-end max-sm:[grid-row:1]",
        className,
      )}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("min-w-0 p-4", className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-3 rounded-b-panel border-t border-border p-3", className)}
      {...props}
    />
  );
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent, cardVariants };
