import { BookOpenIcon, LockIcon } from "lucide-react";
import Link from "next/link";
import { TextLink } from "~/components/ui/text-link";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { Disclosure, DisclosureContent, DisclosureList, DisclosureTrigger } from "~/components/ui/disclosure";
import { IconTile } from "~/components/ui/icon-tile";
import { Eyebrow } from "~/components/ui/section-heading";
import { defaultDomain, supportEmail } from "~/storefront/config";
import { copy } from "~/storefront/copy";
import { LANG_PATHS, type Lang } from "~/storefront/i18n";
import { cn } from "~/lib/utils";
import { shopCopy } from "~/storefront/lib/shop-copy";
import { apiBase, withBase } from "~/storefront/site";
import { OnboardForm } from "./onboard/OnboardForm";
import { ShopHero } from "./ShopParts";
import { RichText } from "~/components/RichText";

/** Sidebar subheading: heading font, but body size and tracking. */
const asideTitleClass = "text-sm font-medium tracking-normal";
const asideTextClass = "text-sm/[1.7] text-muted-foreground";

export function Onboard({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const homePath = withBase(LANG_PATHS[lang]);
  return (
    <div className="pt-4 max-narrow:pt-1">
      <ShopHero eyebrow={t.eyebrow} title={t.heading}>
        {t.tagline}
      </ShopHero>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(18rem,30%)] items-start gap-8 max-desk:gap-5 max-tablet:grid-cols-[minmax(0,1fr)]">
        <div className="min-w-0">
          <OnboardForm
            lang={lang}
            apiBase={apiBase}
            defaultDomain={defaultDomain}
            supportEmail={supportEmail}
            homePath={homePath}
          />
        </div>
        <aside className="grid gap-5 max-tablet:grid-cols-2 max-narrow:grid-cols-1" aria-label={t.ui.supportTitle}>
          <Card className="store-buy-link block p-6 max-narrow:p-5" aria-labelledby="shop-entry-title">
            <h2 className="text-xl" id="shop-entry-title">
              {shopCopy[lang].entryTitle}
            </h2>
            <p className={cn("mt-2", asideTextClass)}>{shopCopy[lang].entryDescription}</p>
            <Button
              size="lg"
              className="mt-5 h-auto min-h-11 w-full gap-3 rounded-control py-2 whitespace-normal"
              render={<Link href={`/${LANG_PATHS[lang]}shop/`} />}
            >
              {shopCopy[lang].entryButton}
              <span aria-hidden="true">→</span>
            </Button>
          </Card>
          <Card className="block p-6 max-narrow:p-5" render={<div />}>
            <IconTile variant="outline" className="mb-4 size-10" aria-hidden="true">
              <BookOpenIcon className="size-6.25" strokeWidth={1.5} />
            </IconTile>
            <h2 className="text-xl/[1.35]">{t.ui.guideTitle}</h2>
            <p className={cn("mt-2.5 max-narrow:max-w-[44ch]", asideTextClass)}>{t.ui.guideDescription}</p>
            <Link
              href={`/${LANG_PATHS[lang]}guide/`}
              className="group mt-5 flex min-h-11 items-center justify-between gap-3 border-t border-dashed border-border pt-4 text-sm/body font-semibold"
            >
              {t.ui.guideLink}
              <IconTile
                variant="highlight"
                className="size-6.5 rounded-chip text-md transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                →
              </IconTile>
            </Link>
          </Card>
          <div className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-2.5 gap-y-2 px-2 py-2">
            <span className="text-muted-foreground" aria-hidden="true">
              <LockIcon className="size-5" strokeWidth={1.5} />
            </span>
            <h3 className={cn("self-center", asideTitleClass)}>{t.ui.reminderTitle}</h3>
            <p className={cn("col-start-2", asideTextClass)}>{t.ui.reminderDescription}</p>
          </div>
          <div className="px-2 pt-2 max-tablet:px-2.5 max-tablet:pt-0 max-narrow:p-1.5">
            <h3 className={asideTitleClass}>{t.ui.supportTitle}</h3>
            <p className={cn("mt-1.25", asideTextClass)}>{t.ui.supportDescription}</p>
            <a
              className="flex min-h-11 items-center justify-between text-sm/body hover:underline hover:underline-offset-4"
              href={`mailto:${supportEmail}`}
            >
              {supportEmail}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </aside>
      </div>

      <section
        className="mt-18 grid scroll-mt-6 grid-cols-[280px_minmax(0,1fr)] gap-14 border-t border-border pt-10 max-desk:grid-cols-[240px_minmax(0,1fr)] max-desk:gap-9 max-tablet:mt-13 max-tablet:grid-cols-[200px_minmax(0,1fr)] max-tablet:gap-6.5 max-narrow:mt-10 max-narrow:grid-cols-[1fr] max-narrow:pt-7"
        id="help"
        aria-labelledby="help-title"
      >
        <div>
          <Eyebrow className="before:hidden">{t.help.eyebrow}</Eyebrow>
          <h2 className="mt-3.5 text-3xl max-narrow:mt-2.5 max-narrow:text-2xl/[1.2]" id="help-title">
            {t.help.title}
          </h2>
          <p className={cn("mt-4 max-w-[27ch] wrap-anywhere max-narrow:mt-3 max-narrow:max-w-none", asideTextClass)}>
            {t.help.contact[0]}
            <TextLink variant="inline" href={`mailto:${supportEmail}`}>
              {supportEmail}
            </TextLink>
            {t.help.contact[1]}
          </p>
        </div>
        <DisclosureList className="border-t-0">
          {t.help.items.map((item, index) => (
            <Disclosure className="first:border-t" key={item.q}>
              <DisclosureTrigger
                className="min-h-16 gap-4 py-4.25 leading-body focus-visible:rounded-chip focus-visible:outline-offset-4 max-narrow:min-h-15.5 max-narrow:gap-3 max-[23.4375rem]:gap-3"
                indicator={<HelpToggle />}
              >
                <span className="text-label/body text-muted-foreground" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="flex-1 text-md/[1.6] font-medium tracking-normal group-hover/trigger:text-muted-foreground max-narrow:text-base/[1.6]">
                  {item.q}
                </h3>
              </DisclosureTrigger>
              <DisclosureContent className="m-0 text-base/[1.75] wrap-anywhere max-narrow:text-sm/[1.75]">
                <p className="pr-10 pb-5.5 pl-7.5 max-narrow:pr-3 max-narrow:pl-6">
                  <RichText text={item.a} base={homePath} inlineLinks />
                </p>
              </DisclosureContent>
            </Disclosure>
          ))}
        </DisclosureList>
      </section>
    </div>
  );
}

/** FAQ toggle: a plus-sign square; the expanded question is "current", the square turns highlight yellow with ink lines inside. */
function HelpToggle() {
  return (
    <span
      className="relative size-6.25 shrink-0 rounded-chip border border-border transition-colors duration-150 group-open/disclosure:border-highlight-foreground group-open/disclosure:bg-highlight before:absolute before:top-2.75 before:left-1.75 before:h-px before:w-2.25 before:bg-muted-foreground group-open/disclosure:before:bg-highlight-foreground after:absolute after:top-2.75 after:left-1.75 after:h-px after:w-2.25 after:rotate-90 after:bg-muted-foreground after:transition-transform after:duration-150 group-open/disclosure:after:rotate-0 group-open/disclosure:after:bg-highlight-foreground"
      aria-hidden="true"
    />
  );
}
