import type { Metadata } from "next";
import { DoppelPricing } from "~/components/DoppelPricing";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { liveDoppelCatalog } from "~/lib/doppel-live";
import { pageMetadata } from "~/lib/metadata";

// The console's catalog is read on every request: a build must never bake in a price or a release.
export const dynamic = "force-dynamic";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].doppel;
  return pageMetadata({ lang, path: "/doppel/pricing/", title: t.plansMetaTitle, description: t.billing });
}

export default async function DoppelPricingPage(props: LocaleParams) {
  return <DoppelPricing lang={await pageLang(props)} catalog={await liveDoppelCatalog()} />;
}
