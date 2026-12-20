import {
  postLinkClass,
  homeSectionClass,
  sectionTitleClass,
  sectionLeadClass,
  summaryClass,
  disclosureClass,
} from "./site-classes";
import { ArrowUpRightIcon, MessageCircleIcon, PlusIcon } from "lucide-react";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { InquiryButton } from "./InquiryDialog";

export function Faq({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  return (
    <section
      className={`${homeSectionClass} grid grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] items-start gap-[clamp(3rem,7vw,7rem)] max-lg:grid-cols-[1fr] max-md:gap-8`}
      id="faq"
      aria-labelledby="faq-title"
    >
      <div>
        <h2 className={sectionTitleClass} id="faq-title">
          {t.faq.title}
        </h2>
        <p className={sectionLeadClass}>{t.faq.description}</p>
        <div className="mt-5 flex flex-wrap items-start gap-x-6 gap-y-4 max-md:mt-3">
          <InquiryButton className={postLinkClass}>
            <MessageCircleIcon aria-hidden="true" /> {t.faq.contact}
          </InquiryButton>
          <a className={postLinkClass} href={links.help}>
            {t.faq.help} <ArrowUpRightIcon aria-hidden="true" />
          </a>
        </div>
      </div>
      <div>
        {t.faq.items.map(({ question, answer }) => (
          <details className="group border-t border-border last:border-b" key={question}>
            <summary className={summaryClass}>
              {question}
              <PlusIcon className={disclosureClass} aria-hidden="true" />
            </summary>
            <p className="pr-6 pb-6 leading-[1.7] text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
