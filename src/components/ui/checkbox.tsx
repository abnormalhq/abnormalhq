"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as CheckboxPrimitive from "@ui-sdk/react/checkbox";
import { CheckIcon, MinusIcon } from "lucide-react";

/**
 * A 16px square with 4px radius; when checked it fills with text and a check in the bg color: quiet, no brand color.
 * `checked="indeterminate"` fills it the same way with a minus. With a `name` it submits like a native checkbox, and a
 * form reset returns it to `defaultChecked`. Space checks it; Enter does nothing, so a press meant for the box never
 * submits the form around it.
 */
function Checkbox({ className, onKeyDown, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Checkbox>) {
  return (
    <CheckboxPrimitive.Checkbox
      // UI SDK copies the native checkbox, where Enter submits the form: on a settings form that saves at once, a person
      // who pressed Enter to tick a box saved the old value instead. A handler of ours that prevents the default skips
      // the part's own.
      onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (event.key === "Enter") event.preventDefault();
      }}
      className={cn(
        "group/checkbox peer relative flex size-4 shrink-0 items-center justify-center rounded-chip border border-muted-foreground/70 bg-popover transition-[background-color,border-color] duration-100 ease-settle after:absolute after:-inset-x-3 after:-inset-y-2 enabled:hover:border-foreground enabled:active:data-unchecked:bg-selected data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive data-checked:border-foreground data-checked:bg-foreground data-checked:text-background data-indeterminate:border-foreground data-indeterminate:bg-foreground data-indeterminate:text-background",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.CheckboxIndicator className="grid place-content-center text-current [clip-path:inset(0)] transition-[clip-path,opacity] duration-150 ease-settle data-ending-style:opacity-0 data-ending-style:duration-75 motion-safe:data-starting-style:[clip-path:inset(0_100%_0_0)] [&>svg]:size-3">
        <CheckIcon strokeWidth={2.5} className="group-data-indeterminate/checkbox:hidden" />
        <MinusIcon strokeWidth={2.5} className="hidden group-data-indeterminate/checkbox:block" />
      </CheckboxPrimitive.CheckboxIndicator>
    </CheckboxPrimitive.Checkbox>
  );
}

export { Checkbox };
