"use client";

import * as React from "react";
import { position } from "@ui-sdk/core";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { LabelTooltip } from "~/components/ui/tooltip";

type Feedback = "idle" | "copied" | "failed";

/** The gap between the button's edge and the bubble. */
const BUBBLE_GAP = 6;

/**
 * Copies a value and shows how it went. The icon turns into a check or a cross for 1.5 seconds, and an icon-only
 * button also pops a small bubble, since it has no text to change. The bubble opens in the browser's top layer above the
 * button, or below it when there is no room, so a clipping container (a scrolling table) cannot cut it off and a dialog,
 * popover or floating window the button sits in cannot cover it. It stays on the button while that moves, such as when
 * the window it sits in is dragged or its list scrolls.
 * The button keeps its name throughout; a status region announces the outcome once, so a screen reader does not
 * hear it a second time as a name change. With children it is a text button ("Copy address") and shows no bubble.
 * Without `write` it uses the Clipboard API, and where there is none (a page served over plain HTTP, such as an
 * internal address) or it refuses, the older way: the text is selected in a hidden textarea next to the button and
 * copied with execCommand, then the focus goes back to the button. `write` replaces both; it throws to fail.
 * `onCopied` and `onCopyFailed` hear the outcome, for a page that also says it in a sentence of its own.
 * Without `text` it copies the code shown next to it: the text of the first <code> (else <pre>) in the button's parent, read when
 * pressed, with line breaks kept. A code block rendered on the server then sends its source once, as the highlighted markup,
 * instead of a second time as a prop of this button.
 */
/** Text as it reads on screen: a <br> (how highlighters often end a line) counts as a line break, which textContent drops. */
function readText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? "";
  if (node.nodeName === "BR") return "\n";
  return Array.from(node.childNodes, readText).join("");
}

/** The code beside the button: the first <code>, else <pre>, in its parent. Throws when there is none, which shows as a failed copy. */
function adjacentCode(button: HTMLElement): string {
  const code = button.parentElement?.querySelector("code") ?? button.parentElement?.querySelector("pre");
  if (!code) throw new Error("No code next to the copy button");
  return readText(code);
}

/**
 * Copies with execCommand, for a page without the Clipboard API. The textarea goes next to the button rather than at
 * the end of the body, so a dialog's focus trap lets the selection happen; it is gone before the next frame.
 */
function copyBySelection(text: string, button: HTMLElement) {
  // Deprecated, but the only way to copy on a page served over plain HTTP.
  // oxlint-disable-next-line typescript/no-deprecated
  if (typeof document.execCommand !== "function") return false;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.tabIndex = -1;
  area.className = "fixed top-0 left-0 size-px border-0 p-0 opacity-0";
  (button.parentElement ?? document.body).appendChild(area);
  area.focus({ preventScroll: true });
  area.select();
  area.setSelectionRange(0, text.length);
  try {
    // oxlint-disable-next-line typescript/no-deprecated
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
    button.focus({ preventScroll: true });
  }
}

async function copyText(text: string, button: HTMLElement) {
  if (navigator.clipboard && window.isSecureContext !== false) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Refused, such as without permission or focus: the selection may still work.
    }
  }
  if (!copyBySelection(text, button)) throw new Error("Copy failed");
}

