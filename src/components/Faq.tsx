import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { SectionTitle } from "~/components/ui/section-heading";
import { TextLink } from "~/components/ui/text-link";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
import { InquiryButton } from "./InquiryDialog";

/**
 * The questions, open in full: every answer is on the page, in three columns under the title, so nothing waits behind a
 * click and the page's own search finds it. Contact and help sit at the title's right.
 */
export function Faq({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  return (
    <Section id="faq" aria-labelledby="faq-title">
      <Container className="grid content-start gap-x-6 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-12 lg:grid lg:grid-cols-12 lg:items-end lg:gap-6">
          <div className="lg:col-span-8">
            <SectionTitle id="faq-title">{t.faq.title}</SectionTitle>
            <p className="mt-5 max-w-[38rem] text-lead text-pretty text-foreground/80">{t.faq.description}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 lg:col-span-4 lg:mt-0 lg:justify-end">
            <InquiryButton>
              <TextLink asChild>
                <button type="button">
                  {t.faq.contact} <Icon name="up-right" className="size-4" />
                </button>
              </TextLink>
            </InquiryButton>
            <TextLink href={links.help}>
              {t.faq.help} <Icon name="arrow" className="size-4" />
            </TextLink>
          </div>
        </div>
        {/* Columns rather than a grid, so the long answers and the short ones even out and no row waits on its tallest. */}
        <dl className="gap-x-6 sm:columns-2 lg:col-span-12 lg:columns-3">
          {t.faq.items.map(({ question, answer }) => (
            <div className="mb-6 break-inside-avoid" key={question}>
              <dt className="text-lg/[1.4] font-medium text-balance">{question}</dt>
              <dd className="mt-1.5 text-md/[1.5] text-pretty text-muted-foreground">{answer}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
