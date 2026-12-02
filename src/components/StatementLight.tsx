"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";

/**
 * A statement set large that lights up as it is read: its words start quiet (half ink, still readable at 3:1) and turn
 * to the full ink one by one while the statement crosses the middle of the screen, following the reader's own scrolling,
 * never a timer. It is the page's statement moment. Before the script runs, on a phone and under reduced motion, every
 * word is already lit, so the sentence always reads whole. On a phone it is set a step under the section's title, which
 * it follows directly there.
 * Chinese has no spaces between words, so it lights character by character.
 */
export function StatementLight({ text, id, className }: { text: string; id?: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const parts = /\s/.test(text) ? text.split(/(\s+)/) : Array.from(text);
  const count = parts.filter((part) => part.trim()).length;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 39.9375rem)");
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (still.matches) {
        setProgress(null);
        return;
      }
      const { top, height } = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      // Lit from when the statement's top reaches 85% of the screen until its foot reaches 45%.
      const start = viewport * 0.85;
      const end = viewport * 0.45 - height;
      setProgress(Math.min(1, Math.max(0, (start - top) / (start - end))));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    still.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      still.removeEventListener("change", schedule);
    };
  }, []);

  let index = 0;
  return (
    <p
      ref={ref}
      id={id}
      className={cn(
        "max-w-[24em] font-display text-subhead font-medium sm:text-section tracking-section text-balance [&:lang(zh)]:leading-[1.3] [&:lang(zh)]:tracking-normal lg:text-display-lg/[1.1]",
        className,
      )}
    >
      {parts.map((part, key) => {
        if (!part.trim()) return part;
        const lit = progress === null || index++ < progress * count;
        return (
          <span key={key} className={cn("transition-colors duration-200", !lit && "text-foreground/50")}>
            {part}
          </span>
        );
      })}
    </p>
  );
}
