"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Container } from "~/components/ui/container";
import { SectionTitle } from "~/components/ui/section-heading";
import { cn } from "~/lib/utils";

export interface Chapter {
  key: string;
  title: string;
  description: string;
  /** The chapter's picture, drawn on the lit panel. */
  visual: ReactNode;
}

/**
 * The page's chapters moment: a section two screens tall whose content holds on screen while it scrolls, the chapters
 * listed at the left and one picture at the right. The chapter whose share of the scroll has been reached opens (its
 * text shows) and the picture changes to its own with a short crossfade. A click on a chapter scrolls to its share.
 *
 * Nothing is pinned below 1024px, under reduced motion or before the script runs: each chapter stands open as a row, its
 * text beside its picture (under it on a phone), and the headings are plain headings.
 */
export function FeatureChapters({
  id,
  title,
  titleId,
  intro,
  chapters,
}: {
  id: string;
  title: string;
  titleId: string;
  intro: string;
  chapters: readonly Chapter[];
}) {
  const section = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Pinned only from 1024px with motion allowed, and only once the script runs: without it, under reduced motion and on
  // a phone, every chapter stands open with its picture beside or under it, and the headings are plain headings.
  const pinned = useSyncExternalStore(subscribePinned, readPinned, () => false);
  const lastLayout = useRef<{ height: number; scrollY: number } | null>(null);

  // Pinning changes the section's height just after the page loads. A browser without scroll anchoring (Safari) would
  // leave a later target, such as /#faq, off by that change: when the whole section sits above the window and nothing
  // moved the page meanwhile, move the page by the same amount.
  useLayoutEffect(() => {
    const element = section.current;
    if (!element) return;
    const height = element.offsetHeight;
    const last = lastLayout.current;
    lastLayout.current = { height, scrollY: window.scrollY };
    if (!last || last.height === height || last.scrollY !== window.scrollY) return;
    const shift = height - last.height;
    if (element.getBoundingClientRect().bottom - shift <= 0) {
      window.scrollBy(0, shift);
      lastLayout.current.scrollY = window.scrollY;
    }
  }, [pinned]);

  useEffect(() => {
    const element = section.current;
    if (!element || !pinned) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const travel = height - window.innerHeight;
      if (travel <= 0) return;
      const progress = Math.min(0.999, Math.max(0, -top / travel));
      setActive(Math.floor(progress * chapters.length));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [chapters.length, pinned]);

  const goTo = (index: number) => {
    const element = section.current;
    if (!element) return;
    const travel = element.offsetHeight - window.innerHeight;
    const top = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((index + 0.5) / chapters.length) * travel });
  };

  return (
    <div
      ref={section}
      id={id}
      className={cn("relative", pinned && "h-[200svh]")}
      data-moment="pinned-chapters"
      data-pinned={pinned || undefined}
    >
      <div className={cn("flex min-h-svh flex-col pt-24 pb-12 sm:pt-30 sm:pb-18", pinned && "sticky top-0 h-svh")}>
        <Container className="flex flex-1 flex-col">
          <div className="mb-12 max-sm:mb-8">
            <SectionTitle className="max-w-[22em]" id={titleId}>
              {title}
            </SectionTitle>
            <p className="mt-5 max-w-[38rem] text-lead text-pretty text-foreground/80">{intro}</p>
          </div>
          <ol
            className={cn("grid flex-1 gap-x-6 gap-y-10 lg:grid-cols-12", pinned && "grid-rows-[repeat(4,auto)_1fr]")}
          >
            {chapters.map((chapter, index) => {
              const open = !pinned || index === active;
              return (
                <li className="contents" key={chapter.key}>
                  <div
                    className={cn(
                      "lg:col-span-5",
                      pinned && "row-start-(--row) border-l-2 pl-6 transition-colors",
                      pinned && (open ? "border-foreground" : "border-border"),
                    )}
                    style={{ "--row": index + 1 } as React.CSSProperties}
                  >
                    <h3 className="text-xl/[1.35] font-medium">
                      {pinned ? (
                        <button
                          type="button"
                          className={cn(
                            "w-full cursor-pointer py-2 text-left transition-colors duration-150",
                            !open && "text-foreground/45 hover:text-foreground",
                          )}
                          onClick={() => goTo(index)}
                          aria-current={open ? "step" : undefined}
                        >
                          {chapter.title}
                        </button>
                      ) : (
                        chapter.title
                      )}
                    </h3>
                    <p
                      className={cn(
                        "mt-1 max-w-[46ch] text-md/[1.5] text-pretty text-foreground/80",
                        pinned && "grid transition-[grid-template-rows,opacity] duration-200",
                        pinned && (open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"),
                      )}
                    >
                      <span className="overflow-hidden pb-2">{chapter.description}</span>
                    </p>
                  </div>
                  {/* Pinned, the pictures share one cell at the right, the open chapter's on top; otherwise each stands
                      beside its chapter (under it on a phone). */}
                  <div
                    className={cn(
                      "relative h-72 overflow-hidden rounded-tile bg-lit sm:h-96 lg:col-span-6 lg:col-start-7",
                      pinned &&
                        "row-span-full row-start-1 lg:h-auto lg:min-h-[28rem] transition-opacity duration-[240ms]",
                      pinned && (open ? "opacity-100" : "pointer-events-none opacity-0"),
                    )}
                    aria-hidden={!open || undefined}
                  >
                    {chapter.visual}
                  </div>
                </li>
              );
            })}
          </ol>
        </Container>
      </div>
    </div>
  );
}

const pinnedQuery = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

function subscribePinned(onChange: () => void) {
  const query = window.matchMedia(pinnedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readPinned() {
  return window.matchMedia(pinnedQuery).matches;
}
