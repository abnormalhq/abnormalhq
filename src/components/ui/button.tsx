import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { Spinner } from "~/components/ui/spinner";

/**
 * A uniform 32px height, drawn as the website's pill (radius-button). The primary action is solid ink (weight 600).
 * `cta` is the size of a landing page's actions: 44px tall, a 16px label at weight 500 and 24px side padding. It is the
 * one size that moves: with a mouse it steps 1px up on hover, and a press sinks it 1px below rest and scales it to
 * 0.985, so a visitor sees each button answer; with reduced motion it stays put. Product screens keep the still sizes.
 * `highlight` is the highlighter fill with ink text in both themes, for the one action a marketing page leads with,
 * such as buying on a dark landing page where the ink primary would turn pale; keep it to one per screen.
 * Secondary actions (outline) are a raised surface: the popover color, a faint border, a one-pixel shadow and full-strength
 * text; the shadow flattens while pressed. Destructive actions are light red with red text. Below `cta` no button moves
 * when pressed: the fill deepens instead, so a row of buttons in a product never shifts under the pointer.
 * `loading` is the waiting state: the button is disabled and marked busy, a spinner leads, and a leading icon gives
 * way to it so an icon button keeps its size. The label stays, so the button still says what it is doing, and so does
 * its full color: a loading button is at work, not unavailable, so only a disabled one is dimmed.
 * A loading button cannot be activated whatever it renders: a native button is disabled, and a link or any other
 * element given as `render` is marked aria-disabled and its clicks, Enter included, are stopped before they reach it.
 * That stop is a handler, so a loading Button with `render` is for Client Components; a plain loading Button renders
 * anywhere. The rendered element's own props win over the Button's, so an element that sets `disabled` itself must
 * include the loading state. Put the label in the Button's children, not in the element: the element's own children
 * would replace the spinner and the label.
 * A `disabled` Button with `render` gets the same treatment, since `disabled` means nothing on a link: aria-disabled,
 * dimmed, and its clicks stopped.
 */
const buttonVariants = cva(
  "tap-target relative inline-flex shrink-0 items-center justify-center rounded-button border border-transparent font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity,text-decoration-color] duration-150 ease-settle select-none active:duration-75 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-loading:disabled:opacity-100 data-loading:aria-disabled:opacity-100 aria-invalid:border-destructive data-loading:[&>svg]:hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary font-semibold text-primary-foreground hover:bg-primary/88 active:bg-primary/78 aria-expanded:bg-primary/88",
        highlight:
          "bg-highlight font-semibold text-highlight-foreground hover:bg-highlight/88 active:bg-highlight/78 aria-expanded:bg-highlight/88",
        outline:
          "border-input bg-popover text-foreground shadow-control hover:border-border-strong hover:bg-accent active:bg-selected active:shadow-none aria-expanded:bg-accent aria-expanded:shadow-none",
        secondary: "bg-control text-foreground hover:bg-accent active:bg-input aria-expanded:bg-accent",
        ghost:
          "text-muted-foreground hover:bg-control hover:text-foreground active:bg-selected active:text-foreground aria-expanded:bg-control aria-expanded:text-foreground",
        destructive:
          "bg-destructive/15 font-semibold text-destructive hover:bg-destructive/20 active:bg-destructive/25 aria-expanded:bg-destructive/25",
        link: "h-auto rounded-none border-0 p-0 font-normal text-foreground underline decoration-border underline-offset-4 hover:decoration-current active:decoration-current",
      },
      size: {
        default: "h-8 gap-1.5 px-3 text-base",
        xs: "h-6 min-h-[24px] gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1.5 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4 text-base",
        icon: "size-8",
        "icon-xs": "size-6 min-h-[24px] min-w-[24px] [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-10",
        cta: "h-11 gap-2 px-6 text-md font-medium transition-[background-color,border-color,color,box-shadow,opacity,translate,scale] active:duration-[90ms] motion-safe:active:translate-y-px motion-safe:active:scale-[0.985] [@media(hover:hover)_and_(pointer:fine)]:motion-safe:hover:-translate-y-px [@media(hover:hover)_and_(pointer:fine)]:motion-safe:active:translate-y-px",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function stopActivation(event: React.MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

function Button({
  className,
  variant = "default",
  size = "default",
  render,
  loading = false,
  disabled,
  onClickCapture,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Another element to render, such as the router's link; it gets the Button's props, classes and children. */
    render?: RenderProp;
    /** Waiting for the action it started: disabled, aria-busy, and a spinner in place of the leading icon. */
    loading?: boolean;
  }) {
  // A native button is made inert by `disabled`; any other element needs it spelled out.
  const inert = loading || (render !== undefined && disabled === true);

  return renderElement(
    "button",
    {
      "data-slot": "button",
      "data-variant": variant,
      "data-size": size,
      "data-loading": loading || undefined,
      "aria-busy": loading || undefined,
      "aria-disabled": inert || undefined,
      disabled: disabled || loading || undefined,
      // Captured at the root, before the element's own handler and the browser's default, so neither runs. A native
      // button is disabled instead, and gets no handler, so a Server Component can render it loading.
      onClickCapture: render !== undefined && inert ? stopActivation : onClickCapture,
      className: cn(buttonVariants({ variant, size, className })),
      ...props,
      // Left undefined when there is nothing to show: a Button rendered on the server and handed to a trigger's `render`
      // arrives as a finished element, and children it set, even empty ones, would replace the trigger's.
      children:
        loading || children !== undefined ? (
          <>
            {loading && <Spinner />}
            {children}
          </>
        ) : undefined,
    },
    render,
  );
}

export { Button, buttonVariants };
