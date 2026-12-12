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

/**
 * The four links are also bookmarks. Only mount the chosen view so an inbox preview
 * doesn't load a third-party frame and changing views stops video playback.
 */
export function Demo({ title, views, fallback }: { title: string; views: [View, ...View[]]; fallback: ReactNode }) {
  const fragment = useSyncExternalStore(subscribe, readFragment, initialFragment);
  const active = views.find(({ id }) => id === fragment) ?? views[0];

  return (
    <section id="mail" className="coast-wrap home-section tour" aria-labelledby="tour-heading">
      <h2 className="coast-title" id="tour-heading">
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
      </div>
      <p aria-live="polite" className="tour-caption">
        {active.description}
      </p>
      <div key={active.id} className="tour-frame" data-view={active.id}>
        {active.content}
      </div>
      <noscript>{fallback}</noscript>
    </section>
  );
}
