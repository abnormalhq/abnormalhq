import type { Lang } from "~/data/site";
import { homeStructuredData } from "~/lib/structured-data";
import { JsonLd } from "~/components/ui/json-ld";
import { Faq } from "./Faq";
import { Features, ProductTour } from "./Features";
import { Hero, MailIntro } from "./Hero";
import { PricingSection } from "./PricingSection";

export function Home({ lang }: { lang: Lang }) {
  return (
    <>
      <JsonLd data={homeStructuredData(lang)} />
      <Hero lang={lang} />
      <MailIntro lang={lang} />
      <ProductTour lang={lang} />
      <Features lang={lang} />
      <div id="start">
        <div id="how-it-works">
          <PricingSection lang={lang} />
        </div>
      </div>
      <Faq lang={lang} />
    </>
  );
}
