import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocPage } from "~/components/DocPage";
import { docPath, docsContent, docSlugOf, docSlugs } from "~/content/docs";
import { pageLang } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

// One page per entry in src/content/docs/, all prerendered; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return docSlugs.map((slug) => ({ slug: slug.split("/") }));
}

type Props = { params: Promise<{ locale: string; slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await pageLang({ params });
  const slug = docSlugOf(`/docs/${(await params).slug.join("/")}/`);
  if (!slug) return {};
  const { title, summary } = docsContent[lang].pages[slug];
  return pageMetadata({ lang, path: docPath(slug), title: `${title} — Abnormal`, description: summary });
}

export default async function DocumentationPage({ params }: Props) {
  const lang = await pageLang({ params });
  const slug = docSlugOf(`/docs/${(await params).slug.join("/")}/`);
  if (!slug) notFound();
  return <DocPage lang={lang} slug={slug} />;
}
