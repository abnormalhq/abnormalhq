/**
 * Guide page: the table of contents and the reading column share section anchors; the body reuses guide from i18n.ts.
 */
import { CopyButton } from "~/components/ui/copy-button";
import { Prose } from "~/components/ui/prose";
import { ShopHero, ShopTextLink, shopPageClass } from "./ShopParts";
import { copy } from "~/storefront/copy";
import { LANG_PATHS, storePath, type GuideBlock, type GuideCopy, type Lang } from "~/storefront/i18n";
import { withBase } from "~/storefront/site";
import { Toc } from "~/components/ui/toc";
import { RichText } from "~/components/RichText";

export function Guide({ lang }: { lang: Lang }) {
  const t = copy[lang].guide;
  const base = withBase(LANG_PATHS[lang]);

  return (
    <div className={shopPageClass}>
      <ShopTextLink href={storePath(lang)}>← {t.back}</ShopTextLink>
      <ShopHero eyebrow={t.eyebrow} title={t.heading}>
        {t.lede}
      </ShopHero>
      <div className="grid grid-cols-[minmax(13rem,1fr)_minmax(0,2.75fr)] gap-x-12 wrap-anywhere max-guide-lg:gap-x-6 max-guide:grid-cols-[minmax(0,1fr)]">
        <aside className="shadow-panel sticky top-24 max-h-[calc(100svh-7rem)] self-start overflow-y-auto rounded-panel border border-border bg-card p-5 max-guide:static max-guide:mb-7 max-guide:max-h-none">
          <Toc label={t.contents} className="text-[length:inherit]">
            <p className="flex items-center justify-between gap-3 border-b border-border pb-3 text-sm/body font-semibold">
              {t.contents}
              <span className="font-mono text-muted-foreground">{String(t.sections.length).padStart(2, "0")}</span>
            </p>
            <ol className="mt-3.5 grid gap-1 max-guide:mt-2.5 max-guide:grid-cols-2 max-guide:gap-x-3 max-guide:gap-y-0.5">
              {t.sections.map((section, index) => (
                <li key={section.title}>
                  <a
                    className="aria-[current=location]:bg-muted aria-[current=location]:font-bold flex min-h-11 items-baseline gap-3 rounded-control px-2.5 py-2.5 text-sm/[1.6] text-muted-foreground transition-colors hover:bg-control hover:text-foreground aria-[current=location]:text-foreground focus-visible:bg-control focus-visible:text-foreground max-guide-lg:gap-2 max-guide-lg:px-1.5"
                    href={`#guide-section-${index + 1}`}
                  >
                    <span className="shrink-0 font-mono text-label/[1.6]" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </Toc>
        </aside>
        <div className="max-w-200 min-w-0">
          {t.sections.map((section, index) => (
            <section
              className="group scroll-mt-6 border-t border-border py-10 first:border-0 first:pt-0 max-guide:py-7"
              id={`guide-section-${index + 1}`}
              aria-labelledby={`guide-title-${index + 1}`}
              key={section.title}
            >
              <div className="mb-5 flex items-center gap-3">
                <span
                  className="store-index group-target:bg-indigo-soft group-target:text-indigo-ink"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-subhead max-guide:text-xl" id={`guide-title-${index + 1}`}>
                  {section.title}
                </h2>
              </div>
              <Prose className="text-md/prose [&_a]:decoration-border [&_a]:decoration-1 [&_a:hover]:decoration-foreground [&_li]:pl-1.25 [&_li]:marker:text-sm [&_li]:marker:text-foreground [&_li+li]:mt-3.5 [&_ol]:my-0 [&_ol]:block [&_ol]:pl-6 [&_ol+p]:mt-4.5 [&_p+ol]:mt-4.5 [&_p+p]:mt-4.5 [&_p+ul]:mt-4.5 [&_ul]:my-0 [&_ul]:block [&_ul]:pl-6 [&_ul+p]:mt-4.5 [&_dl+ol]:mt-4.5 [&_dl+p]:mt-4.5 [&_p+dl]:mt-4.5">
                {section.blocks.map((block, blockIndex) => (
                  <Block key={blockIndex} block={block} base={base} copy={t.copy} />
                ))}
              </Prose>
            </section>
          ))}
          <a
            className="flex min-h-14 items-center justify-between gap-5 border-t border-border text-sm/body text-muted-foreground transition-colors duration-200 hover:text-foreground"
            href="#main"
          >
            {t.backToTop}
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </div>
  );
}

function Block({ block, base, copy }: { block: GuideBlock; base: string; copy: GuideCopy["copy"] }) {
  if ("settings" in block) {
    // The settings a mail app asks for, one per row: the host names carry a copy button, since they are typed letter by letter otherwise.
    return (
      <dl className="my-0 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] rounded-panel border border-border bg-card text-base/[1.6] max-guide:grid-cols-[minmax(0,1fr)]">
        {block.settings.map((row) => (
          <div
            className="col-span-full grid grid-cols-subgrid items-center gap-x-6 border-t border-border px-4.5 py-2.5 first:border-t-0 max-guide:gap-y-0.5 max-guide:px-4"
            key={row.label}
          >
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="m-0 flex min-h-8 min-w-0 items-center justify-between gap-3">
              {row.copy ? <code className="wrap-anywhere">{row.value}</code> : <span>{row.value}</span>}
              {row.copy && (
                <CopyButton
                  className="shrink-0"
                  text={row.value}
                  label={`${copy.label} ${row.value}`}
                  copiedLabel={copy.copied}
                  failedLabel={copy.failed}
                />
              )}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  if ("p" in block) {
    return (
      <p>
        <RichText text={block.p} base={base} />
      </p>
    );
  }
  const items = "ol" in block ? block.ol : block.ul;
  const List = "ol" in block ? "ol" : "ul";
  return (
    <List>
      {items.map((item, index) => (
        <li key={index}>
          <RichText text={item} base={base} />
        </li>
      ))}
    </List>
  );
}
