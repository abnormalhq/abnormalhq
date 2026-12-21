import type { Metadata } from "next";
import { Doppel } from "~/components/Doppel";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { liveDoppelCatalog } from "~/lib/doppel-live";
import { pageMetadata } from "~/lib/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].doppel;
  return pageMetadata({ lang, path: "/doppel/", title: t.metaTitle, description: t.lead });
}

export default async function DoppelPage(props: LocaleParams) {
  return <Doppel lang={await pageLang(props)} catalog={await liveDoppelCatalog()} />;
}
