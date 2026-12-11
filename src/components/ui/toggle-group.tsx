"use client";

import * as React from "react";
import type { VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive, ToggleGroup as ToggleGroupPrimitive } from "@ui-sdk/react/toggle";
import { cn } from "~/lib/utils";
import { toggleVariants } from "~/components/ui/toggle";

/** The variant and size set on the group, so every item matches without repeating them. */
const ToggleGroupContext = React.createContext<VariantProps<typeof toggleVariants>>({});

/**
 * Toggles grouped into one control: one pressed at a time (such as a view switcher; `deselectable={false}` keeps one
 * pressed) or several with `multiple` (such as text styles). The value is always the list of pressed items' values. `outline` is a segmented control: a sunken track at the control height
 * with the pressed segment raised on it (`--segment`: white in light, a lighter step in dark, so it reads as raised in a
 * dialog too).
 */
function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: Omit<React.ComponentProps<typeof ToggleGroupPrimitive>, "children"> & {
  children?: React.ReactNode;
} & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "flex w-fit items-center gap-0.5 rounded-button data-[variant=outline]:bg-control data-[variant=outline]:p-0.5",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & VariantProps<typeof toggleVariants>) {
  const group = React.useContext(ToggleGroupContext);
  const resolved = { variant: group.variant ?? variant, size: group.size ?? size };
  return (
    <TogglePrimitive
      data-name="toggle-group-item"
      data-variant={resolved.variant}
      data-size={resolved.size}
      className={cn(
        toggleVariants(resolved),
        // Items share the group's width equally, but never shrink below their label: a fitted group gives each its own
        // width, and a full-width group equal parts. With min-w-0, a fitted group split into equal thirds that cramped a
        // long label and padded a short one.
        "min-w-max flex-1 focus-visible:z-raised",
        // Plain items are pills of their own, 2px apart: joined squared where they met, a pressed pill and a hovered one
        // beside it read as one shape with a flat edge. One corner class, so a page's own rounded-* replaces it whole. In
        // the outline track each item is a segment 4px shorter than the size, so the track keeps the control height, and
        // the pressed one is raised on it. Picked here rather than with
        // data-variant selectors, so that a page's own corners or pressed surface on an item still win over these.
        // The pressed surface falls back to the popover color for a project whose theme predates --segment.
        resolved.variant === "outline"
          ? "rounded-button border-0 bg-transparent hover:bg-transparent active:bg-control data-[size=default]:h-7 data-[size=lg]:h-9 data-[size=sm]:h-6 data-[size=sm]:min-h-[24px] data-pressed:bg-[color:var(--segment,var(--popover))] data-pressed:shadow-control data-pressed:hover:bg-[color:var(--segment,var(--popover))] data-pressed:active:shadow-none"
          : "rounded-button",
        className,
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

export { ToggleGroup, ToggleGroupItem };
