import { JsonLd } from "~/components/ui/json-ld";
import { docParent, docPath, docsContent, type DocSlug } from "~/content/docs";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { docPageStructuredData } from "~/lib/structured-data";
import { DocArticle } from "./DocArticle";

/** One of the documentation's own pages (/docs/<slug>/). The text is src/content/docs/. */
export function DocPage({ lang, slug }: { lang: Lang; slug: DocSlug }) {
  const { t } = getCopy(lang);
  const page = docsContent[lang].pages[slug];
  const parent = docParent(slug);
  return (
    <>
      <JsonLd data={docPageStructuredData(lang, slug)} />
      <DocArticle
        lang={lang}
        path={docPath(slug)}
        title={page.title}
        summary={page.summary}
        trail={[
          { label: t.docs.navLabel, path: "/docs/" },
          ...(parent ? [{ label: t.docs.groups[parent], path: docPath(parent) }] : []),
        ]}
        crumb={slug === "doppel" ? t.docs.groups.doppel : page.navLabel}
        sections={page.sections}
        meta={
          <>
            {t.claude.reviewedLabel}
            {t.legal.colon}
            <time dateTime={page.reviewed}>{page.reviewed}</time>
          </>
        }
      />
    </>
  );
}
