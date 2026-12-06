/**
 * The marketing copy, read from the next-intl messages (src/i18n/en.ts and zh.ts under `marketing`). Plain strings and structured
 * entries (lists, links, flags) are read from the message tree as is; a sentence with a value in it is an ICU message formatted
 * with next-intl's translator (`intl`, or `useTranslations("marketing")` in a client component under SiteLayout's provider).
 * Client components receive only selected copy through props or that provider.
 */
import { createTranslator } from "use-intl/core";
import { linksFor, type Lang } from "~/data/site.ts";
import { messagesFor } from "./messages.ts";
import { localePath, toLang } from "./paths.ts";
import type { MarketingTranslator } from "./translator.ts";
import type { Copy } from "./types.ts";

export { defaultLang, langs, localePath, stripLocale, switchPath, toLang } from "./paths.ts";
export type { Lang };

export const copies: Record<Lang, Copy> = { en: messagesFor("en").marketing, zh: messagesFor("zh").marketing };

/** next-intl's translator for the marketing copy in a language: `intl("footer.emailAria", { email })`, `intl.rich(…)`. */
export function marketingTranslator(lang: Lang): MarketingTranslator {
  return createTranslator({ locale: lang, messages: messagesFor(lang), namespace: "marketing" });
}

export type { MarketingTranslator };

const translators: Record<Lang, MarketingTranslator> = { en: marketingTranslator("en"), zh: marketingTranslator("zh") };

export function getCopy(locale: string | undefined) {
  const lang = toLang(locale);
  return {
    lang,
    t: copies[lang],
    intl: translators[lang],
    links: linksFor(lang),
    path: (path: string) => localePath(lang, path),
  };
}
