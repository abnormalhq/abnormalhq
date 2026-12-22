import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Container } from "~/components/ui/container";
import { JsonLd } from "~/components/ui/json-ld";
import { TextLink } from "~/components/ui/text-link";
import { doppelConsole, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { doppelView, type DoppelCatalog } from "~/lib/doppel";
import { doppelStructuredData } from "~/lib/structured-data";
import { PageHeader } from "./PageHeader";
import { PageTrail } from "./PageTrail";

/** Doppel's plans at the prices the console sells them for now. Checkout and code redemption are in the console. */
export function DoppelPricing({ lang, catalog }: { lang: Lang; catalog: DoppelCatalog | null }) {
  const { t, plans, notice } = doppelView(lang, catalog);
  const { t: copy } = getCopy(lang);
  return (
    <section aria-labelledby="plans-title">
      <JsonLd data={doppelStructuredData(lang, "/doppel/pricing/")} />
      <PageHeader
        id="plans-title"
        title={t.plans}
        dot={copy.dot}
        lead={t.billing}
        before={<PageTrail lang={lang} trail={[{ label: "Doppel", path: "/doppel/" }]} page={t.plans} />}
      >
        <TextLink className="mt-5" href={doppelConsole}>
          {t.activate}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </TextLink>
      </PageHeader>
      <Container className="page-body grid gap-6 md:grid-cols-2">
        {plans.map(({ name, capacity, price, href, label }) => (
          <div key={name} className="grid content-start gap-3 rounded-tile border border-border p-5 lg:p-7">
            <h2 className="font-display text-2xl font-semibold">{name}</h2>
            <p className="text-md text-muted-foreground">{capacity}</p>
            {price && (
              <p className="mt-2 flex flex-wrap items-baseline gap-2">
                <strong className="font-display text-4xl font-semibold tracking-heading">{price}</strong>
                <span className="text-sm text-muted-foreground">{t.period}</span>
              </p>
            )}
            {href && (
              <Button className="mt-4" size="lg" render={<a href={href} />}>
                {label}
                <ArrowRightIcon aria-hidden="true" />
              </Button>
            )}
          </div>
        ))}
        {notice && (
          <p className="rounded-tile bg-sidebar p-5 text-md/prose md:col-span-2">
            {notice}{" "}
            <TextLink variant="inline" href={doppelConsole}>
              {copy.header.console}
            </TextLink>
          </p>
        )}
      </Container>
    </section>
  );
}
