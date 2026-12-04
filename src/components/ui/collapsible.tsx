"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as CollapsiblePrimitive from "@ui-sdk/react/collapsible";

/**
 * A region a button shows and hides: the advanced options of a form, the quoted text of a reply, a folder group in
 * a sidebar. It has no look of its own. The trigger is whatever the page puts there (`render` with a Button), it can
 * sit anywhere inside, and the page can hold the state with `open` and `onOpenChange`.
 * That is what Disclosure cannot do: it is a native <details>, so it needs no JavaScript, but its summary row is
 * the only trigger and the browser owns its state. Use Disclosure for a list of questions on a page, Accordion for a
 * group of sections that open one at a time, and this for one region wired to the page's own state.
 * The trigger carries aria-expanded and aria-controls. The panel opens to its measured height
 * (--collapsible-panel-height) and is removed while closed, unless `keepMounted` or `hiddenUntilFound` keeps it.
 */
function Collapsible({ ...props }: React.ComponentProps<typeof CollapsiblePrimitive.Collapsible>) {
  return <CollapsiblePrimitive.Collapsible {...props} />;
}

function CollapsibleTrigger({ ...props }: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return <CollapsiblePrimitive.CollapsibleTrigger {...props} />;
}

function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsiblePanel>) {
  return (
    <CollapsiblePrimitive.CollapsiblePanel
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
