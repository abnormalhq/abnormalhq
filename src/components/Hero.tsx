import type { Lang } from "~/data/site";
import { Button } from "~/components/ui/button";
import { getCopy } from "~/i18n";
import { AddressCheck } from "./AddressCheck";
import { HeroTrial } from "./HeroTrial";

/**
 * The mark's nine cells in its 48×48 grid, as BrandMark draws them (src/components/ui/brand-mark.tsx): three rows of three
 * 7px squares, the top right one stepped up and out of line. Drawn one by one here so they can arrive one after another.
 */
const cells: readonly (readonly [number, number])[] = [
  [9, 12],
  [19, 12],
  [32, 9],
  [9, 22],
  [19, 22],
  [29, 22],
  [9, 32],
  [19, 32],
  [29, 32],
];

/**
 * The first screen, from the editorial design (editorial.css): the mark, the headline, the lead and the two actions, then
 * the address check, all on the page's one column. On load the mark's squares arrive one after another, the headline
 * rises, the lead and the actions fade in, and the check follows; reduced motion shows it all at rest.
 * The product picture that follows it is a band of its own (ProductBand), drawn by Home.
 */
export function Hero({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const h = t.hero;

  return (
    // "products" and "screens" were sections this one replaced: the ids keep saved links landing on it.
    <section className="j-hero" id="products" aria-labelledby="hero-title">
      <div className="j-container" id="screens">
        <svg className="j-hero-mark" viewBox="0 0 48 48" aria-hidden="true">
          <rect width="48" height="48" fill="#ffe14d" />
          {cells.map(([x, y], index) => (
            <rect
              className="j-mark-sq"
              style={{ animationDelay: `${index * 60}ms` }}
              x={x}
              y={y}
              width="7"
              height="7"
              fill="#141412"
              key={`${x}-${y}`}
            />
          ))}
        </svg>

        <div className="j-hero-title-wrap">
          <h1 className="j-hero-title" id="hero-title">
            {h.mail.titleLines[0]}
            {t.space}
            {h.mail.titleLines[1]}
          </h1>
        </div>

        <div className="j-hero-fade-group">
          <p className="j-hero-lead">{h.mail.description}</p>
          {/* The registry's buttons at their landing-page size: the page's one highlighter action, and the outline. */}
          <div className="j-hero-actions max-[23rem]:gap-2 max-[23rem]:*:w-full">
            <Button variant="highlight" size="cta" render={<a href={links.shop} />}>
              {h.mail.buy}
            </Button>
            <Button variant="outline" size="cta" render={<a href="#demo" />}>
              {h.mail.explore}
            </Button>
          </div>
          {/* The free trial is an offer of its own, so the line says so and leads to where it is claimed: only while the shop
              offers one, with its terms. */}
          <HeroTrial
            lang={lang}
            copy={{ fact: h.mail.fact, action: h.mail.trialAction, defaultSize: t.pricing.trial.defaultSize }}
            register={links.register}
          />
        </div>

        {/* Without a check to offer (the shop says so) the form renders nothing, and its box goes with it. */}
        <div className="j-checker empty:hidden">
          <AddressCheck lang={lang} copy={t.pricing.check} shop={links.shop} pricing={links.pricing} look="editorial" />
        </div>
      </div>
    </section>
  );
}
