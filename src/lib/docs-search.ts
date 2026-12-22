/**
 * Matching for the documentation's search (src/components/DocsSearch.tsx), in the browser. The index is a static file per language
 * (src/lib/docs-index.ts), fetched when the search first opens. Free of the content modules, so the bundle carries no article.
 */
import { normalizeQuery, queryWords } from "./help-search.ts";

export interface DocsSearchEntry {
  title: string;
  /** Under the title: a page's summary, or the page a section is in. */
  detail: string;
  href: string;
  /** What else the entry matches: a section's text, a page's keywords. */
  text: string;
  /** A section of a page rather than the page itself. */
  section?: true;
}

/** Enough to scan; the best matches come first. */
const LIMIT = 20;

/** 0 when a word is missing. A match in the title outweighs one in the text, and a page its own sections. */
function score(entry: DocsSearchEntry, words: readonly string[]): number {
  const title = normalizeQuery(entry.title);
  const rest = normalizeQuery(`${entry.detail} ${entry.text}`);
  let total = 0;
  for (const word of words) {
    if (title.includes(word)) total += title.startsWith(word) ? 12 : 10;
    else if (rest.includes(word)) total += 1;
    else return 0;
  }
  return entry.section ? total : total * 1.5;
}

export function searchDocs(index: readonly DocsSearchEntry[], query: string): DocsSearchEntry[] {
  const words = queryWords(query);
  if (words.length === 0) return [];
  return index
    .map((entry) => ({ entry, points: score(entry, words) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, LIMIT)
    .map(({ entry }) => entry);
}
