import type { Metadata } from "next";
import { Pricing } from "~/components/Pricing";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";
import { liveCatalog } from "~/storefront/server";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].pricing;
  return pageMetadata({ lang, path: "/pricing/", title: t.metaTitle, description: t.metaDescription });
}

// Prices are read from the shop on every request (src/storefront/lib/catalog-server.ts), so this page is not prerendered:
// a build must never bake in a price.
export const dynamic = "force-dynamic";

export default async function PricingPage(props: LocaleParams) {
  const lang = await pageLang(props);
  return <Pricing lang={lang} catalog={await liveCatalog(lang)} />;
}
