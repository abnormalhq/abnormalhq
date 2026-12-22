import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, DownloadIcon, MonitorIcon, PuzzleIcon } from "lucide-react";
import { ProductMark } from "~/components/ui/brand-mark";
import { Button } from "~/components/ui/button";
import { JsonLd } from "~/components/ui/json-ld";
import { HeroTitle, PageLead } from "~/components/ui/section-heading";
import { TextLink } from "~/components/ui/text-link";
import { doppelConsole, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import type { Copy } from "~/i18n/types";
import { doppelGuide } from "~/lib/doppel";
import { doppelStructuredData } from "~/lib/structured-data";
import { MovedSections } from "./MovedSections";
import { columnClass } from "./site-classes";

function TaskExample({ copy }: { copy: Copy["doppel"]["sample"] }) {
  return (
    <div className="grid place-items-center rounded-tile bg-sidebar bg-[url(/coast/day.webp)] bg-cover bg-center px-4 py-12 text-sm sm:px-12 sm:py-20 dark:bg-[url(/coast/night.webp)]">
      <figure className="w-full max-w-96 overflow-hidden rounded-tile border border-border bg-popover shadow-popover">
        <figcaption className="flex items-center gap-2.5 border-b border-border bg-sidebar px-5 py-3.5 font-semibold">
          <MonitorIcon aria-hidden="true" className="size-4" />
          {copy.title}
          <span className="ml-auto font-mono text-xs font-normal text-muted-foreground max-sm:hidden">1280 × 800</span>
        </figcaption>
        <ol className="grid gap-4 px-5 py-5">
          {[
            [copy.open, "event.example/speak"],
            [copy.fill, "speaker@example.com"],
            [copy.click, "button[type=submit]"],
            [copy.extract, "h1"],
          ].map(([step, target]) => (
            <li key={step} className="flex items-center gap-2 whitespace-nowrap sm:gap-3">
              <CheckIcon aria-hidden="true" className="size-4 text-success" />
              {step}
              <code className="ml-auto text-right text-xs wrap-anywhere whitespace-normal text-muted-foreground">
                {target}
              </code>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-3 border-t border-border bg-success/8 px-5 py-4 font-semibold text-success">
          {copy.result} <span className="ml-auto font-mono text-xs font-medium">{copy.confirmation}</span>
        </div>
      </figure>
    </div>
  );
}

/** What Doppel is and how to start. Its plans and downloads are pages of their own, so this one needs no live data. */
export function Doppel({ lang }: { lang: Lang }) {
  const { t: copy, links } = getCopy(lang);
  const t = copy.doppel;
  return (
    <article className={`${columnClass} pb-20`}>
      <JsonLd data={doppelStructuredData(lang, "/doppel/")} />
      <MovedSections moved={{ plans: links.doppelPricing, downloads: links.doppelDownload }} />
      <header className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <p className="mb-5 flex items-center gap-2 font-display text-2xl font-semibold tracking-heading">
            <ProductMark product="doppel" /> Doppel
          </p>
          <HeroTitle className="text-section whitespace-pre-line">
            {t.title}
            {copy.dot}
          </HeroTitle>
          <PageLead>{t.lead}</PageLead>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="cta" render={<a href={links.doppelPricing} />}>
              {t.plans}
              <ArrowRightIcon aria-hidden="true" />
            </Button>
            <Button size="cta" variant="outline" render={<a href={links.doppelDownload} />}>
              <DownloadIcon aria-hidden="true" />
              {t.downloads}
            </Button>
          </div>
        </div>
        <TaskExample copy={t.sample} />
      </header>

      <section
        className="flex flex-wrap items-center justify-between gap-5 rounded-tile bg-sidebar px-6 py-7 sm:px-8"
        aria-labelledby="pairing-title"
      >
        <div className="max-w-3xl">
          <h2 id="pairing-title" className="text-xl font-semibold">
            {t.pairing.title}
          </h2>
          <p className="mt-2 text-md/prose text-muted-foreground">{t.pairing.body}</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-col">
          <TextLink href={doppelConsole}>
            {t.pairing.manage}
            <ArrowUpRightIcon className="size-4" aria-hidden="true" />
          </TextLink>
          <TextLink href={links.mail}>
            {t.pairing.action}
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </TextLink>
        </div>
      </section>
      <ol className="grid gap-7 border-b border-border py-9 md:grid-cols-3 md:gap-12">
        {t.details.map(({ title, body }, index) => (
          <li key={title}>
            <h2 className="flex items-center gap-3 text-lg font-semibold">
              <span className="font-mono text-sm text-indigo">0{index + 1}</span>
              {title}
            </h2>
            <p className="mt-2 text-md/prose text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
      <aside className="grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3 py-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <PuzzleIcon className="mt-1 size-5 text-indigo lg:mt-0" aria-hidden="true" />
        <p className="max-w-3xl text-md/prose">{t.agent}</p>
        <TextLink className="col-start-2 lg:col-start-3" href={`${doppelGuide(lang)}#use-an-agent`}>
          {t.agentGuide}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </TextLink>
      </aside>
    </article>
  );
}
