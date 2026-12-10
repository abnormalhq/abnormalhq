import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

/** A small ring that spins in the current text color, for buttons and rows that are waiting. */
function Spinner({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="spinner"
      aria-hidden="true"
      className={cn(
        "inline-block size-3.5 shrink-0 animate-spin rounded-full border-[1.5px] border-current/30 border-t-current [animation-duration:0.8s]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * What a list, a panel, a dialog or a page shows while its content is on the way: the spinner and one short line
 * ("Loading mailboxes…"), centered in the space the content will take, so a wait reads in the same place wherever it
 * happens instead of hanging at a top-left corner. `default` stands in for a whole region: the ring above the line,
 * centered both ways, growing into a flex column (`flex-1`) with a floor of room so a short region still looks
 * deliberate. `compact` is one centered row for a small space, such as a popover's list, a card's body or a section
 * among others. The words come in as children; the block is a polite live region, so a screen reader hears them once.
 * It fades in after a short pause, so a fast answer replaces it before it shows and the page does not flash. A button
 * that is waiting keeps its own Spinner (Button's `loading`), and a skeleton is the better stand-in where the content's
 * shape is known.
 */
const loadingStateVariants = cva(
  "flex min-w-0 animate-fade-in items-center justify-center text-center text-sm text-pretty text-muted-foreground [animation-delay:200ms]",
  {
    variants: {
      variant: {
        default: "min-h-40 flex-1 flex-col gap-3 px-6 py-10 *:data-[slot=spinner]:size-5",
        compact: "gap-2 px-4 py-6 *:data-[slot=spinner]:size-4",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function LoadingState({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof loadingStateVariants> & { children: React.ReactNode }) {
  return (
    <div
      data-slot="loading-state"
      data-variant={variant}
      role="status"
      aria-live="polite"
      className={cn(loadingStateVariants({ variant }), className)}
      {...props}
    >
      <Spinner />
      <span className="min-w-0">{children}</span>
    </div>
  );
}

export { Spinner, LoadingState, loadingStateVariants };
