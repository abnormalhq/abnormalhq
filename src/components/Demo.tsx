import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { WebmailDemo } from "./WebmailDemo";

/** WebMail's demo on its own, full screen: where the chapter's button leads. */
const DEMO_PAGE = "https://webmail.abnormalhq.com/demo";

/**
 * "Try a sample mailbox", the first ink chapter: the real WebMail on a sample mailbox (WebmailDemo, WebMail's /demo in a
 * frame), set into the design's framed window, and under it the way to the same demo full screen.
 */
export function Demo({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const d = t.demo;

  return (
    <section className="j-chapter-dark j-sample-chapter" id="demo" aria-labelledby="demo-title">
      <div className="j-container">
        <h2 className="j-chapter-heading" id="demo-title">
          {d.title}
        </h2>
        <p className="j-chapter-intro">{d.description}</p>
        <div className="j-webmail-shell">
          <WebmailDemo className="h-full rounded-none border-0" lang={lang} label={d.label} />
        </div>
        <div className="j-sample-cta">
          <a className="j-pill j-pill-yellow" href={`${DEMO_PAGE}?${new URLSearchParams({ lang })}`}>
            {t.hero.mail.explore}
          </a>
        </div>
      </div>
    </section>
  );
}
