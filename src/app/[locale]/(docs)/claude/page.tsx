import type { Metadata } from "next";
import { ClaudeConnector } from "~/components/ClaudeConnector";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].claude;
  return pageMetadata({ lang, path: "/claude/", title: t.metaTitle, description: t.metaDescription });
}

export default async function ClaudeConnectorPage(props: LocaleParams) {
  return <ClaudeConnector lang={await pageLang(props)} />;
}
