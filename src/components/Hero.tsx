import { Fragment } from "react";
import { ArrowRightIcon, MousePointer2Icon } from "lucide-react";
import { ProductMark } from "~/components/ui/brand-mark";
import { Button } from "~/components/ui/button";
import { HeroTitle, PageLead } from "~/components/ui/section-heading";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import type { Copy } from "~/i18n/types";
import { HeroTrial } from "./HeroTrial";
import { columnClass } from "./site-classes";

const actionClass = "px-5 font-semibold max-sm:flex-auto max-sm:px-2 max-sm:text-sm";

/** Native radios keep the examples keyboard-accessible even before hydration. No account data is involved. */
function IdentityExamples({ copy }: { copy: Copy["products"] }) {
  return (
    <div className="grid place-items-center rounded-panel bg-sidebar bg-[url(/coast/day.webp)] bg-cover bg-center px-3 py-12 sm:px-10 sm:py-20 dark:bg-[url(/coast/night.webp)]">
      <fieldset className="w-full min-w-0 max-w-96 rounded-tile border border-border bg-popover shadow-popover">
        <legend className="sr-only">{copy.exampleLabel}</legend>
        <div className="grid grid-cols-3 px-2 pt-2">
          {copy.examples.map((example, index) => (
            <Fragment key={example.role}>
              <label className="grid cursor-pointer place-items-center rounded-control py-2.5 text-sm font-semibold text-muted-foreground hover:bg-control has-checked:bg-selected has-checked:text-indigo has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo has-checked:[&+dl]:visible">
                <input
                  className="sr-only"
                  type="radio"
                  name="identity-example"
                  value={index}
                  defaultChecked={index === 0}
                  aria-controls={`example-${index}`}
                />
                {example.role}
              </label>
              <dl
                id={`example-${index}`}
                className="invisible col-span-full row-start-2 -mx-2 mt-2 divide-y divide-border border-t border-border px-4 sm:px-6"
              >
                {copy.items.map(({ link, name }) => (
                  <div key={link} className="space-y-1 py-4 sm:py-5">
                    <dt className="flex items-center gap-3 font-display text-lg font-semibold">
                      <ProductMark product={link} className="size-7" />
                      {name}
                    </dt>
                    <dd className="pl-10 text-sm">
                      <span className="block font-mono text-xs wrap-anywhere text-indigo">
                        {link === "mail" ? example.address : example.page}
                      </span>
                      <span className="mt-1 block text-muted-foreground">
                        {link === "mail" ? example.mail : example.task}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </Fragment>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function Hero({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const products = t.products;
  return (
    <section
      className={`${columnClass} grid items-center gap-9 py-10 md:py-14 lg:grid-cols-2 lg:gap-16 lg:py-16`}
      id="products"
      aria-labelledby="hero-title"
    >
      <div>
        <HeroTitle id="hero-title">
          {products.titleLines[0]}
          {t.space}
          <span className="block">{products.titleLines[1]}</span>
        </HeroTitle>
        <PageLead>{products.items.map((item) => item.description).join(t.space)}</PageLead>
        <div className="mt-7 flex flex-wrap gap-3 max-[30rem]:gap-2">
          {products.items.map(({ action, link }) => (
            <Button
              key={link}
              size="cta"
              className={actionClass}
              variant={link === "mail" ? "default" : "outline"}
              render={<a href={links[link]} />}
            >
              {action} <ArrowRightIcon aria-hidden="true" />
            </Button>
          ))}
        </div>
      </div>
      <IdentityExamples copy={products} />
    </section>
  );
}

/** Buying a mailbox or trying the sample one, with the trial's terms while the shop offers a trial. */
function MailActions({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const mail = t.hero.mail;
  return (
    <>
      <div className="flex flex-wrap gap-3 max-[30rem]:gap-2">
        <Button size="cta" className={actionClass} render={<a href={links.shop} />}>
          {mail.buy} <ArrowRightIcon aria-hidden="true" />
        </Button>
        <Button
          size="cta"
          variant="outline"
          className={actionClass}
          render={<a href={links.demo} target="_blank" rel="noopener" />}
        >
          <MousePointer2Icon aria-hidden="true" /> {mail.explore}
        </Button>
      </div>
      <HeroTrial
        lang={lang}
        copy={{ fact: mail.fact, action: mail.trialAction, defaultSize: t.pricing.trial.defaultSize }}
        register={links.register}
      />
    </>
  );
}

/** Mail on the home page, over the tour. */
export function MailIntro({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  return (
    <div
      className={`${columnClass} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-8 border-t border-border pt-[clamp(2rem,3.5vw,3rem)] pb-5 max-[66rem]:grid-cols-1 max-[66rem]:gap-6`}
      id="mail"
    >
      <div>
        <h2 className="flex items-center gap-3 font-display text-2xl font-semibold tracking-heading sm:text-3xl">
          <ProductMark product="mail" /> Abnormal Mail
        </h2>
        <p className="mt-3 max-w-xl text-md/prose text-muted-foreground">{t.features.intro.join(t.space)}</p>
      </div>
      <div>
        <MailActions lang={lang} />
      </div>
    </div>
  );
}

/** The top of Mail's own page, laid out as Doppel's. */
export function MailHeader({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const mail = t.hero.mail;
  return (
    <header className={`${columnClass} pt-12 pb-8 lg:pt-20 lg:pb-10`}>
      <p className="mb-5 flex items-center gap-2 font-display text-2xl font-semibold tracking-heading">
        <ProductMark product="mail" /> Abnormal Mail
      </p>
      <HeroTitle className="text-section">{mail.titleLines.join(t.space)}</HeroTitle>
      <PageLead>{mail.description}</PageLead>
      <div className="mt-7">
        <MailActions lang={lang} />
      </div>
    </header>
  );
}
