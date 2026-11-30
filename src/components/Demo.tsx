import { Container } from "@/components/ui/container";
import { sectionSpaceClassName } from "@/components/ui/section-heading";
import type { Lang } from "@/data/site";
import { getCopy } from "@/i18n";
import { reveal } from "@/lib/reveal";
import { SectionIntro } from "./SectionIntro";
import { WebmailDemo } from "./WebmailDemo";

/**
 * "Try it yourself": the real WebMail on a sample mailbox (WebmailDemo, WebMail's /demo in a frame), under the feature wall. The heading
 * is rendered here on the server; the frame gets only the language and its title through props.
 */
export function Demo({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const d = t.demo;

  return (
    <section className="border-t border-border" id="demo" aria-labelledby="demo-title">
      <Container className={sectionSpaceClassName}>
        <SectionIntro eyebrow={d.eyebrow} title={d.title} titleId="demo-title">
          <p>{d.description}</p>
        </SectionIntro>
        <div {...reveal(1)}>
          <WebmailDemo lang={lang} label={d.label} />
        </div>
      </Container>
    </section>
  );
}
