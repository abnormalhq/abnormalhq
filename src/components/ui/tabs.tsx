"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as TabsPrimitive from "@ui-sdk/react/tabs";

/**
 * Views of one subject that swap in place: the sections of a settings page, the folders of a mailbox. The row is a
 * hairline with the tab names on it, and the current one is marked by a 2px bar in the signal color (ink in light,
 * yellow in dark and in the ink shell), so the mark stays visible on any surface.
 * Arrow keys move between tabs and Home and End jump to the ends; a tab opens as it takes focus. Pass
 * activation="manual" when showing a panel costs a request, so it opens on Enter or Space instead. Give each tab and
 * its panel the same `value`.
 * Name the list with aria-label or aria-labelledby. For pages with their own URLs use links (NavTabs), not tabs.
 * `variant="pill"` on the list draws the tabs as pills with the current one in ink, without the hairline:
 * the sections of a settings panel, or tabs inside a card, where a line under them would be one line too many.
 * `variant="chip"` draws small 24px outlined chips with the current one filled gray: the quick filters above a list
 * (All, Unread, Starred), where the tabs narrow the same list rather than swap a section.
 */
function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Tabs>) {
  return (
    <TabsPrimitive.Tabs
      className={cn("flex min-w-0 flex-col gap-4 data-[orientation=vertical]:flex-row", className)}
      {...props}
    />
  );
}

type TabsVariant = "underline" | "pill" | "chip";

/** What the list sets for its triggers: the look, so every trigger matches without repeating it. */
const TabsListContext = React.createContext<TabsVariant>("underline");

const TABS_LIST_VARIANTS = {
  underline:
    "data-[orientation=horizontal]:items-end data-[orientation=horizontal]:gap-1 data-[orientation=horizontal]:border-b data-[orientation=horizontal]:border-border data-[orientation=vertical]:gap-0.5 data-[orientation=vertical]:border-l data-[orientation=vertical]:border-border",
  pill: "gap-2 data-[orientation=horizontal]:items-center data-[orientation=horizontal]:py-0.5 data-[orientation=vertical]:gap-0.5",
  chip: "gap-1 data-[orientation=horizontal]:items-center data-[orientation=vertical]:gap-0.5",
};

const TABS_TRIGGER_VARIANTS = {
  // The bar is the trigger's own edge laid over the list's hairline, so nothing moves when the tab changes.
  underline:
    "h-9 px-2.5 font-medium after:absolute after:bg-signal after:opacity-0 after:transition-opacity after:duration-100 data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:bottom-0 data-[orientation=horizontal]:after:h-0.5 data-[orientation=vertical]:px-3.5 data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:left-0 data-[orientation=vertical]:after:w-0.5 data-selected:after:opacity-100",
  // The keyboard outline sits inside the tab, so on the active pill it takes the pill's own text color: indigo on the
  // dark theme's paper pill would be 2:1.
  pill: "h-8 rounded-control px-3 font-semibold data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:text-primary-foreground data-selected:focus-visible:outline-primary-foreground",
  chip: "h-6 min-h-[24px] rounded-chip border border-input px-2 text-xs font-medium data-selected:border-transparent data-selected:bg-secondary data-selected:text-foreground",
};

/** The row scrolls sideways when the tabs do not fit, without a scrollbar of its own: arrow keys bring a tab into view. */
function TabsList({
  className,
  variant = "underline",
  children,
  ...props
}: Omit<React.ComponentProps<typeof TabsPrimitive.TabsList>, "children"> & {
  children?: React.ReactNode;
  /** `underline` (a hairline with the signal bar), `pill` (highlighted pills) or `chip` (small outlined filters). */
  variant?: TabsVariant;
}) {
  return (
    <TabsPrimitive.TabsList
      data-variant={variant}
      className={cn(
        "flex min-w-0 shrink-0 [scrollbar-width:none] data-[orientation=horizontal]:overflow-x-auto data-[orientation=vertical]:flex-col",
        TABS_LIST_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      <TabsListContext.Provider value={variant}>{children}</TabsListContext.Provider>
    </TabsPrimitive.TabsList>
  );
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.TabsTab>) {
  const variant = React.useContext(TabsListContext);
  return (
    <TabsPrimitive.TabsTab
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center gap-1.5 text-base whitespace-nowrap text-muted-foreground transition-colors duration-100 select-none hover:text-foreground focus-visible:-outline-offset-2 data-disabled:pointer-events-none data-disabled:opacity-50 data-[orientation=vertical]:justify-start data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        TABS_TRIGGER_VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}

/** A panel is a tab stop itself, so a keyboard user reaches text that has no control in it. */
function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.TabsPanel>) {
  return <TabsPrimitive.TabsPanel className={cn("min-w-0 flex-1", className)} {...props} />;
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
