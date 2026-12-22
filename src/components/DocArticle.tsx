import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
import { Container } from "~/components/ui/container";
import { Prose } from "~/components/ui/prose";
import type { DocBlock, DocSection } from "~/content/help/types";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { docBase, sectionId } from "~/lib/docs";
import { RichTextBlock } from "~/components/RichText";
import { CommandLine } from "./CommandLine";
import { DocActions } from "./DocActions";
import { DocFigure } from "./DocFigure";
import { PageHeader } from "./PageHeader";
import { SectionToc } from "./SectionToc";

/**
 * A page of long-form content written as sections of paragraphs, lists and commands (src/content/), inside the documentation's frame
 * (DocsLayout): a documentation page, a help article, the security overview or the Claude connector page. A header with a title, a lead
 * and the page's Markdown version precedes the reading column, with a table of contents on its other side from the sidebar.
 * `children` follows the sections in the reading column: what to do next, or who to ask.
 */
export function DocArticle({
  lang,
  path: pagePath,
  title,
  summary,
  trail,
  sections,
  meta,
  crumb,
  children,
}: {
  lang: Lang;
  /** The page's path without the language prefix, for its Markdown version. */
  path: string;
  title: string;
  summary: string;
  /** The pages above this one, nearest last; the home page comes first by itself. Paths without the language prefix. */
  trail: readonly { label: string; path: string }[];
  sections: readonly DocSection[];
  /** A line under the lead, such as the date the page was last reviewed. */
  meta?: ReactNode;
  /** The page's name in the breadcrumb, when the title is too long for it. */
  crumb?: string;
  children?: ReactNode;
}) {
  const { t, path } = getCopy(lang);
  const h = t.help;
  const base = docBase(lang);

  return (
    <>
      <section aria-labelledby="doc-title">
        <PageHeader
          id="doc-title"
          compact
          inset
          title={title}
          dot={t.dot}
          lead={summary}
          before={
            <Breadcrumb label={h.breadcrumbLabel}>
              <BreadcrumbList>
                {[{ label: h.home, path: "/" }, ...trail].map((entry) => (
                  <Fragment key={entry.path}>
                    <BreadcrumbItem>
                      <BreadcrumbLink render={<Link href={path(entry.path)} />}>{entry.label}</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                  </Fragment>
                ))}
                <BreadcrumbItem>
                  <BreadcrumbPage>{crumb ?? title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          }
        >
          {meta && <p className="mt-4 text-sm/body text-muted-foreground">{meta}</p>}
          <DocActions lang={lang} path={pagePath} />
        </PageHeader>
      </section>

      <Container className="page-body page-reader docs-reader">
        <aside className="page-outline">
          <SectionToc
            label={h.tocLabel}
            title={h.tocLabel}
            sections={sections.map((section, index) => ({ id: sectionId(index, section), text: section.title }))}
          />
        </aside>

        <article className="min-w-0">
          <Prose className="[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&>section:first-child_h2]:mt-0">
            {sections.map((section, index) => (
              <section aria-labelledby={sectionId(index, section)} key={section.title}>
                <h2 id={sectionId(index, section)}>{section.title}</h2>
                {section.blocks.map((block, blockIndex) => (
                  <Block block={block} base={base} lang={lang} commands={t.download} key={blockIndex} />
                ))}
              </section>
            ))}
          </Prose>
          {children}
        </article>
      </Container>
    </>
  );
}

function Block({
  block,
  base,
  lang,
  commands,
}: {
  block: DocBlock;
  base: string;
  lang: Lang;
  /** The copy button's words, the download page's: a command is copied the same way there. */
  commands: { copyCommand: string; copiedCommand: string; copyFailed: string };
}) {
  if ("image" in block) return <DocFigure image={block.image} base={base} lang={lang} />;
  if ("code" in block) {
    return (
      <CommandLine
        label={block.label}
        code={block.code}
        wrap={block.language === "text"}
        copy={commands.copyCommand}
        copied={commands.copiedCommand}
        failed={commands.copyFailed}
      />
    );
  }
  return <RichTextBlock block={block} base={base} />;
}
