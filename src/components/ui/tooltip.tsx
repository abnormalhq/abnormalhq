"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as TooltipPrimitive from "@ui-sdk/react/tooltip";

/** Set inside a TooltipTrigger, so an IconButton or LabelTooltip within one does not add a second tooltip. */
const TooltipTriggerContext = React.createContext(false);

/** Hands the Tooltip around it its content element, so a scroll can hide it at once. */
const TooltipContentContext = React.createContext<((node: HTMLElement | null) => void) | null>(null);

/** Hands the Tooltip around it its trigger element, for a scroll to test when no event says where it opened. */
const TooltipTriggerElementContext = React.createContext<((node: HTMLElement | null) => void) | null>(null);

/** Points a ref passed to a part at its element, beside the part's own. */
function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

/**
 * How long after a scroll a hover does not open a tooltip, in milliseconds. While a list scrolls under a resting
 * pointer, the browser sends the rows it passes pointer events, and each would open its tooltip at once, since
 * another was open a moment ago.
 */
const SCROLL_QUIET = 150;

type OpenTooltip = {
  trigger: Element | null;
  content: React.RefObject<HTMLElement | null>;
  close: () => void;
  /** Opened by its owner without asking, as a play button opens its mark's tooltip on its own focus. */
  byOwner: boolean;
};

/** The tooltips a hover or a press opened, which a scroll around their trigger closes; each stays until it fades. */
const openTooltips = new Set<OpenTooltip>();
/** When a tooltip last finished closing, so a HoverTooltip opens at once just after another, as triggers do. */
let lastClosedAt = -Infinity;
const lastScroll = { at: -Infinity, scroller: null as Node | null };
const watchedDocuments = new WeakSet<Document>();

/**
 * Starts listening in a document, once: from the first Tooltip that mounts there, so focus that arrives before any
 * tooltip opens is known too.
 */
function watch(doc: Document) {
  if (watchedDocuments.has(doc)) return;
  watchedDocuments.add(doc);
  // Scroll events do not bubble; the capture phase on the document hears every scrolling box.
  doc.addEventListener("scroll", scrolled, { capture: true, passive: true });
  doc.addEventListener("focusin", focusArrived, { capture: true });
  doc.addEventListener("pointerenter", pointerArrived, { capture: true });
  doc.addEventListener("pointermove", pointerMoved, { capture: true, passive: true });
  // A wheel and a press carry the pointer's position too, before any move: a page can scroll under a pointer that has
  // not moved since it loaded.
  doc.addEventListener("pointerdown", pointerMoved, { capture: true, passive: true });
  doc.addEventListener("wheel", pointerMoved, { capture: true, passive: true });
}

/** Where the pointer last moved to, in the window's coordinates. */
const lastPointer = { x: Number.NaN, y: Number.NaN };

function pointerMoved(event: Event) {
  if (!(event instanceof MouseEvent)) return;
  lastPointer.x = event.clientX;
  lastPointer.y = event.clientY;
}

/**
 * Whether a scroll carried `node` under a pointer that stayed where it was, rather than the pointer moving onto it: the
 * browser reports both alike, but only a moving pointer arrives somewhere other than where it last moved to. A person
 * who moves onto a trigger just after a scroll still gets its tooltip. Where the pointer is not known yet, an arrival
 * just after a scroll counts as carried, as every one did before positions were compared.
 */
function carriedByScroll(event: Event | undefined, node: unknown) {
  if (!scrolledAround(node)) return false;
  if (Number.isNaN(lastPointer.x)) return true;
  return event instanceof MouseEvent && event.clientX === lastPointer.x && event.clientY === lastPointer.y;
}

/** Every mounted TooltipTrigger's element, for a scroll to turn down the hover the browser reports on it. */
const triggerElements = new WeakSet<Element>();

/**
 * A trigger a scroll carries under the resting pointer is not hovered, so UI SDK never hears that pointer. Turning the
 * hover down in onOpenChange comes too late when another tooltip is open: the next one then opens at once and closes
 * the open one before it asks, so a tooltip open on keyboard focus elsewhere would close for a hover that is turned
 * down. Heard on the way down to the trigger, before UI SDK's own listener on it.
 */
function pointerArrived(event: Event) {
  const target = event.target;
  if (target instanceof Element && triggerElements.has(target) && carriedByScroll(event, target))
    event.stopPropagation();
}

