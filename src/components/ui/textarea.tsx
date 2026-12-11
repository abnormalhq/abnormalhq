import * as React from "react";
import { cn } from "~/lib/utils";

/** Multi-line input: the same border, radius and hover / invalid states as Input, resizable vertically by default. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full min-w-0 rounded-control border border-input bg-popover px-3 py-2 text-base leading-relaxed text-foreground caret-ring transition-[border-color] duration-150 ease-settle placeholder:text-muted-foreground enabled:not-aria-invalid:hover:border-input-hover focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:caret-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
