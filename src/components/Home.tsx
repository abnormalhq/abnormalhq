import type { Lang } from "~/data/site";
import { homeStructuredData } from "~/lib/structured-data";
import { JsonLd } from "~/components/ui/json-ld";
import { Demo } from "./Demo";
import { Faq } from "./Faq";
import { Apps, Features, Privacy } from "./Features";
import { Hero } from "./Hero";
import { ProductBand } from "./ProductBand";
import { PricingSection } from "./PricingSection";
import { PromoVideo } from "./PromoVideo";

/**
 * Home page, rendered by src/app/[locale]/page.tsx for / (English) and /zh/ (Chinese), in the editorial design
 * (editorial.css): paper chapters and ink ones in turn on one narrow column, with two product shots across the page. What Mail
 * is and for whom, the real thing to try, what it does, its privacy, where it runs, the plans, the film and the questions.
 * The plans come before the film so a visitor who has read enough reaches the prices sooner; the ways in that "Start here"
 * listed are the header's and the footer's, so the page no longer repeats them, and its fragments land on the plans.
 */
export function Home({ lang }: { lang: Lang }) {
  return (
    <div className="j-home">
      <JsonLd data={homeStructuredData(lang)} />
      <Hero lang={lang} />
      <ProductBand lang={lang} variant="inbox" />
      <Demo lang={lang} />
      <ProductBand lang={lang} variant="calendar" />
      <Features lang={lang} />
      <Privacy lang={lang} />
      <Apps lang={lang} />
      {/* "start" and "how-it-works" were the sections the plans now stand in for; the ids keep saved links landing here. */}
      <div id="start">
        <div id="how-it-works">
          <PricingSection lang={lang} />
        </div>
      </div>
      <PromoVideo lang={lang} />
      <Faq lang={lang} />
    </div>
  );
}
