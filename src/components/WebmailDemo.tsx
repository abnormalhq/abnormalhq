"use client";

import { LoaderCircleIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "~/data/site";
import { cn } from "~/lib/utils";
import { usePageTheme } from "./use-page-theme";

/**
 * WebMail's demo page (abnormalhq/mail, docs/webmail-demo.md): the deployed WebMail workspace on a sample mailbox. Its API is
 * answered inside the page, so nothing is signed in, stored on a server or sent. It is the only WebMail page that lets this
 * site frame it.
 */
const DEMO_URL = "https://webmail.abnormalhq.com/demo";

/** How long the frame may take, once it is on screen, before the visitor is offered the demo in a tab of its own. */
const SLOW_MS = 10_000;

export interface WebmailDemoCopy {
  /** The frame's title, its accessible name. */
  label: string;
  /** Shown over the frame until the demo has loaded. */
  loading: string;
  /** Added when the demo is slow to load, before the link to it. */
  slow: string;
  /** The link to the demo in a new tab, offered when it is slow and without JavaScript. */
  open: string;
}

/**
 * "Try it yourself": the real WebMail in a frame, in the page's language and theme. The frame is added once the theme is
 * known in the browser, so it loads once in the right theme instead of loading in the server's guess and again in the
 * visitor's; choosing another theme reloads it in that one. Until the frame has loaded, a loading line stands in for it, and
 * if it is still loading some seconds after it came on screen (a slow network) the line offers the demo in a tab of its own.
 */
export function WebmailDemo({
  lang,
  copy,
  className: extra,
}: {
  lang: Lang;
  copy: WebmailDemoCopy;
  className?: string;
}) {
  const theme = usePageTheme();
  const src = theme ? `${DEMO_URL}?${new URLSearchParams({ lang, theme })}` : null;
  // Which address has finished loading, and which one has been slow: both follow the address, so a theme change (a new
  // address, a new load) starts over without resetting state by hand.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [slowSrc, setSlowSrc] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const loaded = src !== null && loadedSrc === src;
  const slow = src !== null && slowSrc === src && !loaded;

  // The frame loads lazily, so the clock starts when it comes on screen rather than when the page opens.
  useEffect(() => {
    const element = box.current;
    if (!src || loaded || !element) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting) || timer) return;
      timer = setTimeout(() => setSlowSrc(src), SLOW_MS);
      observer.disconnect();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [src, loaded]);

  const className = cn(
    "relative block h-180 w-full overflow-hidden rounded-tile border border-border bg-card max-md:h-160",
    extra,
  );
  const openLink = (
    <a href={`${DEMO_URL}?${new URLSearchParams({ lang })}`} target="_blank" rel="noopener">
      {copy.open}
    </a>
  );

  return (
    <div ref={box} className={className}>
      {src && (
        <iframe
          key={src}
          className={cn(
            "block size-full border-0 transition-opacity duration-300 motion-reduce:transition-none",
            !loaded && "opacity-0",
          )}
          src={src}
          title={copy.label}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoadedSrc(src)}
        />
      )}
      {src && !loaded && (
        <div className="j-demo-loading" role="status">
          <LoaderCircleIcon className="size-5 motion-safe:animate-spin" aria-hidden="true" />
          <p>{copy.loading}</p>
          {slow && (
            <p>
              {copy.slow} {openLink}
            </p>
          )}
        </div>
      )}
      {!src && (
        <noscript>
          <div className="j-demo-loading">
            <p>{openLink}</p>
          </div>
        </noscript>
      )}
    </div>
  );
}
