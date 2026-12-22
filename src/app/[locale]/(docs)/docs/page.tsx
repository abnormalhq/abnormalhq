import type { Metadata } from "next";
import { DocsHome } from "~/components/DocsHome";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].docs;
  return pageMetadata({ lang, path: "/docs/", title: t.metaTitle, description: t.metaDescription });
}

export default async function DocsHomePage(props: LocaleParams) {
  return <DocsHome lang={await pageLang(props)} />;
}
