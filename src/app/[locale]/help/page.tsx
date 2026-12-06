import type { Metadata } from "next";
import { HelpCenter } from "~/components/HelpCenter";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].help;
  return pageMetadata({ lang, path: "/help/", title: t.metaTitle, description: t.metaDescription });
}

export default async function HelpCenterPage(props: LocaleParams) {
  return <HelpCenter lang={await pageLang(props)} />;
}
