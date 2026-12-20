"use client";

import { useTranslations } from "next-intl";
import { useId, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { Container } from "~/components/ui/container";
import { SearchInput } from "~/components/ui/search-input";
import type { Copy, IconName } from "~/i18n/types";
import { matchesQuery, type HelpSearchEntry } from "~/lib/help-search";
import { HelpEntries } from "./HelpLinks";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";

/** Fired after the query is written into the address, which replaceState does not announce by itself. */
const topicClass =
  "grid grid-cols-[minmax(13rem,1fr)_minmax(0,3fr)] gap-x-10 gap-y-5 border-t border-border py-10 first:border-0 first:pt-0 max-[52rem]:grid-cols-1 max-[52rem]:gap-y-6";
const QUERY_EVENT = "abnormal-help-query";

function readQuery(): string {
  return new URLSearchParams(window.location.search).get("q") ?? "";
}

function subscribeToQuery(onChange: () => void): () => void {
  window.addEventListener(QUERY_EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(QUERY_EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export interface HelpSearchGroup {
  /** The topic's id: language-independent and without spaces, so it can be part of an element id (a title cannot). */
  id: string;
  icon: IconName;
  title: string;
  entries: readonly HelpSearchEntry[];
}

/**
 * The help center's article list with search-as-you-type. The prerendered page lists every article by topic, so it works
 * before hydration and without JavaScript; typing narrows the list in the browser (src/lib/help-search.ts: title, summary
 * and keywords, no request and no dependency). The number of matches is announced through a status region, and a topic
 * with no match is left out together with its heading.
 */
export function HelpSearch({
  copy,
  groups,
  header,
  children,
}: {
  copy: Copy["help"]["search"];
  groups: readonly HelpSearchGroup[];
  /** The page's header, which the search sits in. */
  header: Omit<ComponentProps<typeof PageHeader>, "children">;
  /** What follows the topics, in the same column. */
  children?: ReactNode;
}) {
  const intl = useTranslations("marketing");
  // The query lives in the address (?q=), replaced rather than pushed: opening an article and coming back finds the same
  // narrowed list, and a search can be shared as a link. The page is prerendered without it, so the server snapshot is empty.
  const query = useSyncExternalStore(subscribeToQuery, readQuery, () => "");
  const id = useId();
  const setQuery = (value: string) => {
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event(QUERY_EVENT));
  };
  const visible = groups
    .map((group) => ({ ...group, entries: group.entries.filter((entry) => matchesQuery(entry, query)) }))
    .filter((group) => group.entries.length > 0);
  const count = visible.reduce((sum, group) => sum + group.entries.length, 0);
  const searching = query.trim() !== "";

  return (
    <>
      <PageHeader {...header}>
        <search className="mt-6 block">
          {/* Nothing to submit: the list below is the result. Enter must not reload the page. */}
          <form role="search" className="max-w-152" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor={`${id}-query`}>
              {copy.label}
            </label>
            <SearchInput
              size="lg"
              inputClassName="h-13 rounded-panel bg-card text-md shadow-control"
              id={`${id}-query`}
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              placeholder={copy.placeholder}
              clearLabel={copy.clear}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-controls={`${id}-results`}
            />
          </form>
        </search>
        <p className="mt-3 text-sm/[1.6] text-muted-foreground empty:m-0" role="status">
          {searching &&
            (count === 0
              ? copy.empty
              : count === 1
                ? copy.resultsOne
                : intl("help.search.results", { count: String(count) }))}
        </p>
      </PageHeader>
      <Container className="page-body">
        <div id={`${id}-results`}>
          {visible.map((group) => (
            <section aria-labelledby={`${id}-${group.id}`} key={group.id} className={topicClass}>
              <h2 className="page-subheading flex items-start gap-3.5" id={`${id}-${group.id}`}>
                <Icon name={group.icon} className="-mt-0.5 box-content size-6 rounded-control bg-sidebar p-1.5" />
                {group.title}
              </h2>
              <HelpEntries entries={group.entries} directory />
            </section>
          ))}
        </div>
        {children}
      </Container>
    </>
  );
}
