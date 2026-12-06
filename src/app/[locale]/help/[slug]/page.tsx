import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HelpArticle } from "~/components/HelpArticle";
import { helpArticle, helpPath, helpSlugOf, helpSlugs } from "~/content/help";
import { pageLang } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

// One page per article in src/content/help/, all prerendered; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return helpSlugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await pageLang({ params });
  const slug = helpSlugOf(`/help/${(await params).slug}/`);
  if (!slug) return {};
  const article = helpArticle(lang, slug);
  return pageMetadata({
    lang,
    path: helpPath(slug),
    title: `${article.title} — Abnormal`,
    description: article.summary,
  });
}

export default async function HelpArticlePage({ params }: Props) {
  const lang = await pageLang({ params });
  const slug = helpSlugOf(`/help/${(await params).slug}/`);
  if (!slug) notFound();
  return <HelpArticle lang={lang} article={helpArticle(lang, slug)} />;
}
