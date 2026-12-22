"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as TabsPrimitive from "@ui-sdk/react/tabs";

/**
 * Views of one subject that swap in place: the sections of a settings page, the folders of a mailbox. The row is a
 * hairline with the tab names on it. A 2px ink bar marks the current tab.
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
    "relative [anchor-scope:--selected-tab] data-[orientation=horizontal]:items-end data-[orientation=horizontal]:gap-1 data-[orientation=horizontal]:border-b data-[orientation=horizontal]:border-border data-[orientation=vertical]:gap-0.5 data-[orientation=vertical]:border-l data-[orientation=vertical]:border-border",
  pill: "gap-2 data-[orientation=horizontal]:items-center data-[orientation=horizontal]:py-0.5 data-[orientation=vertical]:gap-0.5",
  chip: "gap-1 data-[orientation=horizontal]:items-center data-[orientation=vertical]:gap-0.5",
};

const TABS_TRIGGER_VARIANTS = {
  // The selected tab paints its own line until the list has measured it, including before hydration.
  underline:
    "h-9 px-2.5 font-medium after:absolute data-selected:[anchor-name:--selected-tab] data-selected:after:bg-signal data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:bottom-0 data-[orientation=horizontal]:after:h-0.5 data-[orientation=vertical]:px-3.5 data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:left-0 data-[orientation=vertical]:after:w-0.5",
  // The keyboard outline sits inside the tab, so on the active pill it takes the pill's own text color: indigo on the
  // dark theme's paper pill would be 2:1.
  pill: "h-8 rounded-button px-3 font-semibold data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:text-primary-foreground data-selected:focus-visible:outline-primary-foreground",
  chip: "h-6 min-h-[24px] rounded-chip border border-input px-2 text-xs font-medium data-selected:border-transparent data-selected:bg-muted data-selected:text-foreground",
};

const MOVE_KEYS = new Set(["ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"]);

// Brings a tab the keys moved to into view without the browser's focus scroll. That scroll moves a tab in a sticky row
// back to the row's resting place, so on a long settings page scrolled down the row jumped on every arrow key. The row
// scrolls sideways just far enough to show the tab, and the page or a box around the row scrolls only when the row is out
// of sight: outside the window, or outside a scrolling box around it, such as a drawer's body under its fixed header.
function reveal(list: HTMLElement, tab: HTMLElement) {
  const view = list.ownerDocument.defaultView;
  // The row, or the strip it sits in, such as a ScrollArea's viewport.
  let strip: HTMLElement | null = list;
  while (strip && !(strip.scrollWidth > strip.clientWidth && view?.getComputedStyle(strip).overflowX !== "visible")) {
    strip = strip.parentElement;
  }
  const { left, right, top, bottom } = tab.getBoundingClientRect();
  if (strip && strip !== list.ownerDocument.scrollingElement) {
    const row = strip.getBoundingClientRect();
    if (left < row.left) strip.scrollLeft -= row.left - left;
    else if (right > row.right) strip.scrollLeft += right - row.right;
  }
  let shownTop = 0;
  let shownBottom = view?.innerHeight ?? 0;
  for (let box = list.parentElement; box && box !== list.ownerDocument.scrollingElement; box = box.parentElement) {
    if (box.scrollHeight <= box.clientHeight || view?.getComputedStyle(box).overflowY === "visible") continue;
    const shown = box.getBoundingClientRect();
    shownTop = Math.max(shownTop, shown.top + box.clientTop);
    shownBottom = Math.min(shownBottom, shown.top + box.clientTop + box.clientHeight);
  }
  if (top < shownTop || bottom > shownBottom) tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
}

// UI SDK moves the focus between tabs with a plain focus(), as the key is handled, or a moment later for a tab that is
// not ready. For that while, each tab of the list focuses without scrolling and is then brought into view by reveal().
function focusWithoutScroll(list: HTMLElement) {
  const held = [...list.querySelectorAll<HTMLElement>('[role="tab"]')].map((tab) => {
    const focus = (options?: FocusOptions) => {
      HTMLElement.prototype.focus.call(tab, { ...options, preventScroll: true });
      if (tab.ownerDocument.activeElement === tab) reveal(list, tab);
    };
    tab.focus = focus;
    return [tab, focus] as const;
  });
  setTimeout(() => {
    // A later key holds the tabs for its own while.
    for (const [tab, focus] of held) if (tab.focus === focus) delete (tab as { focus?: unknown }).focus;
  }, 100);
}

/** The row scrolls sideways when the tabs do not fit, without a scrollbar of its own: arrow keys bring a tab into view. */
function TabsList({
  className,
  variant = "underline",
  onKeyDownCapture,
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
      // In the capture phase, so the tabs focus without scrolling before UI SDK handles the key on the tab.
      onKeyDownCapture={(event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDownCapture?.(event);
        const list = event.currentTarget;
        if (event.defaultPrevented || !MOVE_KEYS.has(event.key)) return;
        // A vertical list scrolls down to its tab on purpose.
        if (list.getAttribute("data-orientation") === "vertical") return;
        focusWithoutScroll(list);
      }}
      {...props}
    >
      <TabsListContext.Provider value={variant}>{children}</TabsListContext.Provider>
      {variant === "underline" && (
        <TabsPrimitive.TabsIndicator
          aria-hidden="true"
          // A responsive gap can move the tab without resizing it or its list. Follow the tab itself where
          // anchors can be scoped to one list, and use UI SDK's measured position elsewhere.
          className={cn(
            "pointer-events-none absolute hidden bg-signal transition-[left,top,width,height] duration-200 ease-settle data-[activation-direction=none]:transition-none data-visible:block",
            "data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-(--active-tab-left) data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-(--active-tab-width) data-[orientation=horizontal]:supports-[anchor-scope:--selected-tab]:left-[anchor(--selected-tab_left)]",
            "data-[orientation=vertical]:top-(--active-tab-top) data-[orientation=vertical]:left-0 data-[orientation=vertical]:h-(--active-tab-height) data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:supports-[anchor-scope:--selected-tab]:top-[anchor(--selected-tab_top)]",
          )}
        />
      )}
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
