import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cn } from "~/lib/utils";

/**
 * An indigo link with an underline that darkens on hover and focus.
 * `default` stands on its own line (a "Compare plans" under a lead) at weight 500. `inline` is the link inside a
 * sentence ("Remembered it? Sign in"): it keeps the size and weight of the text around it.
 */
const textLinkVariants = cva("link-draw cursor-pointer text-indigo", {
  variants: {
    variant: {
      default: "inline-flex w-fit items-center gap-2 text-md/[1.6] font-medium",
      inline: "[&_svg]:inline [&_svg]:align-[-0.125em]",
    },
  },
  defaultVariants: { variant: "default" },
});

function TextLink({
  className,
  variant = "default",
  render,
  ...props
}: React.ComponentProps<"a"> & VariantProps<typeof textLinkVariants> & { render?: RenderProp }) {
  return renderElement(
    "a",
    {
      "data-slot": "text-link",
      "data-variant": variant,
      className: cn(textLinkVariants({ variant }), className),
      ...props,
    },
    render,
  );
}

export { TextLink, textLinkVariants };
