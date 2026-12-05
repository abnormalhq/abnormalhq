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
import { Start } from "./Start";

/**
 * Home page, shared by src/app/(en)/page.tsx (English) and src/app/(zh)/zh/page.tsx (Chinese), in the editorial design
 * (editorial.css): paper chapters and ink ones in turn on one narrow column, with two product shots across the page. What Mail
 * is and for whom, the real thing to try, what it does, its privacy, where it runs, the film, the plans, where to start and
 * the questions. The `j-home` wrapper also narrows the header and the footer to the same column.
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
      <PromoVideo lang={lang} />
      <PricingSection lang={lang} />
      <Start lang={lang} />
      <Faq lang={lang} />
    </div>
  );
}