function CopyButton({
  text,
  label,
  copiedLabel,
  failedLabel,
  write,
  onCopied,
  onCopyFailed,
  children,
  variant = "ghost",
  size,
  className,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "render" | "loading"> & {
  /** What is copied; leave it out to copy the <code> or <pre> beside the button. */
  text?: string;
  /** The button's accessible name, such as "Copy address"; its tooltip too when it shows only the icon. */
  label: string;
  /** Announced and shown after a copy, such as "Copied". */
  copiedLabel: string;
  /** Announced and shown when the clipboard refused, such as "Copy failed". */
  failedLabel: string;
  /** How to copy, instead of navigator.clipboard; reject or throw when it could not. */
  write?: (text: string) => void | Promise<void>;
  /** After a copy went through, with the text copied: for a page that also says so in its own words. */
  onCopied?: (text: string) => void;
  /** After a copy failed, with what went wrong. */
  onCopyFailed?: (error: unknown) => void;
}) {
  const [feedback, setFeedback] = React.useState<Feedback>("idle");
  // Counts presses, so each copy shows the bubble again; the button pressed is the one it points at.
  const [presses, setPresses] = React.useState(0);
  const pressed = React.useRef<HTMLButtonElement>(null);
  const reset = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const bubble = React.useRef<HTMLSpanElement>(null);
  const mounted = React.useRef(false);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(reset.current);
    };
  }, []);

  const show = (next: Feedback) => {
    // writeText can settle after the button has gone, such as on a page change.
    if (!mounted.current) return;
    setFeedback(next);
    clearTimeout(reset.current);
    reset.current = setTimeout(() => setFeedback("idle"), 1500);
  };

  const bubbleShown = feedback !== "idle";
  React.useLayoutEffect(() => {
    const element = bubble.current;
    const button = pressed.current;
    if (!element || !button) return;
    // Each copy shows it again, so it goes above whatever rose since the last one: a mail window raised by this very
    // press, a dialog or a popover opened in between. The top layer stacks in the order things were shown. Without the
    // Popover API (a test DOM) the bubble stays in the page, placed the same way.
    if (typeof element.showPopover === "function") {
      if (element.matches(":popover-open")) element.hidePopover();
      element.showPopover();
    }
    // UI SDK's placement, as for a tooltip: anchored to the button, so the bubble moves with it, and turned below it
    // where the top of the window leaves no room.
    return position(button, element, { side: "top", align: "center", sideOffset: BUBBLE_GAP });
  }, [bubbleShown, presses]);

  const Icon = feedback === "copied" ? CheckIcon : feedback === "failed" ? XIcon : CopyIcon;
  const outcome = feedback === "copied" ? copiedLabel : feedback === "failed" ? failedLabel : "";
  const iconOnly = children === undefined || children === null || children === false;

  // Copies the text (or the code beside the button) and shows how that went. A failed copy is shown on the button, so this
  // only rejects when onCopied or onCopyFailed throws, which then surfaces as an unhandled rejection, as it did before.
  const copyFrom = async (button: HTMLButtonElement) => {
    try {
      const value = text ?? adjacentCode(button);
      if (write) await write(value);
      else await copyText(value, button);
      // A copy that settles after the button has gone tells nobody, as it shows nothing.
      if (!mounted.current) return;
      show("copied");
      onCopied?.(value);
    } catch (error) {
      if (!mounted.current) return;
      show("failed");
      onCopyFailed?.(error);
    }
  };

  return (
    <>
      <LabelTooltip label={iconOnly ? label : undefined}>
        <Button
          type="button"
          variant={variant}
          size={size ?? (iconOnly ? "icon-xs" : "xs")}
          aria-label={iconOnly ? label : undefined}
          data-feedback={feedback === "idle" ? undefined : feedback}
          className={cn(
            "relative",
            feedback === "copied" && "text-success",
            feedback === "failed" && "text-destructive",
            className,
          )}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            pressed.current = event.currentTarget;
            setPresses((count) => count + 1);
            void copyFrom(event.currentTarget);
          }}
          {...props}
        >
          {/* The key changes with the outcome, so the pop plays again when the icon changes. */}
          <Icon key={feedback} className={feedback === "idle" ? undefined : "animate-pop"} />
          {children}
        </Button>
      </LabelTooltip>
      {iconOnly && bubbleShown && (
        <span
          ref={bubble}
          popover="manual"
          aria-hidden="true"
          data-slot="copy-button-bubble"
          className="pointer-events-none overflow-visible rounded-control border-0 bg-foreground px-2 py-1 font-sans text-xs leading-none font-medium tracking-normal whitespace-nowrap text-background normal-case"
        >
          <span className="block animate-pop">{outcome}</span>
        </span>
      )}
      <span role="status" className="sr-only">
        {outcome}
      </span>
    </>
  );
}

export { CopyButton };