function scrolled(event: Event) {
  const target = event.target;
  const scroller = target instanceof Document ? target.documentElement : target instanceof Node ? target : null;
  if (!scroller) return;
  lastScroll.at = performance.now();
  lastScroll.scroller = scroller;
  for (const tooltip of openTooltips) {
    const trigger = tooltip.trigger;
    if (trigger && scroller.contains(trigger) && !keyboardFocused(trigger, scroller, tooltip.byOwner)) tooltip.close();
  }
}

/**
 * The element that last took focus by keyboard, read as focus arrives: a browser starts matching `:focus-visible` on a
 * button a click focused once a key such as PageDown is pressed, though the focus came from the pointer.
 */
let keyboardFocus: WeakRef<Element> | null = null;

function focusArrived(event: Event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  try {
    keyboardFocus = target.matches(":focus-visible") ? new WeakRef(target) : null;
  } catch {
    keyboardFocus = null;
  }
}

/**
 * Whether focus came by keyboard to `trigger` or inside it, or to a control around it that opened the tooltip itself,
 * and is still there. A hovered tooltip whose trigger then gets a Tab stays open without asking again, so it is still
 * registered as hovered; with focus on its trigger it stays through a scroll, as one opened by focus does. A hovered
 * tooltip inside a focused table that scrolls with the page is not one its focus opened, so it closes.
 */
function keyboardFocused(trigger: Element, scroller: Node, byOwner: boolean) {
  const focused = trigger.ownerDocument.activeElement;
  if (!focused || keyboardFocus?.deref() !== focused) return false;
  return trigger.contains(focused) || (byOwner && focusedAround(trigger, focused, scroller));
}

/**
 * Whether `focused` is a control around `trigger` that moves with it: a button that covers a whole frame and anchors
 * its controlled tooltip to the mark inside it, opening it on its own keyboard focus. Only inside the box that
 * scrolled: a focused list or dialog the box sits in, or the box itself, is not one control with a row in it.
 */
function focusedAround(trigger: Element, focused: Element, scroller: Node) {
  return focused !== scroller && focused.contains(trigger) && scroller.contains(focused);
}

/** Whether something around `node` scrolled a moment ago. */
function scrolledAround(node: unknown) {
  return (
    node instanceof Node &&
    performance.now() - lastScroll.at < SCROLL_QUIET &&
    lastScroll.scroller !== null &&
    lastScroll.scroller.contains(node)
  );
}

/**
 * Tooltip: a small ink label in both themes (the .ink values, so its text and any Kbd inside read light on dark), with
 * a soft shadow; it fades in from just below like menus. It opens after `delay` (300ms), and at once while another
 * tooltip is open or was a moment ago, with no provider around the page. It opens on hover, and on focus only when
 * the person moved focus with the keyboard, so a dialog that closes and hands focus back to its button does not pop
 * one up there. A scroll of anything around the trigger closes a tooltip a hover or a press opened, at once and
 * without fading out, and a hover does not open one while it scrolls: the content sits in the top layer and follows
 * its trigger, so it would otherwise ride out past the edge of a scrolling list beside a row the pointer has left. One
 * opened by keyboard focus stays, since focus is still on its trigger, or on a control around it that opened it.
 */
