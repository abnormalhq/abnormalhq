"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as TooltipPrimitive from "@ui-sdk/react/tooltip";

/** Set inside a TooltipTrigger, so an IconButton or LabelTooltip within one does not add a second tooltip. */
const TooltipTriggerContext = React.createContext(false);

/**
 * Tooltip: a small ink label in both themes (the .ink values, so its text and any Kbd inside read light on dark), with
 * a soft shadow; it fades in from just below like menus. It opens after `delay` (300ms), and at once while another
 * tooltip is open or was a moment ago, with no provider around the page. It opens on hover, and on focus only when
 * the person moved focus with the keyboard, so a dialog that closes and hands focus back to its button does not pop
 * one up there.
 */
function Tooltip({ delay = 300, ...props }: React.ComponentProps<typeof TooltipPrimitive.Tooltip>) {
  return <TooltipPrimitive.Tooltip delay={delay} {...props} />;
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.TooltipTrigger>) {
  return (
    <TooltipTriggerContext.Provider value={true}>
      <TooltipPrimitive.TooltipTrigger {...props} />
    </TooltipTriggerContext.Provider>
  );
}

/**
 * The content sits in the browser's top layer, so no scrolling box, sticky bar, sibling or modal dialog covers or clips
 * it, and it works in full screen. It opens on `side` (top by default) and moves out of the way by itself: to the
 * opposite side when there is no room, and along the edge so it stays `collisionPadding` (8px) inside the window.
 * It renders in place, so a click on it would also reach whatever its trigger sits in, such as a clickable row; it
 * stops at the tooltip. For the same reason a trigger cannot be a table row or cell, where nothing but cells and rows
 * may sit beside it: put the tooltip on what the cell holds.
 */
function TooltipContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  onClick,
  render = <span />,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.TooltipContent>) {
  return (
    <TooltipPrimitive.TooltipContent
      // A span, not a div: the content renders in place beside its trigger, and a trigger often sits in a paragraph,
      // a label or a button, where a div is not allowed and a server-rendered page would not hydrate. The top layer
      // places it as a block all the same.
      render={render}
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      onClick={(event: React.MouseEvent<HTMLDivElement>) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      className={cn(
        "max-w-64 origin-(--transform-origin) ink rounded-control px-2 py-1 text-xs font-medium shadow-popover data-open:animate-arrive data-closed:animate-leave data-instant:animate-none",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The element itself when it comes as a lazy reference, as a server component's child of a client component does:
 * that reference has no props to read until it is unwrapped.
 */
function useUnwrapped(child: React.ReactElement): React.ReactElement {
  let current = child;
  // A payload can resolve to another lazy reference, so this goes on until it reaches the element.
  for (;;) {
    const lazy = current as unknown as { $$typeof?: symbol; _payload?: PromiseLike<React.ReactElement> };
    if (lazy?.$$typeof !== Symbol.for("react.lazy") || typeof lazy._payload?.then !== "function") return current;
    current = React.use(lazy._payload as Promise<React.ReactElement>);
  }
}

/**
 * A tooltip around one element, in one line: `<LabelTooltip label="Archive (E)"><button …/></LabelTooltip>`. It is
 * what IconButton uses for its label, and the way to give a hint to any other element that would have used the
 * browser's title. With no label, or inside a TooltipTrigger that already gives one, it renders the child alone.
 * The tooltip describes the child (aria-describedby) unless its label is the child's aria-label word for word, when it
 * names it instead, so a screen reader does not read the same words twice; `describe` decides it either way.
 * A child with `disabled` gets no pointer events, so the tooltip then listens on an inline box around it, and still
 * says, say, why it is disabled; the child itself is described by the same words.
 * Props it does not take itself, such as the handlers and ref a menu or popover trigger passes through `render`, go
 * on to the child, so it can stand for the child inside another trigger.
 */
function LabelTooltip({
  label,
  side,
  align,
  describe,
  children,
  ...forwarded
}: Omit<React.ComponentProps<"button">, "children"> & {
  /** The hint. Nothing, an empty string or false leaves the child as it is. */
  label: React.ReactNode;
  side?: React.ComponentProps<typeof TooltipContent>["side"];
  align?: React.ComponentProps<typeof TooltipContent>["align"];
  /** Point the child's aria-describedby at the tooltip. By default only when the label is not the child's aria-label. */
  describe?: boolean;
  /** One element that takes a ref and pointer and focus handlers, such as a button, a link or a span. */
  children: React.ReactElement;
}) {
  const nested = React.useContext(TooltipTriggerContext);
  children = useUnwrapped(children);
  const hintId = React.useId();
  const shown = !nested && label !== null && label !== undefined && label !== false && label !== "";
  const props = (children.props ?? {}) as { "aria-label"?: unknown; disabled?: unknown };
  const forwardedChild = Object.keys(forwarded).length > 0 ? React.cloneElement(children, forwarded) : children;
  if (!shown) return forwardedChild;
  const repeatsName = label === props["aria-label"];
  const describes = describe ?? !repeatsName;
  const disabled = props.disabled === true;
  return (
    <Tooltip type={describes ? "description" : "label"}>
      {disabled ? (
        // A disabled button gets no pointer events, so the hint (often why it is disabled) listens on a box around it,
        // and the button points at the hint's words itself, since a screen reader reaches the button, not the box.
        <TooltipTrigger
          render={
            <span
              data-slot="tooltip-disabled-trigger"
              className="inline-flex max-w-full"
              // The box is not focusable and has no role, so the words point from the button instead.
              {...({ "aria-describedby": null, "aria-labelledby": null } as object)}
            />
          }
        >
          {describes ? React.cloneElement(forwardedChild, { "aria-describedby": hintId } as object) : forwardedChild}
        </TooltipTrigger>
      ) : (
        <TooltipTrigger render={forwardedChild} />
      )}
      <TooltipContent side={side} align={align} className="whitespace-pre-line">
        <span id={hintId}>{label}</span>
      </TooltipContent>
    </Tooltip>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, LabelTooltip };
