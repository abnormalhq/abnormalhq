import { ChevronDownIcon } from "lucide-react";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
import { InquiryButton } from "./InquiryDialog";

/**
 * The questions, one under another between hairlines, each answer folded under its question. They are native <details>,
 * so they open without JavaScript and the browser's find-in-page opens the one it finds a match in. Contact and help sit at
 * the title's right.
 */
export function Faq({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  return (
    <section className="j-faq-chapter" id="faq" aria-labelledby="faq-title">
      <div className="j-container">
        <div className="j-start-head">
          <div>
            <h2 className="j-chapter-heading" id="faq-title">
              {t.faq.title}
            </h2>
            <p className="j-chapter-intro">{t.faq.description}</p>
          </div>
          <div className="j-start-links">
            <InquiryButton className="j-start-link">
              {t.faq.contact} <Icon name="up-right" className="size-3.5" />
            </InquiryButton>
            <a className="j-start-link" href={links.help}>
              {t.faq.help} <Icon name="arrow" className="size-3.5" />
            </a>
          </div>
        </div>
        <div className="j-faq-list">
          {t.faq.items.map(({ question, answer }) => (
            <details className="j-faq-item" key={question}>
              <summary className="j-faq-q">
                <span>{question}</span>
                <ChevronDownIcon className="j-faq-chevron size-4" aria-hidden="true" />
              </summary>
              <p className="j-faq-a">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
