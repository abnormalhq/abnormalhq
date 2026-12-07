"use client";

import * as React from "react";
import { cn } from "~/lib/utils";
import * as DialogPrimitive from "@ui-sdk/react/dialog";

import { Button } from "~/components/ui/button";
import { IconButton } from "~/components/ui/icon-button";
import { XIcon } from "lucide-react";

/**
 * Dialog is a raised surface: panel radius, 1px hairline, soft shadow, fading in from 2px below. It sits in the
 * browser's top layer, so it needs no portal and nothing on the page covers it. `dismissible={false}` keeps Escape and
 * a click outside from closing it, such as while a form saves; `onDismissAttempt` hears what was refused. Rendering in
 * place also means it would inherit the text alignment, weight and wrapping of wherever it is opened, such as a
 * right-aligned table cell, so the surface sets its own (start-aligned, regular weight, wrapping). Sheet, AlertDialog,
 * Popover, the menus, Select and Tooltip do the same.
 */
function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Dialog>) {
  return <DialogPrimitive.Dialog {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.DialogTrigger>) {
  return <DialogPrimitive.DialogTrigger {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.DialogClose>) {
  return <DialogPrimitive.DialogClose {...props} />;
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.DialogBackdrop>) {
  return (
    <DialogPrimitive.DialogBackdrop
      className={cn(
        "fixed inset-0 isolate bg-overlay data-open:animate-fade-in data-closed:animate-fade-out",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The close buttons have no built-in copy: closeLabel is required whenever the button can show, so a forgotten
 * translation fails the type check instead of shipping an English name. DialogContent shows its button by default.
 */
type ContentCloseProps =
  | {
      showCloseButton?: true;
      /** Accessible name of the close button; pass the translated word. */
      closeLabel: string;
    }
  | { showCloseButton: false; closeLabel?: string };

/** DialogFooter shows its button only when asked. It comes before the children, so the main action ends the row. */
type FooterCloseProps =
  | { showCloseButton?: false; closeLabel?: string }
  | {
      showCloseButton: true;
      /** Text of the close button; pass the translated word. */
      closeLabel: string;
    };

function DialogContent({
  className,
  children,
  showCloseButton = true,
  closeLabel,
  ...props
}: Omit<React.ComponentProps<typeof DialogPrimitive.DialogContent>, "children"> & {
  children?: React.ReactNode;
} & ContentCloseProps) {
  return (
    <>
      <DialogOverlay />
      <DialogPrimitive.DialogContent
        className={cn(
          "fixed top-1/2 left-1/2 grid max-h-[calc(100dvh-2rem)] w-full overflow-y-auto max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-dialog border border-border bg-popover p-5 text-start text-base font-normal whitespace-normal shadow-popover text-popover-foreground outline-none data-open:animate-arrive data-closed:animate-leave sm:max-w-md",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.DialogClose
            render={
              <IconButton
                data-name="dialog-close"
                variant="ghost"
                className="absolute top-3 right-3"
                size="icon-sm"
                label={closeLabel as string}
              >
                <XIcon />
              </IconButton>
            }
          />
        )}
      </DialogPrimitive.DialogContent>
    </>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2 pr-8", className)} {...props} />;
}

function DialogFooter({
  className,
  showCloseButton = false,
  closeLabel,
  children,
  ...props
}: React.ComponentProps<"div"> & FooterCloseProps) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        // Stacked on phones the main action comes first, so the column is reversed; in a row the close button leads.
        "-mx-5 -mb-5 flex flex-col-reverse gap-2 rounded-b-dialog border-t border-border bg-muted/40 px-5 py-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    >
      {showCloseButton && (
        <DialogPrimitive.DialogClose render={<Button variant="outline" />}>{closeLabel}</DialogPrimitive.DialogClose>
      )}
      {children}
    </div>
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.DialogTitle>) {
  return <DialogPrimitive.DialogTitle className={cn("text-xl font-semibold", className)} {...props} />;
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.DialogDescription>) {
  return (
    <DialogPrimitive.DialogDescription
      className={cn(
        "text-base text-pretty text-muted-foreground *:[a]:underline *:[a]:decoration-border *:[a]:underline-offset-4 *:[a]:hover:decoration-current",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
};
