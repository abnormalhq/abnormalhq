"use client";

import { ChevronsLeftRightIcon } from "lucide-react";
import { useRef, type PointerEvent, type ReactNode } from "react";

/** The line stops short of both edges, so its handle never leaves the screen. */
const min = 6;
const max = 94;

/** Everything cut by the line, the header's night copy included, reads its position from --split (global.css). */
function moveTo(percent: number) {
  const value = Math.min(max, Math.max(min, percent));
  for (const element of document.querySelectorAll<HTMLElement>("[data-split]")) {
    // The opening movement is an animation, which would win over the inline value.
    element.style.animation = "none";
    element.style.setProperty("--split", `${value}%`);
  }
  return value;
}

/**
 * Two versions of one scene, one over the other, with a line between them that the visitor moves. The handle follows a
 * mouse or a finger; the range input under it does the same from the keyboard.
 */
export function DayNight({ day, night, label }: { day: ReactNode; night: ReactNode; label: string }) {
  const range = useRef<HTMLInputElement>(null);
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const value = moveTo((event.clientX / document.documentElement.clientWidth) * 100);
    if (range.current) range.current.valueAsNumber = value;
  };
  return (
    <div className="relative overflow-hidden" data-split="">
      {day}
      <div className="ink absolute inset-0 text-foreground [clip-path:inset(0_0_0_var(--split))]">{night}</div>
      <div className="absolute inset-y-0 left-(--split) z-raised w-0 [@media(scripting:none)]:hidden">
        <input
          ref={range}
          type="range"
          className="peer sr-only"
          aria-label={label}
          min={min}
          max={max}
          defaultValue={50}
          onChange={(event) => moveTo(event.currentTarget.valueAsNumber)}
        />
        {/* abnormal-allow: the line is white over both pictures, whatever the theme. */}
        <div className="absolute inset-y-0 -left-px w-0.5 bg-white" />
        <div
          // Between the two names, which stand a fixed way up from the bottom (Side in Hero.tsx) however the title wraps.
          // abnormal-allow: the focus ring lies on the pictures too.
          className="absolute bottom-133.5 -left-7 grid size-14 cursor-ew-resize touch-pan-y place-items-center rounded-full bg-highlight text-highlight-foreground shadow-popover outline-offset-3 outline-white select-none peer-focus-visible:outline-3 max-sm:bottom-114.5 max-sm:-left-6 max-sm:size-12"
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={drag}
        >
          <ChevronsLeftRightIcon className="size-6" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
