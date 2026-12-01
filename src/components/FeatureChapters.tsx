"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
 * Nothing is pinned below 1024px or under reduced motion: each chapter stands as a row, its text and then its picture.
 * Before the script runs the first chapter is open, so the section reads whole either way.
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

  useEffect(() => {
    const element = section.current;
    if (!element) return;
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
  }, [chapters.length]);

  const goTo = (index: number) => {
    const element = section.current;
    if (!element) return;
    const travel = element.offsetHeight - window.innerHeight;
    const top = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((index + 0.5) / chapters.length) * travel });
  };

  return (
    <div ref={section} id={id} className="relative motion-safe:lg:h-[200svh]" data-moment="pinned-chapters">
      <div className="flex min-h-svh flex-col pt-24 pb-12 sm:pt-30 sm:pb-18 motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:h-svh">
        <Container className="flex flex-1 flex-col">
          <div className="mb-12 max-sm:mb-8">
            <SectionTitle className="max-w-[22em]" id={titleId}>
              {title}
            </SectionTitle>
            <p className="mt-5 max-w-[38rem] text-lead text-pretty text-foreground/80">{intro}</p>
          </div>
          <ol className="grid flex-1 gap-x-6 gap-y-10 lg:grid-cols-12 lg:grid-rows-[repeat(4,auto)_1fr]">
            {chapters.map((chapter, index) => {
              const open = index === active;
              return (
                <li className="contents" key={chapter.key}>
                  <div
                    className={cn(
                      "lg:col-span-5 lg:row-start-(--row) motion-safe:lg:border-l-2 motion-safe:lg:pl-6 motion-safe:lg:transition-colors",
                      open ? "motion-safe:lg:border-foreground" : "motion-safe:lg:border-border",
                    )}
                    style={{ "--row": index + 1 } as React.CSSProperties}
                  >
                    <h3>
                      <button
                        type="button"
                        className={cn(
                          "w-full cursor-pointer py-2 text-left text-xl/[1.35] font-medium transition-colors duration-150",
                          !open && "motion-safe:lg:text-foreground/45 motion-safe:lg:hover:text-foreground",
                        )}
                        onClick={() => goTo(index)}
                        aria-current={open ? "step" : undefined}
                      >
                        {chapter.title}
                      </button>
                    </h3>
                    <p
                      className={cn(
                        "mt-1 max-w-[46ch] text-md/[1.5] text-pretty text-foreground/80 motion-safe:lg:grid motion-safe:lg:transition-[grid-template-rows,opacity] motion-safe:lg:duration-200",
                        open
                          ? "motion-safe:lg:grid-rows-[1fr] motion-safe:lg:opacity-100"
                          : "motion-safe:lg:grid-rows-[0fr] motion-safe:lg:opacity-0",
                      )}
                    >
                      <span className="overflow-hidden pb-2">{chapter.description}</span>
                    </p>
                  </div>
                  {/* The pictures share one cell at the right, the open chapter's on top. */}
                  <div
                    className={cn(
                      "relative h-72 overflow-hidden rounded-tile bg-lit sm:h-96 lg:col-span-6 lg:col-start-7 lg:row-span-full lg:row-start-1 lg:h-auto lg:min-h-[28rem]",
                      "motion-safe:lg:transition-opacity motion-safe:lg:duration-[240ms]",
                      open
                        ? "motion-safe:lg:opacity-100"
                        : "motion-safe:lg:pointer-events-none motion-safe:lg:opacity-0",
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
