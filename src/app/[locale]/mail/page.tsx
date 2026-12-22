import type { Metadata } from "next";
import { Mail } from "~/components/Mail";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].hero.mail;
  return pageMetadata({ lang, path: "/mail/", title: t.metaTitle, description: t.description });
}

export default async function MailPage(props: LocaleParams) {
  return <Mail lang={await pageLang(props)} />;
}
