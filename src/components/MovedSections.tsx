"use client";

import { useEffect } from "react";

/**
 * Sections that became pages of their own, by their old fragment: a saved link such as /doppel/#plans goes on to the page.
 * The server never sees a fragment, so no redirect in next.config.ts can do this.
 */
export function MovedSections({ moved }: { moved: Readonly<Record<string, string>> }) {
  useEffect(() => {
    const follow = () => {
      const id = window.location.hash.slice(1);
      // Replaced rather than pushed, so Back does not land on the old address and bounce forward again.
      if (Object.hasOwn(moved, id)) window.location.replace(moved[id]!);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [moved]);
  return null;
}
