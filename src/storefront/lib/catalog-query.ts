/**
 * The catalog as the browser reads it, through TanStack Query: one request per language for every reader on the page (the home
 * page's pricing section and the hero's address check, the USDT chain choice, the login form's Turnstile key), and a retry
 * started by one of them reaches the others too.
 * A good answer is fresh for a minute only, as on the pricing page (catalog-server.ts): the query client lives as long as the
 * tab does, across client-side navigation, and a home page opened again later must not show the prices of the first visit.
 */
import { queryOptions } from "@tanstack/react-query";
import type { Lang } from "~/storefront/i18n.ts";
import { getShopCatalog } from "./catalog.ts";

export const SHARED_CATALOG_SECONDS = 60;

export function shopCatalogQuery(lang: Lang) {
  return queryOptions({
    queryKey: ["shop-catalog", lang] as const,
    // No abort signal: a reader that unmounts while the request is out (the dev server's Strict Mode remounts every reader)
    // must not cancel the answer the page's other readers wait for.
    queryFn: () => getShopCatalog(undefined, lang),
    staleTime: SHARED_CATALOG_SECONDS * 1000,
    // Each reader has its own way of saying the catalog is out of reach, and the pricing section a "Try again".
    retry: false,
  });
}