function Tooltip({
  delay = 300,
  controller,
  onOpenChange,
  onOpenChangeComplete,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Tooltip>) {
  const [ownController] = React.useState(() => TooltipPrimitive.createTooltipController());
  const active = controller ?? ownController;
  const content = React.useRef<HTMLElement | null>(null);
  const setContent = React.useCallback((node: HTMLElement | null) => {
    content.current = node;
  }, []);
  const triggerElement = React.useRef<HTMLElement | null>(null);
  const setTriggerElement = React.useCallback((node: HTMLElement | null) => {
    triggerElement.current = node;
  }, []);
  const registered = React.useRef<OpenTooltip | null>(null);
  // Why the tooltip last asked to open, until it has closed: a controlled tooltip can also open without asking, as an
  // InfoHint does on a press.
  const openReason = React.useRef<string | null>(null);
  const unregister = () => {
    if (registered.current) openTooltips.delete(registered.current);
    registered.current = null;
  };
  const register = (trigger: Element | null, byOwner = false) => {
    unregister();
    watch(trigger?.ownerDocument ?? content.current?.ownerDocument ?? document);
    const entry: OpenTooltip = {
      trigger: trigger ?? triggerElement.current,
      content,
      close: () => {
        // Hidden in the same frame, before the trigger is drawn anywhere else: a fade-out would follow it.
        content.current?.setAttribute("data-scrolled-away", "");
        if (active.isOpen()) active.close();
      },
      byOwner,
    };
    registered.current = entry;
    openTooltips.add(entry);
  };
  React.useEffect(() => {
    watch(triggerElement.current?.ownerDocument ?? document);
    return unregister;
  }, []);
  // A controlled tooltip its owner opened without asking is closed by a scroll too, unless it opened on focus.
  React.useEffect(() => {
    if (props.open && !registered.current && openReason.current !== "trigger-focus") register(null, true);
    // register reads only refs and the controller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);
  return (
    <TooltipContentContext.Provider value={setContent}>
      <TooltipTriggerElementContext.Provider value={setTriggerElement}>
        <TooltipPrimitive.Tooltip
          delay={delay}
          controller={active}
          onOpenChange={(open, details) => {
            const target = details.event?.target;
            // Turned down before the owner hears it, so a controlled tooltip does not open anyway.
            if (open && details.reason === "trigger-hover" && carriedByScroll(details.event, target))
              return details.cancel();
            onOpenChange?.(open, details);
            // A closing tooltip stays registered until it has faded out, so a scroll meanwhile hides it at once.
            if (details.canceled || !open) return;
            openReason.current = details.reason;
            if (details.reason === "trigger-focus") return unregister();
            register(target instanceof Element ? target : null);
          }}
          onOpenChangeComplete={(open) => {
            if (!open) {
              lastClosedAt = performance.now();
              unregister();
              openReason.current = null;
              // Shown again however it opens next, a controlled owner's own open included.
              content.current?.removeAttribute("data-scrolled-away");
            }
            onOpenChangeComplete?.(open);
          }}
          {...props}
        />
      </TooltipTriggerElementContext.Provider>
    </TooltipContentContext.Provider>
  );
}

function TooltipTrigger({ ref, ...props }: React.ComponentProps<typeof TooltipPrimitive.TooltipTrigger>) {
  const setTriggerElement = React.useContext(TooltipTriggerElementContext);
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (node) triggerElements.add(node);
      setTriggerElement?.(node);
      return assignRef(ref, node);
    },
    [setTriggerElement, ref],
  );
  return (
    <TooltipTriggerContext.Provider value={true}>
      <TooltipPrimitive.TooltipTrigger ref={setRef} {...props} />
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
  ref,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.TooltipContent>) {
  const setContent = React.useContext(TooltipContentContext);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      setContent?.(node);
      return assignRef(ref, node);
    },
    [setContent, ref],
  );
  return (
    <TooltipPrimitive.TooltipContent
      ref={setRef}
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
        "max-w-64 origin-(--transform-origin) ink rounded-control px-2 py-1 text-start text-xs font-medium whitespace-normal shadow-popover data-open:animate-arrive data-closed:animate-leave data-instant:animate-none data-scrolled-away:invisible data-scrolled-away:animate-none",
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

/** How long after a tooltip closes the next HoverTooltip opens without its delay, in milliseconds. */
const WARM_FOR = 400;

/** How long a HoverTooltip stays open once the pointer is off its element and its hint, in milliseconds: time to cross the gap between them. */
const HOVER_GRACE = 120;

/**
 * The HoverTooltip whose element the pointer just left while its hint was open, and until when it may be on its way to
 * that hint. Another HoverTooltip the pointer crosses meanwhile waits that long before opening, so a stacked neighbor,
 * such as the cut-off address above, does not take over the hint the pointer is heading for.
 */
const leaving = { owner: null as object | null, until: -Infinity };

/**
 * A hint over words that are already on the page, such as a number or a cut-off address in a table cell: it opens
 * while a mouse rests on the element and adds nothing else. The element is not a tooltip trigger (no button type, no
 * aria-describedby, no focus stop), since a screen reader and the keyboard reach its words themselves, and a plain
 * span or div has no name for a trigger to carry. So anything only the hint says belongs on the page as well, as
 * sr-only text beside the words. `when` is asked as the pointer arrives, and the hint opens only if it says yes, as a
 * TruncatedText does for text that was really cut. It opens after the delay, at once while another tooltip is open or
 * was a moment ago, and a scroll around the element closes it like any hovered tooltip. The pointer can move onto the
 * hint and rest there; it closes once the pointer has left both, and another HoverTooltip it crosses on the way does not
 * take over.
 */
function HoverTooltip({
  label,
  side,
  align,
  delay = 300,
  when,
  contentClassName,
  children,
}: {
  /** The hint. Nothing, an empty string or false leaves the child as it is. */
  label: React.ReactNode;
  side?: React.ComponentProps<typeof TooltipContent>["side"];
  align?: React.ComponentProps<typeof TooltipContent>["align"];
  delay?: number;
  /** Whether the hint should open for the element now. */
  when?: (element: HTMLElement) => boolean;
  contentClassName?: string;
  /** One element that takes a ref and pointer handlers, such as a span or a div. */
  children: React.ReactElement;
}) {
  children = useUnwrapped(children);
  const [controller] = React.useState(() => TooltipPrimitive.createTooltipController());
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closing = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  const stay = () => {
    if (closing.current !== null) clearTimeout(closing.current);
    closing.current = null;
    if (leaving.owner === controller) leaving.owner = null;
  };
  // The pointer may cross the gap to the hint and rest on it, to read or select it, as on a trigger's tooltip: it closes
  // only once the pointer is off both the element and the hint for a moment.
  const leave = () => {
    stop();
    stay();
    if (controller.isOpen()) {
      leaving.owner = controller;
      leaving.until = performance.now() + HOVER_GRACE;
    }
    closing.current = setTimeout(() => {
      closing.current = null;
      if (controller.isOpen()) controller.close();
    }, HOVER_GRACE);
  };
  React.useEffect(
    () => () => {
      stop();
      if (closing.current !== null) clearTimeout(closing.current);
      if (leaving.owner === controller) leaving.owner = null;
    },
    [controller],
  );
  const shown = label !== null && label !== undefined && label !== false && label !== "";
  if (!shown) return children;
  const own = children.props as {
    ref?: React.Ref<HTMLElement>;
    onPointerEnter?: React.PointerEventHandler<HTMLElement>;
    onPointerLeave?: React.PointerEventHandler<HTMLElement>;
  };
  return (
    <Tooltip controller={controller}>
      <HoverAnchor
        element={children}
        onPointerEnter={(event) => {
          own.onPointerEnter?.(event);
          const element = event.currentTarget;
          // A touch has no hover to rest; a scroll carrying rows under a resting pointer is not one either.
          if (event.pointerType === "touch" || carriedByScroll(event.nativeEvent, element)) return;
          stay();
          if (controller.isOpen()) return;
          if (when && !when(element)) return;
          stop();
          const open = () => {
            timer.current = null;
            void controller.open({ anchor: element });
          };
          // Another hint the pointer may be crossing over this element to reach keeps it until its grace has run out.
          const now = performance.now();
          const crossing =
            leaving.owner !== null && leaving.owner !== controller ? Math.max(0, leaving.until - now) : 0;
          const warm = openTooltips.size > 0 || now - lastClosedAt < WARM_FOR;
          const wait = warm ? crossing : Math.max(delay, crossing);
          if (wait === 0) open();
          else timer.current = setTimeout(open, wait);
        }}
        onPointerLeave={(event) => {
          own.onPointerLeave?.(event);
          leave();
        }}
      />
      <TooltipContent
        side={side}
        align={align}
        className={contentClassName}
        onPointerEnter={stay}
        onPointerLeave={leave}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

/** HoverTooltip's element with its handlers, handed to the Tooltip around it as the element a scroll is measured by. */
function HoverAnchor({
  element,
  onPointerEnter,
  onPointerLeave,
}: {
  element: React.ReactElement;
  onPointerEnter: React.PointerEventHandler<HTMLElement>;
  onPointerLeave: React.PointerEventHandler<HTMLElement>;
}) {
  const setTriggerElement = React.useContext(TooltipTriggerElementContext);
  const ref = (element.props as { ref?: React.Ref<HTMLElement> }).ref;
  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      setTriggerElement?.(node);
      return assignRef(ref, node);
    },
    [setTriggerElement, ref],
  );
  return React.cloneElement(element as React.ReactElement<Record<string, unknown>>, {
    ref: setRef,
    onPointerEnter,
    onPointerLeave,
  });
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

export { Tooltip, TooltipTrigger, TooltipContent, LabelTooltip, HoverTooltip };
