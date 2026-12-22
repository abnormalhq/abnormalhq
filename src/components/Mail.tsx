import { JsonLd } from "~/components/ui/json-ld";
import type { Lang } from "~/data/site";
import { mailStructuredData } from "~/lib/structured-data";
import { Features, ProductTour } from "./Features";
import { MailHeader } from "./Hero";

/** Abnormal Mail's own page: what it is, the tour, then its features, privacy and apps. */
export function Mail({ lang }: { lang: Lang }) {
  return (
    <>
      <JsonLd data={mailStructuredData(lang)} />
      <MailHeader lang={lang} />
      <ProductTour lang={lang} />
      <Features lang={lang} />
    </>
  );
}
