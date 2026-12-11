"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as MenuPrimitive from "@ui-sdk/react/menu";
import { CheckIcon, ChevronRightIcon } from "lucide-react";

/**
 * Menu: a separate paper-like popover with a soft shadow and 4px of padding; rows are 28px of 13px text with a 4px
 * radius that nests inside the popover's corner, filled on keyboard focus and hover (data-highlighted). Shortcuts sit
 * at the right in the mono face. It opens in the browser's top layer, so it needs no portal; submenus open beside it
 * there too.
 */
function DropdownMenu({ ...props }: React.ComponentProps<typeof MenuPrimitive.Menu>) {
  return <MenuPrimitive.Menu {...props} />;
}

function DropdownMenuTrigger({ ...props }: React.ComponentProps<typeof MenuPrimitive.MenuTrigger>) {
  return <MenuPrimitive.MenuTrigger {...props} />;
}

const contentClassName =
  "max-h-(--available-height) min-w-40 origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-mark border border-border bg-popover p-1 text-start font-normal whitespace-normal text-popover-foreground shadow-popover data-open:animate-arrive data-closed:animate-leave data-closed:overflow-hidden";

function DropdownMenuContent({
  className,
  align = "start",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuContent>) {
  return (
    <MenuPrimitive.MenuContent
      sideOffset={sideOffset}
      align={align}
      className={cn(contentClassName, className)}
      {...props}
    />
  );
}

function DropdownMenuGroup({ ...props }: React.ComponentProps<typeof MenuPrimitive.MenuGroup>) {
  return <MenuPrimitive.MenuGroup {...props} />;
}

const itemClassName =
  "relative flex cursor-default items-center gap-2 min-h-7 rounded-chip px-2 py-1 text-sm outline-hidden select-none active:bg-selected data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:active:bg-selected data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 pointer-coarse:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5";

/**
 * One command. `variant="destructive"` colors it red for what cannot be undone; `onSelect` runs it, and calling
 * `event.preventDefault()` there keeps the menu open. A Promise returned from it keeps the item busy until it settles.
 */
function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuItem> & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <MenuPrimitive.MenuItem
      data-inset={inset}
      data-variant={variant}
      destructive={variant === "destructive" || undefined}
      className={cn(
        "group/dropdown-menu-item",
        itemClassName,
        "data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10 data-[variant=destructive]:data-highlighted:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A setting turned on and off from the menu. `value` names it in the menu's own onCheckedChange; it defaults to an id.
 * Choosing it closes the menu, as every other item does; `closeOnSelect={false}` keeps the menu open to set several.
 */
function DropdownMenuCheckboxItem({
  className,
  children,
  inset,
  value,
  closeOnSelect = true,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>, "value" | "children"> & {
  children?: React.ReactNode;
  inset?: boolean;
  value?: string;
}) {
  const id = React.useId();
  return (
    <MenuPrimitive.MenuCheckboxItem
      value={value ?? id}
      closeOnSelect={closeOnSelect}
      data-inset={inset}
      className={cn(itemClassName, "pr-8", className)}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <MenuPrimitive.MenuItemIndicator>
          <CheckIcon />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {children}
    </MenuPrimitive.MenuCheckboxItem>
  );
}

function DropdownMenuRadioGroup({ ...props }: React.ComponentProps<typeof MenuPrimitive.MenuRadioGroup>) {
  return <MenuPrimitive.MenuRadioGroup {...props} />;
}

/** One choice of a radio group. Choosing it closes the menu, as every other item does, unless `closeOnSelect={false}`. */
function DropdownMenuRadioItem({
  className,
  children,
  inset,
  closeOnSelect = true,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuRadioItem>, "children"> & {
  children?: React.ReactNode;
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.MenuRadioItem
      data-inset={inset}
      closeOnSelect={closeOnSelect}
      className={cn(itemClassName, "pr-8", className)}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex items-center justify-center">
        <MenuPrimitive.MenuItemIndicator>
          <CheckIcon />
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {children}
    </MenuPrimitive.MenuRadioItem>
  );
}

/** A group's name: it goes inside a Group or RadioGroup, which it names for a screen reader. */
function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.MenuGroupLabel> & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.MenuGroupLabel
      data-inset={inset}
      className={cn("px-2 pt-1.5 pb-1 text-2xs font-medium text-muted-foreground data-inset:pl-8", className)}
      {...props}
    />
  );
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.MenuSeparator>) {
  return <MenuPrimitive.MenuSeparator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto font-mono text-2xs tracking-wide text-muted-foreground group-data-highlighted/dropdown-menu-item:text-accent-foreground",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuSub({ ...props }: React.ComponentProps<typeof MenuPrimitive.MenuSub>) {
  return <MenuPrimitive.MenuSub {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: Omit<React.ComponentProps<typeof MenuPrimitive.MenuSubTrigger>, "children"> & {
  children?: React.ReactNode;
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.MenuSubTrigger
      data-inset={inset}
      className={cn(itemClassName, "data-open:bg-accent data-open:text-accent-foreground", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto rtl:-scale-x-100" />
    </MenuPrimitive.MenuSubTrigger>
  );
}

function DropdownMenuSubContent({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.MenuSubContent>) {
  return <MenuPrimitive.MenuSubContent className={cn(contentClassName, "min-w-32", className)} {...props} />;
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
