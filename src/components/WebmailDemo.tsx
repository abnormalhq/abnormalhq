"use client";

import type { Lang } from "~/data/site";
import { cn } from "~/lib/utils";
import { usePageTheme } from "./use-page-theme";

/**
 * WebMail's demo page (abnormalhq/mail, docs/webmail-demo.md): the deployed WebMail workspace on a sample mailbox. Its API is
 * answered inside the page, so nothing is signed in, stored on a server or sent. It is the only WebMail page that lets this
 * site frame it.
 */
const DEMO_URL = "https://webmail.abnormalhq.com/demo";

/**
 * "Try it yourself": the real WebMail in a frame, in the page's language and theme. The frame is added once the theme is
 * known in the browser, so it loads once in the right theme instead of loading in the server's guess and again in the
 * visitor's; choosing another theme reloads it in that one.
 */
export function WebmailDemo({ lang, label, className: extra }: { lang: Lang; label: string; className?: string }) {
  const theme = usePageTheme();
  const className = cn(
    "block h-180 w-full overflow-hidden rounded-tile border border-border bg-card max-md:h-160",
    extra,
  );
  if (!theme) return <div className={className} />;
  return (
    <iframe
      className={className}
      src={`${DEMO_URL}?${new URLSearchParams({ lang, theme })}`}
      title={label}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
