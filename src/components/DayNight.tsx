"use client";

import { ChevronsLeftRightIcon } from "lucide-react";
import { useRef, type PointerEvent, type ReactNode } from "react";

/** The line stops short of both edges, so its handle never leaves the screen. */
const min = 6;
const max = 94;
const middle = 50;

/** Two presses this close in time and place are a double click, or a double tap: not every phone reports those itself. */
const doublePressMs = 400;
const doublePressPx = 24;

/** Everything cut by the line, the header's night copy included, reads its position from --split (global.css). */
function moveTo(percent: number, glide = false) {
  const value = Math.min(max, Math.max(min, percent));
  const still = !glide || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const element of document.querySelectorAll<HTMLElement>("[data-split]")) {
    // The opening movement is an animation, which would win over the inline value.
    element.style.animation = "none";
    element.style.transition = still ? "none" : "--split 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
    element.style.setProperty("--split", `${value}%`);
  }
  return value;
}

/**
 * Two versions of one scene, one over the other, with a line between them that the visitor moves. The handle follows a
 * mouse or a finger, and a double click brings it back to the middle; the range input under it does the same from the keyboard.
 */
export function DayNight({ day, night, label }: { day: ReactNode; night: ReactNode; label: string }) {
  const range = useRef<HTMLInputElement>(null);
  const lastPress = useRef({ at: -Infinity, x: 0 });
  /** The pointer that moves the line. A finger is captured by whatever it touches, so capture alone does not say it. */
  const held = useRef<number | null>(null);
  const press = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const { timeStamp: at, clientX: x } = event;
    const last = lastPress.current;
    if (at - last.at < doublePressMs && Math.abs(x - last.x) < doublePressPx) {
      lastPress.current = { at: -Infinity, x: 0 };
      const value = moveTo(middle, true);
      if (range.current) range.current.valueAsNumber = value;
      // Not held: a finger that slips on the second press would take the line along again.
      held.current = null;
      return;
    }
    lastPress.current = { at, x };
    held.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (held.current !== event.pointerId || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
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
          defaultValue={middle}
          onChange={(event) => moveTo(event.currentTarget.valueAsNumber)}
        />
        {/* abnormal-allow: the line is white over both pictures, whatever the theme. */}
        <div className="absolute inset-y-0 -left-px w-0.5 bg-white" />
        <div
          // Between the two names, which stand a fixed way up from the bottom (Side in Hero.tsx) however the title wraps.
          // abnormal-allow: the focus ring lies on the pictures too.
          className="absolute bottom-133.5 -left-7 grid size-14 cursor-ew-resize touch-pan-y place-items-center rounded-full bg-highlight text-highlight-foreground shadow-popover outline-offset-3 outline-white select-none peer-focus-visible:outline-3 max-sm:bottom-114.5 max-sm:-left-6 max-sm:size-12"
          onPointerDown={press}
          onPointerMove={drag}
        >
          <ChevronsLeftRightIcon className="size-6" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
