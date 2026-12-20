import { homeSectionClass, postLinkClass, sectionTitleClass } from "./site-classes";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { AddressCheck } from "./AddressCheck";
import { HomePricing } from "./HomePricing";
import { Icon } from "./Icon";

/**
 * The home page's "Plans and prices": the plans on sale with their live prices (read in the browser, see HomePricing). The full
 * comparison, the calculator and what every mailbox gets are on the pricing page, linked from here.
 */
export function PricingSection({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const p = t.pricing;
  return (
    <section className="border-y border-border bg-sidebar" id="pricing" aria-labelledby="pricing-title">
      {/* "services" was the mailbox types section this one replaced; the id keeps its saved links landing on the plans. */}
      <div className={homeSectionClass} id="services">
        <div className="mb-12 grid grid-cols-[1fr_1fr] items-center gap-8 max-md:grid-cols-1">
          <div>
            <h2 className={sectionTitleClass} id="pricing-title">
              {p.title}
            </h2>
            <a className={`${postLinkClass} mt-4.5`} href={links.pricing}>
              {p.compareLink} <Icon name="arrow" className="size-4" />
            </a>
          </div>
          <AddressCheck
            className="w-full max-w-120 min-w-0 justify-self-end max-md:justify-self-start"
            lang={lang}
            copy={p.check}
            shop={links.shop}
            pricing={links.pricing}
          />
        </div>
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
            trial: p.trial,
          }}
        />
      </div>
    </section>
  );
}
