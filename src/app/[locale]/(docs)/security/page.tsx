import type { Metadata } from "next";
import { SecurityOverview } from "~/components/SecurityOverview";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].security;
  return pageMetadata({ lang, path: "/security/", title: t.metaTitle, description: t.metaDescription });
}

export default async function SecurityOverviewPage(props: LocaleParams) {
  return <SecurityOverview lang={await pageLang(props)} />;
}
