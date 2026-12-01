import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { TextLink } from "~/components/ui/text-link";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { HomePricing } from "./HomePricing";
import { Icon } from "./Icon";
import { SectionIntro } from "./SectionIntro";
import { Included } from "./Included";

/**
 * The home page's "Plans and prices": the plans on sale with their live prices (read in the browser, see HomePricing), then what every
 * mailbox gets whatever the plan. The full comparison is on the pricing page, linked from here.
 */
export function PricingSection({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const p = t.pricing;
  return (
    // Two screens: the calculator and the trial on the first, what every mailbox gets on the second.
    <Section screens={2} id="pricing" aria-labelledby="pricing-title">
      {/* "services" was the mailbox types section this one replaced; the id keeps its saved links landing on the plans. */}
      <Container className="flex flex-1 flex-col" id="services">
        {/* The first screen holds the plans; what every mailbox gets opens the second, 120px under its top like any title. */}
        <div className="lg:min-h-[calc(100svh-12rem)]">
          <SectionIntro title={p.calculator.title} titleId="pricing-title">
            <p>
              {p.intro[0]}
              {t.space}
              {p.intro[1]}
            </p>
            <TextLink href={links.pricing}>
              {p.compareLink} <Icon name="arrow" className="size-3.5" />
            </TextLink>
          </SectionIntro>
          <HomePricing
            lang={lang}
            shop={links.shop}
            pricing={links.pricing}
            account={links.account}
            copy={{
              plan: p.plan,
              compare: p.compare,
              loading: p.loading,
              closedTitle: p.closedTitle,
              closedBody: p.closedBody,
              errorTitle: p.errorTitle,
              errorBody: p.errorBody,
              retry: p.retry,
              shopLink: p.shopLink,
              priceNote: p.priceNote,
              compareLink: p.compareLink,
              calculator: p.calculator,
              trial: p.trial,
            }}
          />
        </div>
        <div className="pt-16 lg:pt-48">
          <Included lang={lang} id="pricing-included-title" />
        </div>
      </Container>
    </Section>
  );
}
