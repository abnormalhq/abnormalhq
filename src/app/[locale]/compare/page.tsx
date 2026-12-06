import type { Metadata } from "next";
import { Compare } from "~/components/Compare";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";
import { liveCatalog } from "~/storefront/server";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].compare;
  return pageMetadata({ lang, path: "/compare/", title: t.metaTitle, description: t.metaDescription });
}

// Abnormal Mail's storage, trial and own domains are read from the shop on every request, as on the pricing page: a build must
// never bake in what the shop sells.
export const dynamic = "force-dynamic";

export default async function ComparePage(props: LocaleParams) {
  const lang = await pageLang(props);
  return <Compare lang={lang} catalog={await liveCatalog(lang)} />;
}
