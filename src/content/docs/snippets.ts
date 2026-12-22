/** The addresses and commands the documentation shows, the same in both languages. */
import { developersSite, site, type Lang } from "~/data/site.ts";
import { localePath } from "~/i18n/paths.ts";
import { markdownAddress } from "~/lib/pages.ts";

/** A page's Markdown at its own address: /help/outlook/ is https://abnormalhq.com/help/outlook.md. */
export const markdownFile = (lang: Lang, path: string) => `${site.url}${markdownAddress(localePath(lang, path))}`;

/** A guide of the developer site as Markdown, for agents, and as a page, for people. */
export const developerGuide = (lang: Lang, slug: string) => `${developersSite}${localePath(lang, `/guides/${slug}/`)}`;

/** The management API's first call: what the key may do and which workspace it belongs to (mail's docs/api.md, "GET /capabilities"). */
export const firstApiCall = `curl --fail-with-body https://console.abnormalhq.com/api/v1/capabilities \\
  -H "Authorization: Bearer $ABNORMAL_API_KEY"`;

export const fetchMarkdown = `curl ${site.url}/docs/start.md`;
export const negotiateMarkdown = `curl -H 'Accept: text/markdown' ${site.url}/docs/start/`;
