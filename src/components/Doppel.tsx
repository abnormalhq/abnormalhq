import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  DownloadIcon,
  MonitorIcon,
  PuzzleIcon,
  TerminalIcon,
} from "lucide-react";
import { ProductMark } from "~/components/ui/brand-mark";
import { Button } from "~/components/ui/button";
import { JsonLd } from "~/components/ui/json-ld";
import { HeroTitle, PageLead } from "~/components/ui/section-heading";
import { TextLink } from "~/components/ui/text-link";
import { doppelConsole, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import type { Copy } from "~/i18n/types";
import { doppelView, type DoppelCatalog } from "~/lib/doppel";
import { doppelStructuredData } from "~/lib/structured-data";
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

export function Doppel({ lang, catalog }: { lang: Lang; catalog: DoppelCatalog | null }) {
  const { t, files, guide, plans, notice } = doppelView(lang, catalog);
  const { t: copy, links } = getCopy(lang);
  return (
    <article className={`${columnClass} pb-20`}>
      <JsonLd data={doppelStructuredData(lang)} />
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
            <Button size="cta" render={<a href="#plans" />}>
              {t.plans}
              <ArrowRightIcon aria-hidden="true" />
            </Button>
            <Button size="cta" variant="outline" render={<a href="#downloads" />}>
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
          <TextLink href={`${doppelConsole}#identities`}>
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
      <aside className="grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3 border-b border-border py-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <PuzzleIcon className="mt-1 size-5 text-indigo lg:mt-0" aria-hidden="true" />
        <p className="max-w-3xl text-md/prose">{t.agent}</p>
        <TextLink className="col-start-2 lg:col-start-3" href={`${guide}#use-an-agent`}>
          {t.agentGuide}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </TextLink>
      </aside>

      <section id="plans" className="grid gap-6 py-14 md:grid-cols-3 lg:gap-12 lg:py-20" aria-labelledby="plans-title">
        <div>
          <h2 id="plans-title" className="page-heading">
            {t.plans}
          </h2>
          <p className="mt-4 text-md/prose text-muted-foreground">{t.billing}</p>
          <TextLink className="mt-5" href={doppelConsole}>
            {t.activate}
            <ArrowUpRightIcon className="size-4" aria-hidden="true" />
          </TextLink>
        </div>
        {plans.map(({ name, capacity, price, href, label }) => (
          <div key={name} className="grid content-start gap-3 rounded-tile border border-border p-5 lg:p-7">
            <h3 className="font-display text-2xl font-semibold">{name}</h3>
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
          <p className="rounded-tile bg-sidebar p-5 text-md/prose md:col-span-3">
            {notice}{" "}
            <TextLink variant="inline" href={doppelConsole}>
              {copy.header.console}
            </TextLink>
          </p>
        )}
      </section>

      <section
        id="downloads"
        className="grid gap-6 border-t border-border pt-14 lg:grid-cols-3 lg:gap-12 lg:pt-20"
        aria-labelledby="downloads-title"
      >
        <div>
          <h2 id="downloads-title" className="page-heading">
            {t.downloads}
          </h2>
          <p className="mt-4 text-md/prose text-muted-foreground">{t.setup}</p>
          <TextLink className="mt-5" href={guide}>
            {t.guide}
            <ArrowUpRightIcon className="size-4" aria-hidden="true" />
          </TextLink>
        </div>
        {files.length ? (
          <ul className="divide-y divide-border lg:col-span-2">
            {files.map((file) => (
              <li key={file.id} className="flex flex-wrap items-start justify-between gap-4 py-5 first:pt-0">
                <div className="min-w-0 flex-1 basis-64">
                  <h3 className="flex items-center gap-3 font-semibold">
                    {file.id === "worker" ? (
                      <TerminalIcon aria-hidden="true" className="size-5" />
                    ) : (
                      <MonitorIcon aria-hidden="true" className="size-5" />
                    )}
                    {file.label}
                  </h3>
                  <p className="mt-2 text-sm wrap-anywhere text-muted-foreground">{file.name}</p>
                  <details className="mt-2 text-xs text-muted-foreground">
                    <summary className="w-fit">SHA-256</summary>
                    <code className="mt-1 block break-all select-all">{file.sha256}</code>
                  </details>
                </div>
                <Button
                  variant="outline"
                  size="lg"
                  render={<a href={file.url} aria-label={`${t.download} ${file.label}`} />}
                >
                  <DownloadIcon aria-hidden="true" />
                  {t.download}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-tile bg-sidebar p-6 text-md/prose text-muted-foreground lg:col-span-2">
            {catalog ? t.empty : t.unavailable}
          </p>
        )}
      </section>
    </article>
  );
}
