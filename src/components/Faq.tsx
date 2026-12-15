import { ArrowUpRightIcon, MessageCircleIcon, PlusIcon } from "lucide-react";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { InquiryButton } from "./InquiryDialog";

export function Faq({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  return (
    <section className="site-wrap home-section questions" id="faq" aria-labelledby="faq-title">
      <div>
        <h2 className="section-title" id="faq-title">
          {t.faq.title}
        </h2>
        <p className="section-lead">{t.faq.description}</p>
        <div className="question-links">
          <InquiryButton className="post-link">
            <MessageCircleIcon aria-hidden="true" /> {t.faq.contact}
          </InquiryButton>
          <a className="post-link" href={links.help}>
            {t.faq.help} <ArrowUpRightIcon aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="answer-list">
        {t.faq.items.map(({ question, answer }) => (
          <details key={question}>
            <summary>
              {question}
              <PlusIcon className="disclosure" aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
