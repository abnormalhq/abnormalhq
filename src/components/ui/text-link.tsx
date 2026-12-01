import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "~/lib/utils";

/**
 * A link in the text color with one underline look on every page: it rests on a faint 1px line and an ink line draws
 * under it on hover (link-draw), and a trailing arrow steps 3px toward where it leads.
 * `default` stands on its own line (a "Compare plans" under a lead) at weight 500. `inline` is the link inside a
 * sentence ("Remembered it? Sign in"): it keeps the size and weight of the text around it.
 */
const textLinkVariants = cva(
  "link-draw cursor-pointer text-foreground [&_svg]:transition-transform [&_svg]:duration-150 motion-safe:hover:[&>svg:last-child]:translate-x-[3px]",
  {
    variants: {
      variant: {
        default: "inline-flex w-fit items-center gap-2 text-md/[1.6] font-medium",
        inline: "[&_svg]:inline [&_svg]:align-[-0.125em]",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function TextLink({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"a"> & VariantProps<typeof textLinkVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="text-link"
      data-variant={variant}
      className={cn(textLinkVariants({ variant }), className)}
      {...props}
    />
  );
}

export { TextLink, textLinkVariants };
