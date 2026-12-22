import Link from "next/link";
import { BrandMark } from "~/components/ui/brand-mark";
import { CopyButton } from "~/components/ui/copy-button";
import { JsonLd } from "~/components/ui/json-ld";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { TextLink } from "~/components/ui/text-link";
import { docsContent, type DocLink } from "~/content/docs";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { docBase } from "~/lib/docs";
import { pageFor } from "~/lib/pages";
import { docsHomeStructuredData } from "~/lib/structured-data";
import { cn } from "~/lib/utils";
import { CommandLine } from "./CommandLine";
import { DocsCardArt, DocsHeroArt } from "./DocsArt";
import { Icon } from "./Icon";
import { RichText } from "./RichText";

const sectionClass = "page-column mx-auto mt-[clamp(3rem,5vw,4.5rem)]";

/** A row that is a link as a whole: on this site through the router, on the developer site as a plain link. */
function EntryLink({ entry, base, className }: { entry: DocLink; base: string; className?: string }) {
  const external = /^https?:/.test(entry.href);
  const linkClass = cn("group/entry flex h-full items-start gap-4", className);
  const content = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-md/normal font-bold group-hover/entry:underline group-hover/entry:underline-offset-4">
          {entry.title}
        </span>
        <span className="mt-1 block text-sm/body text-muted-foreground">{entry.body}</span>
      </span>
      <Icon
        name={external ? "up-right" : "arrow"}
        className="mt-1 size-4 text-muted-foreground group-hover/entry:text-foreground"
      />
    </>
  );
  if (external) {
    return (
      <a className={linkClass} href={entry.href}>
        {content}
      </a>
    );
  }
  return (
    <Link className={linkClass} href={`${base}${entry.href}`}>
      {content}
    </Link>
  );
}

/**
 * The documentation's home (/docs/): the file to hand to an agent first, how the product fits together, a prompt or command to start
 * with, and the ways on for people and for agents. The text is src/content/docs/.
 */
export function DocsHome({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const { home } = docsContent[lang];
  const base = docBase(lang);
  const start = pageFor(lang, "/docs/start/").markdownFile;
  const { copyCommand, copiedCommand, copyFailed } = t.download;

  return (
    <div className="pb-[clamp(3rem,6vw,5rem)]">
      <JsonLd data={docsHomeStructuredData(lang)} />
      <section className="relative overflow-hidden lg:rounded-t-panel" aria-labelledby="docs-title">
        <DocsHeroArt />
        <div className="page-column relative mx-auto flex flex-col items-center pt-[clamp(5rem,10vw,8rem)] text-center">
          <BrandMark className="size-14 rounded-mark" />
          <h1 className="page-title mt-6 text-section" id="docs-title">
            {home.title}
          </h1>
          <p className="mt-4 max-w-152 text-lead/body text-muted-foreground max-sm:text-md/body">{home.summary}</p>
          <div className="mt-7 flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-panel border border-border bg-sidebar py-2 ps-5 pe-2.5 text-sm">
            <span className="text-muted-foreground">{home.teach}</span>
            <span className="inline-flex items-center gap-1.5">
              <a className="font-mono font-medium hover:underline hover:underline-offset-4" href={start}>
                {start}
              </a>
              <CopyButton
                text={`${site.url}${start}`}
                label={t.docs.page.copy}
                copiedLabel={t.docs.page.copied}
                failedLabel={t.docs.page.failed}
                size="icon"
              />
            </span>
          </div>
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="docs-how">
        <h2 className="page-subheading" id="docs-how">
          {home.how.title}
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {home.how.items.map((item, index) => (
            <li className="overflow-hidden rounded-tile border border-border" key={item.art}>
              <div className="border-b border-border bg-sidebar">
                <DocsCardArt art={item.art} />
              </div>
              <div className="p-5">
                <span className="font-mono text-xs text-muted-foreground" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-md font-bold">{item.title}</h3>
                <p className="mt-1.5 text-sm/body text-muted-foreground">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={sectionClass} aria-labelledby="docs-setup">
        <h2 className="page-subheading" id="docs-setup">
          {home.setup.title}
        </h2>
        <p className="mt-2 max-w-152 text-md/body text-muted-foreground">{home.setup.body}</p>
        <Tabs defaultValue={home.setup.tabs[0]!.id} className="mt-5 gap-0">
          <TabsList aria-label={t.docs.setupTabs}>
            {home.setup.tabs.map((tab) => (
              <TabsTrigger value={tab.id} key={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {home.setup.tabs.map((tab) => (
            <TabsContent value={tab.id} key={tab.id}>
              <CommandLine
                label={tab.label}
                code={tab.code}
                wrap={tab.id === "prompt"}
                copy={copyCommand}
                copied={copiedCommand}
                failed={copyFailed}
              />
              <p className="mt-3 text-sm/body text-muted-foreground">
                <RichText text={tab.note} base={base} inlineLinks />
              </p>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section className={sectionClass} aria-labelledby="docs-explore">
        <h2 className="page-subheading" id="docs-explore">
          {home.explore.title}
        </h2>
        <ul className="mt-3 grid gap-x-11 md:grid-cols-2">
          {home.explore.items.map((entry) => (
            <li className="border-b border-border" key={entry.href}>
              <EntryLink entry={entry} base={base} className="py-5" />
            </li>
          ))}
        </ul>
      </section>

      <section className={sectionClass} aria-labelledby="docs-agents">
        <div className="page-callout">
          <h2 className="page-subheading" id="docs-agents">
            {home.agents.title}
          </h2>
          <p className="mt-2 text-md/body text-muted-foreground">{home.agents.body}</p>
          <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {home.agents.items.map((entry) => (
              <li key={entry.href}>
                <EntryLink entry={entry} base={base} />
              </li>
            ))}
          </ul>
          <TextLink className="mt-7" render={<Link href={`${base}docs/agents/`} />}>
            {home.agents.more} <Icon name="arrow" className="size-4" />
          </TextLink>
        </div>
      </section>
    </div>
  );
}
