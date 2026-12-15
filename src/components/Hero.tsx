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
    <section className="site-wrap mail-intro" id="products" aria-labelledby="hero-title">
      <div>
        <HeroTitle id="hero-title">
          {mail.titleLines[0]}
          {t.space}
          <span>{mail.titleLines[1]}</span>
        </HeroTitle>
        <p className="mail-lead">{mail.description}</p>
      </div>
      <div className="mail-actions">
        <div className="mail-links">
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
