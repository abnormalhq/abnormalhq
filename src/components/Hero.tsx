import { columnClass } from "./site-classes";
import { Button } from "~/components/ui/button";
import { ArrowRightIcon, MousePointer2Icon } from "lucide-react";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { HeroTitle } from "~/components/ui/section-heading";
import { HeroTrial } from "./HeroTrial";

const actionClass = "px-5 font-semibold max-sm:flex-auto max-sm:px-2 max-sm:text-sm";

export function Hero({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const mail = t.hero.mail;
  return (
    <section
      className={`${columnClass} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-8 pt-[clamp(3rem,6vw,5.5rem)] pb-[clamp(2rem,4vw,3.75rem)] max-[66rem]:grid-cols-1 max-[66rem]:gap-6`}
      id="products"
      aria-labelledby="hero-title"
    >
      <div>
        <HeroTitle id="hero-title">
          {mail.titleLines[0]}
          {t.space}
          <span className="whitespace-nowrap max-[30rem]:[&:lang(en)]:block">{mail.titleLines[1]}</span>
        </HeroTitle>
        <p className="mt-4.5 max-w-[28em] text-lead/body text-balance text-muted-foreground max-[30rem]:text-md/body [&:lang(zh)]:max-w-[24em] [&:lang(zh)]:leading-[1.7]">
          {mail.description}
        </p>
      </div>
      <div>
        <div className="flex flex-wrap gap-3 max-[30rem]:gap-2">
          <Button size="cta" className={actionClass} render={<a href={links.shop} />}>
            {mail.buy} <ArrowRightIcon aria-hidden="true" />
          </Button>
          <Button size="cta" variant="outline" className={actionClass} render={<a href="#demo" />}>
            <MousePointer2Icon aria-hidden="true" /> {mail.explore}
          </Button>
        </div>
        <HeroTrial
          lang={lang}
          copy={{ fact: mail.fact, action: mail.trialAction, defaultSize: t.pricing.trial.defaultSize }}
          register={links.register}
        />
      </div>
    </section>
  );
}
