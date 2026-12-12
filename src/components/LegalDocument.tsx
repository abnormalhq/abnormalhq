import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "~/components/ui/card";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "~/components/ui/description-list";
import { Container } from "~/components/ui/container";
import { Prose } from "~/components/ui/prose";
import { TextLink } from "~/components/ui/text-link";
import type { LegalFrontmatter, LegalHeading } from "~/content/legal/types";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { contactChannels } from "~/lib/inquiry";
import { legalSections } from "~/lib/legal";
import { legalStructuredData } from "~/lib/structured-data";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";
import { JsonLd } from "~/components/ui/json-ld";
import { PostageStamp } from "~/components/ui/coast-art";
import { SectionToc } from "./SectionToc";

export function LegalDocument({
  lang,
  frontmatter,
  headings,
  href: currentPage,
  children,
}: {
  lang: Lang;
  frontmatter: LegalFrontmatter;
  headings: readonly LegalHeading[];
  /** Page path without the language prefix, such as /privacy/. */
  href: string;
  /** The MDX body. */
  children: ReactNode;
}) {
  const { title, summary, effective, updated, highlights } = frontmatter;
  const { t, intl, path } = getCopy(lang);
  const l = t.legal;
  const relatedPages = t.legalPages.filter(({ path: page }) => page !== currentPage);
  const sections = [...legalSections(headings), { slug: "contact", text: l.contactTitle }];

  const contacts = contactChannels(site.contact, l.contactLabels);

  return (
    <>
      <JsonLd data={legalStructuredData(lang, currentPage, frontmatter)} />
      <section aria-labelledby="legal-title">
        <PageHeader
          id="legal-title"
          title={title}
          dot={t.dot}
          lead={summary}
          className="page-compact"
          aside={<PostageStamp motif={currentPage === "/privacy/" ? "lock" : "letter"} />}
        >
          <DescriptionList variant="stacked" className="mt-6 flex flex-wrap gap-x-9 gap-y-3 text-base">
            <DescriptionItem>
              <DescriptionTerm className="text-label/body">{l.effective}</DescriptionTerm>
              <DescriptionDetails className="mt-1 text-base/body font-medium">
                <time dateTime={effective}>{effective}</time>
              </DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm className="text-label/body">{l.updated}</DescriptionTerm>
              <DescriptionDetails className="mt-1 text-base/body font-medium">
                <time dateTime={updated}>{updated}</time>
              </DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </PageHeader>
      </section>

      <Container className="page-body page-reader">
        <aside className="page-outline">
          <SectionToc
            label={l.tocLabel}
            title={l.tocHint}
            sections={sections.map(({ slug, text }) => ({ id: slug, text }))}
          />
        </aside>

        <article className="min-w-0">
          <Card className="mb-8 block p-6 md:p-8" render={<div />}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-[0.6rem] border-b border-border pb-4">
              <p className="page-subheading">{l.highlights}</p>
              <p className="text-label/prose text-muted-foreground">{l.highlightsNote}</p>
            </div>
            <ul className="mt-[1.15rem] grid gap-4 md:grid-cols-2 md:gap-x-6">
              {highlights.map((item) => (
                <li className="flex items-start gap-[0.6rem] text-base/[1.75]" key={item}>
                  <Icon name="check" className="mt-1 size-4 shrink-0 text-foreground" />
                  {item}
                </li>
              ))}
            </ul>
          </Card>

          <Prose>
            <div>{children}</div>
            <section id="contact">
              <h2>{l.contactTitle}</h2>
              <p>{intl("legal.contactBody", { title })}</p>
              {contacts.length > 0 ? (
                <ul>
                  {contacts.map(({ label, value, href }) => (
                    <li key={label}>
                      {label}
                      {l.colon}
                      {href ? (
                        <a href={href} rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}>
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{l.contactPending}</p>
              )}
            </section>
          </Prose>

          <nav className="page-related" aria-label={l.relatedLabel}>
            {relatedPages.map(({ path: page, label }) => (
              <TextLink key={page} render={<Link href={path(page)} />}>
                {intl("legal.seeAlso", { label })} <Icon name="arrow" className="size-4" />
              </TextLink>
            ))}
            <TextLink render={<Link href={path("/")} />}>
              {l.backHome} <Icon name="arrow" className="size-4" />
            </TextLink>
          </nav>
        </article>
      </Container>
    </>
  );
}
