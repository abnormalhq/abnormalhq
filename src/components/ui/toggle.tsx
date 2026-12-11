import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive } from "@ui-sdk/react/toggle";
import { cn } from "~/lib/utils";

/**
 * A button that stays pressed: bold in an editor, a filter that is on. Off, it looks like a ghost button; on, it
 * takes the selected tint, the surface of a selected row, so the pressed state reads as a selection.
 * `outline` gives it the input border, for a toggle standing alone in a toolbar of outline buttons. Pressed, that border
 * takes the text color: the selected tint is about as dark as the outline's own surface, so on its own it barely showed.
 */
const toggleVariants = cva(
  "tap-target relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-button border border-transparent font-medium whitespace-nowrap text-muted-foreground transition-[background-color,border-color,color,box-shadow] duration-150 ease-settle select-none hover:bg-control hover:text-foreground active:bg-selected active:text-foreground active:duration-75 data-disabled:pointer-events-none data-disabled:opacity-50 aria-invalid:border-destructive data-pressed:bg-selected data-pressed:text-foreground data-pressed:hover:bg-selected [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "",
        outline: "border-input bg-control data-pressed:border-foreground",
      },
      size: {
        default: "h-8 min-w-8 px-2.5 text-base",
        sm: "h-7 min-w-7 px-2 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 min-w-10 px-3.5 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-variant={variant}
      data-size={size}
      className={cn(toggleVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
