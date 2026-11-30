import { Container } from "~/components/ui/container";
import { Disclosure, DisclosureContent, DisclosureList, DisclosureTrigger } from "~/components/ui/disclosure";
import { SectionTitle, sectionSpaceClassName } from "~/components/ui/section-heading";
import { TextLink } from "~/components/ui/text-link";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { reveal } from "~/lib/reveal";
import { cn } from "~/lib/utils";
import { Icon } from "./Icon";
import { InquiryButton } from "./InquiryDialog";

export function Faq({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  return (
    <section className="border-t border-border" id="faq" aria-labelledby="faq-title">
      <Container className={cn(sectionSpaceClassName, "grid gap-10 lg:grid-cols-[0.85fr_1.3fr] lg:gap-20")}>
        <div className="lg:pt-3" {...reveal()}>
          <SectionTitle className="mt-0" id="faq-title">
            {t.faq.title}
          </SectionTitle>
          <p className="mt-4 text-md/prose text-muted-foreground">{t.faq.description}</p>
          <InquiryButton>
            <TextLink asChild className="mt-6 lg:mt-8">
              <button type="button">
                {t.faq.contact} <Icon name="up-right" className="size-4" />
              </button>
            </TextLink>
          </InquiryButton>
          <p className="mt-4">
            <TextLink href={links.help}>
              {t.faq.help} <Icon name="arrow" className="size-4" />
            </TextLink>
          </p>
        </div>
        <DisclosureList {...reveal(1)}>
          {t.faq.items.map(({ question, answer }) => (
            <Disclosure key={question}>
              <DisclosureTrigger>
                <span className="flex-1 text-md/[1.7] font-medium">{question}</span>
              </DisclosureTrigger>
              <DisclosureContent className="mr-11 max-[23.4375rem]:mr-0">
                <p>{answer}</p>
              </DisclosureContent>
            </Disclosure>
          ))}
        </DisclosureList>
      </Container>
    </section>
  );
}
