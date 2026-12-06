"use client";

import { useTranslations } from "next-intl";
/**
 * The inquiry dialog itself: the Dialog, the form and its preview. InquiryProvider (InquiryDialog.tsx) loads this module only when the
 * dialog first opens, or when a pointer or focus reaches an inquiry button, so no page ships it up front.
 */
import { useState, type ReactNode, type RefObject } from "react";
import { TextLink } from "~/components/ui/text-link";
import { Button } from "~/components/ui/button";
import { CopyButton } from "~/components/ui/copy-button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { IconTile } from "~/components/ui/icon-tile";
import { NativeSelect } from "~/components/ui/native-select";

import { Textarea } from "~/components/ui/textarea";
import { site } from "~/data/site";
import { describeContact, formatInquiry, getContactLink } from "~/lib/inquiry";
import type { InquiryProps } from "./InquiryDialog";
import { Icon } from "./Icon";
import { IconButton } from "~/components/ui/icon-button";

const fieldClass = "block min-w-0 text-sm/body font-medium";

export function InquiryForm({
  lang,
  copy,
  dot,
  products,
  termsPage,
  privacyPage,
  open,
  onOpenChange,
  product,
  setProduct,
  status,
  setStatus,
  lastTrigger,
}: InquiryProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: string;
  setProduct: (product: string) => void;
  status: string;
  setStatus: (status: string) => void;
  /** The button that opened the dialog, which gets the focus back on close. */
  lastTrigger: RefObject<HTMLElement | null>;
}) {
  const intl = useTranslations("marketing");
  const legalLink = (href: string, label: ReactNode) => (
    <TextLink variant="inline" href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <span className="sr-only">{copy.newWindow}</span>
    </TextLink>
  );
  const [duration, setDuration] = useState<string>(copy.durations[0]!);
  const [notes, setNotes] = useState("");

  const inquiry = { product, duration, notes };
  const contactLink = getContactLink(site.contact, inquiry, lang);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        id="inquiry-dialog"
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-40px)] w-[min(560px,calc(100%-34px))] max-w-none flex-col gap-0 overflow-hidden overscroll-contain p-0 sm:max-w-none max-dialog:max-h-[calc(100dvh-24px)] max-dialog:w-[calc(100%-34px)] [@media(max-height:37.5em)]:block [@media(max-height:37.5em)]:overflow-y-auto"
        // Back to the button that opened it; when that one is no longer visible, to the mobile menu toggle.
        finalFocus={() =>
          lastTrigger.current?.getClientRects().length
            ? lastTrigger.current
            : document.querySelector<HTMLElement>('[aria-controls="mobile-nav"]')
        }
      >
        <div className="shrink-0 border-b border-border px-6 pt-5 pb-5.5 max-dialog:px-5 max-dialog:pt-3.5 max-dialog:pb-4.5">
          <div className="mb-3.5 flex items-center justify-between gap-3 max-dialog:mb-2">
            <span
              className="inline-flex items-center gap-2.5 text-label/body font-medium text-muted-foreground"
              lang="en"
            >
              <IconTile variant="highlight" size="sm">
                <Icon name="chat" className="size-4.5" />
              </IconTile>
              {copy.kicker}
            </span>
            <DialogClose render={<IconButton variant="ghost" size="icon" className="-mr-1.5" label={copy.close} />}>
              <Icon name="close" />
            </DialogClose>
          </div>
          <DialogTitle className="text-2xl/[1.3] max-dialog:text-xl">
            {copy.title}
            {dot}
          </DialogTitle>
          <DialogDescription className="mt-2 text-base/[1.75]">
            {copy.description[0]}
            <br />
            {copy.description[1]}
          </DialogDescription>
        </div>
        <form
          className="min-h-0 overflow-y-auto overscroll-contain px-6 pt-5.5 pb-6 [scrollbar-width:thin] max-dialog:p-5 [@media(max-height:37.5em)]:overflow-visible"
          onChange={() => setStatus("")}
          // Nothing is sent anywhere: the button below copies the inquiry.
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="mb-5 grid grid-cols-[1.35fr_1fr] gap-3.5 max-dialog:grid-cols-1 max-dialog:gap-4.5">
            <label className={fieldClass}>
              {copy.productLabel}
              <NativeSelect
                size="lg"
                className="mt-2 font-normal"
                name="product"
                value={product}
                onChange={(event) => setProduct(event.target.value)}
              >
                {products.map((name) => (
                  <option key={name}>{name}</option>
                ))}
                <option>{copy.otherProduct}</option>
                <option value={copy.undecidedProduct}>{copy.undecidedLabel}</option>
              </NativeSelect>
            </label>
            <label className={fieldClass}>
              {copy.durationLabel}
              <NativeSelect
                size="lg"
                className="mt-2 font-normal"
                name="duration"
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
              >
                {copy.durations.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </NativeSelect>
            </label>
          </div>
          <label className={fieldClass}>
            {copy.notesLabel} <span className="ml-1 text-label font-normal text-muted-foreground">{copy.optional}</span>
            <Textarea
              className="mt-2 max-h-44 min-h-26 resize-y py-2.5 leading-[1.7] font-normal placeholder:text-label placeholder:leading-prose"
              name="notes"
              rows={3}
              maxLength={600}
              placeholder={copy.notesPlaceholder}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>
          <div className="mt-5 rounded-mark border border-border bg-surface px-4 py-3.5">
            <span className="inline-flex items-center gap-1.75 text-label/body font-medium text-muted-foreground">
              <Icon name="copy" className="size-3.5" />
              {copy.previewLabel}
            </span>
            <p className="mt-1 text-label leading-loose wrap-anywhere whitespace-pre-wrap">
              {formatInquiry(inquiry, lang)}
            </p>
          </div>
          <div className="mt-4 flex items-start gap-2.25">
            <Icon name="chat" className="mt-1 size-4 text-muted-foreground" />
            <p className="text-label leading-loose wrap-anywhere text-muted-foreground">
              {describeContact(site.contact, lang)}
            </p>
          </div>
          <CopyButton
            variant="default"
            size="lg"
            className="mt-5 w-full gap-2"
            text={formatInquiry(inquiry, lang)}
            label={copy.copy}
            copiedLabel={copy.copied}
            failedLabel={copy.copyFailed}
            // The button says how it went; the dialog also says it in a sentence under its buttons.
            onCopied={() => setStatus(copy.copied)}
            onCopyFailed={() => setStatus(copy.copyFailed)}
          >
            {copy.copy}
          </CopyButton>
          {contactLink && (
            <Button
              variant="outline"
              size="lg"
              className="mt-2 w-full gap-2"
              render={
                <a
                  href={contactLink.href}
                  rel="noopener noreferrer"
                  target={contactLink.type === "telegram" ? "_blank" : undefined}
                />
              }
            >
              <span>{contactLink.label}</span>
              <Icon name="up-right" className="size-4" />
            </Button>
          )}
          <p className="mt-4.5 text-center text-label/prose text-muted-foreground">
            {copy.note}
            <br />
            {intl.rich("inquiry.legal", {
              terms: termsPage.label,
              privacy: privacyPage.label,
              termsLink: (label) => legalLink(termsPage.href, label),
              privacyLink: (label) => legalLink(privacyPage.href, label),
            })}
          </p>
          {/* Not a live region: the copy button announces the same sentence itself. */}
          <p className="mt-2 text-center text-label leading-relaxed text-foreground empty:mt-0">{status}</p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
