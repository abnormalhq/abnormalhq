import type { Lang } from "~/data/site";
import { homeStructuredData } from "~/lib/structured-data";
import { JsonLd } from "~/components/ui/json-ld";
import { Demo } from "./Demo";
import { Faq } from "./Faq";
import { Apps, Features, MoreFeatures, Privacy } from "./Features";
import { Hero } from "./Hero";
import { PricingSection } from "./PricingSection";
import { PromoVideo } from "./PromoVideo";
import { Start } from "./Start";

/**
 * Home page, shared by src/app/(en)/page.tsx (English) and src/app/(zh)/zh/page.tsx (Chinese).
 * One section a screen (two for the chapters, privacy and plans): what Mail is and for whom, the real thing to try, what
 * it does, its privacy, where it runs, the film, the plans, where to start and the questions. The closing line belongs
 * to the footer, which closes every page (Footer).
 */
export function Home({ lang }: { lang: Lang }) {
  return (
    <>
      <JsonLd data={homeStructuredData(lang)} />
      <Hero lang={lang} />
      <Demo lang={lang} />
      <Features lang={lang} />
      <MoreFeatures lang={lang} />
      <Privacy lang={lang} />
      <Apps lang={lang} />
      <PromoVideo lang={lang} />
      <PricingSection lang={lang} />
      <Start lang={lang} />
      <Faq lang={lang} />
    </>
  );
}
