"use client";

import { columnClass } from "./site-classes";
import { CalendarDaysIcon, ClapperboardIcon, InboxIcon, MousePointer2Icon } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";

const icons = { screens: InboxIcon, calendar: CalendarDaysIcon, demo: MousePointer2Icon, video: ClapperboardIcon };
type View = {
  id: keyof typeof icons;
  label: string;
  description: string;
  content: ReactNode;
};

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}

const readFragment = () => window.location.hash.slice(1);
const initialFragment = () => "screens";

/** Center two days around Thursday’s launch event. The week starts on Sunday in English and Monday in Chinese. */
function showMidweek(frame: HTMLDivElement | null) {
  if (!frame) return;
  // Match the calendar's max-md overflow breakpoint. A resize within that layout keeps the reader's scroll position.
  const narrow = window.matchMedia("(width < 48rem)");
  const center = () => {
    if (narrow.matches) frame.scrollLeft = frame.scrollWidth * 0.71 - frame.clientWidth / 2;
  };
  center();
  narrow.addEventListener("change", center);
  return () => narrow.removeEventListener("change", center);
}

/**
 * The tabs switch the view in place, without touching the address or the scroll position. A link that names a view in its
 * fragment (/#video) still opens it. Only mount the chosen view so an inbox preview doesn't load a third-party frame and
 * changing views stops video playback.
 */
export function Demo({ title, views, fallback }: { title: string; views: [View, ...View[]]; fallback: ReactNode }) {
  const fragment = useSyncExternalStore(subscribe, readFragment, initialFragment);
  // A choice holds until the address names another view.
  const [choice, setChoice] = useState<{ id: string; fragment: string }>();
  const chosen = choice?.fragment === fragment ? choice.id : fragment;
  const active = views.find(({ id }) => id === chosen) ?? views[0];

  return (
    <section className={`${columnClass} @container text-md/body max-md:text-sm/body`} aria-labelledby="tour-heading">
      <h2 className="sr-only" id="tour-heading">
        {title}
      </h2>
      <div className="relative flex items-center justify-between gap-5 py-3 max-md:grid max-md:grid-cols-1 max-md:gap-3">
        {views.map(({ id }) => (
          <span key={id} className="absolute top-0 left-0" id={id} />
        ))}
        <div
          role="group"
          className="flex shrink-0 gap-0.5 rounded-control bg-control p-1 text-sm/body font-[550] text-muted-foreground [@media(scripting:none)]:hidden"
          aria-label={title}
        >
          {views.map(({ id, label }) => {
            const Icon = icons[id];
            return (
              <button
                type="button"
                key={id}
                className="flex items-center justify-center gap-2 rounded-chip px-3.5 py-2 leading-[1.3] transition-colors hover:bg-control hover:text-foreground aria-pressed:bg-segment aria-pressed:text-foreground aria-pressed:shadow-control max-md:flex-1 max-md:flex-col max-md:gap-[0.35rem] max-md:px-0.5 max-md:text-label/[1.3]"
                onClick={() => setChoice({ id, fragment })}
                aria-pressed={active.id === id}
              >
                <Icon className="size-[1.15em]" aria-hidden="true" /> {label}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="text-end text-sm/body text-pretty text-muted-foreground max-md:text-start">
          {active.description}
        </p>
      </div>
      {/* From sm up the frame shows the desktop screenshot scaled down, so its corners scale too (see DocFigure). */}
      <div
        key={active.id}
        className="overflow-hidden rounded-panel border border-border bg-card shadow-(--soft-shadow) sm:rounded-[min(var(--radius-panel),1.5cqi)] max-sm:data-[view=screens]:mx-auto max-sm:data-[view=screens]:max-w-96 max-md:data-[view=calendar]:overflow-x-auto"
        data-view={active.id}
        ref={active.id === "calendar" ? showMidweek : undefined}
      >
        {active.content}
      </div>
      <noscript>{fallback}</noscript>
    </section>
  );
}
