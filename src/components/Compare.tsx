import { Button } from "~/components/ui/button";
import Link from "next/link";
import { Container } from "~/components/ui/container";
import { JsonLd } from "~/components/ui/json-ld";
import { CompareTable } from "./CompareTable";
import { TextLink } from "~/components/ui/text-link";
import { compareContent, compareRows } from "~/content/compare";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { compareTranslator, compareView } from "~/lib/compare";
import { compareStructuredData } from "~/lib/structured-data";
import type { ShopCatalog } from "~/storefront";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";

/**
 * The comparison page (/compare/, /zh/compare/): Abnormal Mail beside Gmail, Outlook.com, iCloud Mail, Proton Mail and Fastmail.
 * Who it suits and who it does not come first, then the table, how it was made and every source. The other services' cells are
 * src/content/compare/, each backed by a provider page listed at the foot; Abnormal Mail's storage, trial and own domains are
 * read from the live catalog (src/lib/compare.ts), so the page is rendered per request like the pricing page.
 */
export function Compare({ lang, catalog }: { lang: Lang; catalog: ShopCatalog | null }) {
  const { t, links, path } = getCopy(lang);
  const c = t.compare;
  const content = compareContent[lang];
  const view = compareView(lang, catalog);
  const email = site.contact.email;

  return (
    <>
      <JsonLd data={compareStructuredData(lang)} />
      <section aria-labelledby="compare-title">
        <PageHeader id="compare-title" title={content.title} dot={t.dot} lead={content.summary}>
          <p className="mt-6 text-sm/body text-muted-foreground">
            {c.reviewedLabel}
            {t.legal.colon}
            <time dateTime={content.reviewed}>{content.reviewed}</time>
          </p>
        </PageHeader>

        <Container className="page-body">
          <div className="page-columns">
            <section aria-labelledby="compare-fit">
              <h2 id="compare-fit" className="page-subheading">
                {content.fit.title}
              </h2>
              <ul className="mt-5 grid gap-4 text-md/prose">
                {content.fit.items.map((item) => (
                  <li className="flex items-start gap-3" key={item}>
                    <Icon
                      name="check"
                      className="mt-1 box-content size-4 shrink-0 rounded-chip bg-indigo-soft p-0.5 text-indigo-ink"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="compare-not-fit">
              <h2 id="compare-not-fit" className="page-subheading">
                {content.notFit.title}
              </h2>
              <ul className="mt-5 grid gap-4 text-md/prose text-muted-foreground">
                {view.notFit.map((item) => (
                  <li className="flex items-start gap-3" key={item}>
                    <Icon name="minus" className="mt-1 box-content size-4 shrink-0 rounded-chip bg-sidebar p-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <h2 id="compare-table" className="page-heading mt-16 max-md:mt-12">
            {content.tableTitle}
          </h2>
          <p className="mt-2 max-w-160 text-base/prose text-muted-foreground">{content.tableCaption}</p>
          <CompareTable
            columns={view.columns}
            rows={compareRows.map((key) => ({ key, label: content.rows[key] }))}
            marks={content.marks}
            heading={content.tableTitle}
            sourcesLabel={content.sourcesTitle}
            copy={{
              selectService: c.selectService,
              allServices: c.allServices,
              legend: c.legend,
              legendLabel: c.legendLabel,
            }}
          />
          <div className="mt-10 flex flex-wrap gap-3">
            <Button size="lg" render={<a href={links.shop} />}>
              {c.buy} <Icon name="arrow" className="size-4" />
            </Button>
            <Button size="lg" variant="outline" render={<Link href={path("/pricing/")} />}>
              {c.pricingLink} <Icon name="arrow" className="size-4" />
            </Button>
          </div>

          <div className="mt-16 grid gap-12 border-t border-border pt-12 max-md:mt-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div>
              <h2 className="page-subheading">{content.method.title}</h2>
              <div className="mt-4 grid gap-4 text-base/prose text-muted-foreground">
                {content.method.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <p>
                  {compareTranslator(lang).rich("method.report", {
                    email,
                    link: (label) => (
                      <TextLink href={`mailto:${email}?subject=${encodeURIComponent(c.navLabel)}`}>{label}</TextLink>
                    ),
                  })}
                </p>
                <p className="text-sm/body">{content.trademarks}</p>
              </div>
            </div>
            <div>
              <h2 className="page-subheading">{content.sourcesTitle}</h2>
              <div className="mt-4 grid gap-7 sm:grid-cols-2">
                {view.sources.map((source) => (
                  <div key={source.rival}>
                    <h3 className="scroll-mt-24 text-sm/body font-medium" id={`compare-sources-${source.rival}`}>
                      {source.name}
                    </h3>
                    <ul className="mt-2 grid gap-1.5 text-sm/body">
                      {source.links.map((link) => (
                        <li key={link.url}>
                          <TextLink href={link.url}>{link.label}</TextLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
