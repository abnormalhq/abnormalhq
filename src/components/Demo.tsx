"use client";

import { CalendarDaysIcon, ClapperboardIcon, InboxIcon, MousePointer2Icon } from "lucide-react";
import { useSyncExternalStore, type ReactNode } from "react";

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
  // Match the scrollable calendar in home.css. A resize within that layout keeps the reader's scroll position.
  const narrow = window.matchMedia("(width < 48rem)");
  const center = () => {
    if (narrow.matches) frame.scrollLeft = frame.scrollWidth * 0.71 - frame.clientWidth / 2;
  };
  center();
  narrow.addEventListener("change", center);
  return () => narrow.removeEventListener("change", center);
}

/**
 * The four links are also bookmarks. Only mount the chosen view so an inbox preview
 * doesn't load a third-party frame and changing views stops video playback.
 */
export function Demo({ title, views, fallback }: { title: string; views: [View, ...View[]]; fallback: ReactNode }) {
  const fragment = useSyncExternalStore(subscribe, readFragment, initialFragment);
  const active = views.find(({ id }) => id === fragment) ?? views[0];

  return (
    <section id="mail" className="site-wrap home-section tour" aria-labelledby="tour-heading">
      <h2 className="sr-only" id="tour-heading">
        {title}
      </h2>
      <div className="tour-controls">
        {views.map(({ id }) => (
          <span key={id} className="tour-anchor" id={id} />
        ))}
        <nav className="tour-links" aria-label={title}>
          {views.map(({ id, label }) => {
            const Icon = icons[id];
            return (
              <a key={id} href={`#${id}`} aria-current={active.id === id ? "location" : undefined}>
                <Icon aria-hidden="true" /> {label}
              </a>
            );
          })}
        </nav>
        <p aria-live="polite" className="tour-caption">
          {active.description}
        </p>
      </div>
      <div
        key={active.id}
        className="tour-frame"
        data-view={active.id}
        ref={active.id === "calendar" ? showMidweek : undefined}
      >
        {active.content}
      </div>
      <noscript>{fallback}</noscript>
    </section>
  );
}
