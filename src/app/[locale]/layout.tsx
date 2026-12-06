import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { SiteLayout } from "~/components/SiteLayout";
import { localeParams, type LocaleParams } from "~/i18n/page-lang";
import { toLang } from "~/i18n/paths";

// English at the root (/, through the rewrite in next.config.ts) and Chinese under /zh/; no other language exists.
export const dynamicParams = false;
export const generateStaticParams = localeParams;

/** Root layout of every page, in the language of the [locale] segment. */
export default async function LocaleLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  // The page itself answers 404 for a segment that is no language (pageLang); the layout around that 404 is in English.
  const lang = toLang((await params).locale);
  setRequestLocale(lang);
  return <SiteLayout lang={lang}>{children}</SiteLayout>;
}
