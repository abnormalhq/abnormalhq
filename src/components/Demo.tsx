import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { SectionIntro } from "./SectionIntro";
import { WebmailDemo } from "./WebmailDemo";

/**
 * "Try it yourself": the real WebMail on a sample mailbox (WebmailDemo, WebMail's /demo in a frame), right under the first
 * screen. The heading is rendered here on the server, its lead beside it, so the frame gets the height WebMail needs to
 * show its whole workspace, status bar included, in what is left of the one screen.
 */
export function Demo({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const d = t.demo;

  return (
    <Section id="demo" aria-labelledby="demo-title">
      <Container className="flex flex-1 flex-col">
        <SectionIntro title={d.title} titleId="demo-title" split>
          <p>{d.description}</p>
        </SectionIntro>
        <WebmailDemo
          className="h-auto min-h-[30rem] flex-1 max-md:h-auto max-md:min-h-[36rem]"
          lang={lang}
          label={d.label}
        />
      </Container>
    </Section>
  );
}
