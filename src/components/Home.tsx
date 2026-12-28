import { homeStructuredData } from "~/lib/structured-data";
import { JsonLd } from "~/components/ui/json-ld";
import { linksFor, type Lang } from "~/data/site";
import { DoppelIntro } from "./Doppel";
import { Faq } from "./Faq";
import { MailHighlights, ProductTour } from "./Features";
import { Hero, MailIntro } from "./Hero";
import { MovedSections } from "./MovedSections";
import { PricingSection } from "./PricingSection";

export function Home({ lang }: { lang: Lang }) {
  const { mail } = linksFor(lang);
  return (
    <>
      <JsonLd data={homeStructuredData(lang)} />
      {/* The Mail sections this page had before Mail got a page of its own, where they keep their ids. */}
      <MovedSections
        moved={{
          mail,
          features: `${mail}#features`,
          more: `${mail}#more`,
          privacy: `${mail}#privacy`,
          apps: `${mail}#apps`,
        }}
      />
      <Hero lang={lang} />
      <MailIntro lang={lang} />
      <ProductTour lang={lang} />
      <MailHighlights lang={lang} />
      <DoppelIntro lang={lang} />
      <div id="start">
        <div id="how-it-works">
          <PricingSection lang={lang} />
        </div>
      </div>
      <Faq lang={lang} />
    </>
  );
}
