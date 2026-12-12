import Link from "next/link";
import { Container } from "~/components/ui/container";
import { JsonLd } from "~/components/ui/json-ld";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { TextLink } from "~/components/ui/text-link";
import { compareContent, compareRows, type CompareMark } from "~/content/compare";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import type { IconName } from "~/i18n/types";
import { compareTranslator, compareView, type CompareCell } from "~/lib/compare";
import { compareStructuredData } from "~/lib/structured-data";
import { cn } from "~/lib/utils";
import type { ShopCatalog } from "~/storefront";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";
import { PostageStamp } from "~/components/ui/coast-art";

const markIcons: Record<Exclude<CompareMark, "partial">, IconName> = { yes: "check", no: "minus" };

/** A mark and its words. The icon is decoration; the mark is said in words for screen readers, before the cell's text. */
function MarkGlyph({ mark, label }: { mark: CompareMark; label: string }) {
  return (
    <span
      className={cn(
        "mt-0.5 inline-flex size-4.5 shrink-0 items-center justify-center rounded-full",
        mark === "yes" && "bg-foreground text-background",
        // Half filled: the plan shown has part of it, or only a paid plan has it.
        mark === "partial" &&
          "border-[1.5px] border-foreground bg-[linear-gradient(90deg,var(--foreground)_50%,transparent_50%)]",
        mark === "no" && "text-muted-foreground",
      )}
    >
      {mark !== "partial" && <Icon name={markIcons[mark]} className="size-3" />}
      <span className="sr-only">{label}</span>
    </span>
  );
}

function CellBody({ cell, marks }: { cell: CompareCell; marks: Record<CompareMark, string> }) {
  if (!cell.mark) return <span>{cell.text}</span>;
  return (
    <span className="flex items-start gap-2.5">
      <MarkGlyph mark={cell.mark} label={marks[cell.mark]} />
      <span className={cn(cell.mark === "no" && "text-muted-foreground")}>{cell.text}</span>
    </span>
  );
}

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
  // The table's cells wrap and sit at the top, like the plan comparison on the pricing page.
  const cell = "h-auto px-4 py-3.5 text-left align-top whitespace-normal";
  // The row labels stay put while the services scroll sideways, with a background of their own and a hairline on the right.
  const labelCell =
    "sticky left-0 z-1 w-40 min-w-40 bg-background shadow-[inset_-1px_0_0_var(--border)] max-sm:w-32 max-sm:min-w-32 max-sm:px-3";
  // Abnormal Mail's column is tinted with the highlighter, so the eye can follow it down the table.
  const oursCell = "bg-highlight-muted/60";
  const email = site.contact.email;

  return (
    <>
      <JsonLd data={compareStructuredData(lang)} />
      <section aria-labelledby="compare-title">
        <PageHeader
          id="compare-title"
          title={content.title}
          dot={t.dot}
          lead={content.summary}
          aside={<PostageStamp motif="letter" />}
        >
          <p className="mt-6 text-sm/body text-muted-foreground">
            {c.reviewedLabel}
            {t.legal.colon}
            <time dateTime={content.reviewed}>{content.reviewed}</time>
          </p>
        </PageHeader>

        <Container className="page-body">
          <div className="page-fit">
            <section aria-labelledby="compare-fit">
              <h2 id="compare-fit" className="page-subheading">
                {content.fit.title}
              </h2>
              <ul className="mt-5 grid gap-4 text-md/prose">
                {content.fit.items.map((item) => (
                  <li className="flex items-start gap-3" key={item}>
                    <Icon name="check" className="mt-1 size-4 shrink-0" />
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
                    <Icon name="minus" className="mt-1 size-4 shrink-0" />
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
          <div className="mt-6 overflow-hidden rounded-tile border border-border bg-card">
            <Table className="min-w-260 table-fixed text-sm/body" aria-labelledby="compare-table">
              <TableHeader className="bg-transparent">
                <TableRow className="hover:bg-transparent">
                  <TableHead scope="col" className={cn(cell, labelCell)}>
                    <span className="sr-only">{content.tableTitle}</span>
                  </TableHead>
                  {view.columns.map((column) => (
                    <TableHead
                      scope="col"
                      key={column.id}
                      className={cn(cell, "w-36", column.id === "ours" && oursCell)}
                    >
                      <span className="block text-base font-medium text-foreground">{column.name}</span>
                      <span className="mt-0.5 block text-label/body font-normal text-muted-foreground">
                        {column.plan}
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {compareRows.map((row) => (
                  <TableRow className="hover:bg-transparent" key={row}>
                    <TableHead
                      scope="row"
                      className={cn(cell, labelCell, "text-sm/body font-normal text-muted-foreground")}
                    >
                      {content.rows[row]}
                    </TableHead>
                    {view.columns.map((column) => (
                      <TableCell
                        key={column.id}
                        className={cn(cell, "wrap-break-word", column.id === "ours" && oursCell)}
                      >
                        <CellBody cell={column.cells[row]} marks={content.marks} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-5">
            <h3 className="sr-only">{c.legendLabel}</h3>
            <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm/body text-muted-foreground">
              {(["yes", "partial", "no"] as const).map((mark) => (
                <li className="flex items-start gap-2.5" key={mark}>
                  <MarkGlyph mark={mark} label={content.marks[mark]} />
                  <span>{c.legend[mark]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a className="post-button" href={links.shop}>
              {c.buy} <Icon name="arrow" className="size-4" />
            </a>
            <Link className="post-button post-button-paper" href={path("/pricing/")}>
              {c.pricingLink} <Icon name="arrow" className="size-4" />
            </Link>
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
                    <h3 className="text-sm/body font-medium">{source.name}</h3>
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
