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
      {/* A sheet standing over the lower edge of the coast, so the tabs keep a plain ground. */}
      <div className="relative mx-auto w-[min(83rem,100%-1.5rem)] rounded-dialog bg-background pt-1 pb-4 shadow-(--window-shadow) [--gutter:1rem]">
        <ProductTour lang={lang} />
      </div>
      <Features lang={lang} />
    </>
  );
}
