/**
 * The language of a page under src/app/[locale]/: English is served at the root (a rewrite in next.config.ts sends /pricing/ to
 * /en/pricing/), Chinese under /zh/. Only these two are generated (generateStaticParams in the layout, dynamicParams off), so any
 * other first segment is a 404.
 */
import { setRequestLocale } from "next-intl/server";
import type { Lang } from "~/data/site.ts";
import { notFound } from "next/navigation";
import { langs } from "./paths.ts";

function isLang(value: string): value is Lang {
  return langs.some((lang) => lang === value);
}

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Both languages, for generateStaticParams. */
export function localeParams() {
  return langs.map((locale) => ({ locale }));
}

/** The page's language, also set as next-intl's request locale so its server functions render in it. */
export async function pageLang({ params }: LocaleParams): Promise<Lang> {
  const { locale } = await params;
  // dynamicParams only guards prerendered pages: a page rendered on each request (/pricing/) would take any first segment.
  if (!isLang(locale)) notFound();
  setRequestLocale(locale);
  return locale;
}
