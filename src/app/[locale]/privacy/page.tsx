import type { Metadata } from "next";
import { LegalDocument } from "~/components/LegalDocument";
import En, * as en from "~/content/legal/en/privacy.mdx";
import Zh, * as zh from "~/content/legal/zh/privacy.mdx";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { parseLegalFrontmatter } from "~/lib/legal";
import { pageMetadata } from "~/lib/metadata";

const documents = {
  en: { Content: En, legal: parseLegalFrontmatter(en.frontmatter, "en/privacy.mdx"), headings: en.tableOfContents },
  zh: { Content: Zh, legal: parseLegalFrontmatter(zh.frontmatter, "zh/privacy.mdx"), headings: zh.tableOfContents },
};

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const { legal } = documents[lang];
  return pageMetadata({ lang, path: "/privacy/", title: `${legal.title} — Abnormal`, description: legal.description });
}

export default async function PrivacyPage(props: LocaleParams) {
  const lang = await pageLang(props);
  const { Content, legal, headings } = documents[lang];
  return (
    <LegalDocument lang={lang} frontmatter={legal} headings={headings} href="/privacy/">
      <Content />
    </LegalDocument>
  );
}
