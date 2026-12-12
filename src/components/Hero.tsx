import { ArrowDownIcon, ArrowRightIcon, PlayIcon } from "lucide-react";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { FlyingLetter } from "~/components/ui/coast-art";
import { HeroTrial } from "./HeroTrial";

export function Hero({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const mail = t.hero.mail;
  return (
    <section className="seaside" id="products" aria-labelledby="hero-title">
      <div className="seaside-copy">
        <FlyingLetter className="flying-letter" />
        <h1 id="hero-title">
          {mail.titleLines[0]}
          {t.space}
          <span>{mail.titleLines[1]}</span>
        </h1>
        <p className="seaside-lead">{mail.description}</p>
        <div className="seaside-actions">
          <a className="post-button" href={links.shop}>
            {mail.buy} <ArrowRightIcon aria-hidden="true" />
          </a>
          <a className="post-button post-button-paper" href="#demo">
            <PlayIcon aria-hidden="true" fill="currentColor" /> {mail.explore}
          </a>
        </div>
        <HeroTrial
          lang={lang}
          copy={{ fact: mail.fact, action: mail.trialAction, defaultSize: t.pricing.trial.defaultSize }}
          register={links.register}
        />
      </div>
      <a className="scroll-coast" href="#mail" aria-label={t.products.items[0]!.action}>
        <ArrowDownIcon aria-hidden="true" />
      </a>
    </section>
  );
}
