import { ArrowUpRightIcon, DownloadIcon, MonitorIcon, TerminalIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Container } from "~/components/ui/container";
import { JsonLd } from "~/components/ui/json-ld";
import { TextLink } from "~/components/ui/text-link";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { doppelView, type DoppelCatalog } from "~/lib/doppel";
import { doppelStructuredData } from "~/lib/structured-data";
import { PageHeader } from "./PageHeader";
import { PageTrail } from "./PageTrail";

/** The Doppel worker and its kernels, with the checksums to compare before installing. */
export function DoppelDownload({ lang, catalog }: { lang: Lang; catalog: DoppelCatalog | null }) {
  const { t, files, guide } = doppelView(lang, catalog);
  const { t: copy } = getCopy(lang);
  return (
    <section aria-labelledby="downloads-title">
      <JsonLd data={doppelStructuredData(lang, "/doppel/download/")} />
      <PageHeader
        id="downloads-title"
        title={t.downloads}
        dot={copy.dot}
        lead={t.setup}
        before={<PageTrail lang={lang} trail={[{ label: "Doppel", path: "/doppel/" }]} page={t.downloads} />}
      >
        <TextLink className="mt-5" href={guide}>
          {t.guide}
          <ArrowUpRightIcon className="size-4" aria-hidden="true" />
        </TextLink>
      </PageHeader>
      <Container className="page-body">
        {files.length ? (
          <ul className="divide-y divide-border">
            {files.map((file) => (
              <li key={file.id} className="flex flex-wrap items-start justify-between gap-4 py-5 first:pt-0">
                <div className="min-w-0 flex-1 basis-64">
                  <h2 className="flex items-center gap-3 font-semibold">
                    {file.id === "worker" ? (
                      <TerminalIcon aria-hidden="true" className="size-5" />
                    ) : (
                      <MonitorIcon aria-hidden="true" className="size-5" />
                    )}
                    {file.label}
                  </h2>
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
          <p className="rounded-tile bg-sidebar p-6 text-md/prose text-muted-foreground">
            {catalog ? t.empty : t.unavailable}
          </p>
        )}
      </Container>
    </section>
  );
}
