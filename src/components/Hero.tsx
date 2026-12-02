import { Button } from "~/components/ui/button";
import { Container } from "~/components/ui/container";
import { HeroTitle, PageLead } from "~/components/ui/section-heading";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { screens, screenSrc, screenSrcSet } from "~/lib/screens";
import { AddressCheck } from "./AddressCheck";
import { ThemedImage } from "./ThemedImage";

/**
 * The first screen, and nothing else on it: what is sold and for whom on the left, Abnormal Mail itself on the right.
 * The words start on the page's left edge, the picture ends on its right one, and both start on the headline's top.
 * The picture is the real inbox at close to its true size on a lit panel, cut by the panel's edges and fading out at the
 * foot, with the address check as the one card floating on its lower left. On a phone the words come first and the
 * picture fills what is left of the screen.
 *
 * It enters once on load: the headline line by line, then the lead and the actions, then the picture settling, about a
 * second in all. Reduced motion shows it at rest.
 */
export function Hero({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const h = t.hero;
  const inbox = screens.find(({ key }) => key === "inbox")!;

  return (
    // "products" and "screens" were sections this one replaced: the ids keep saved links landing on it.
    <section
      className="flex min-h-[calc(100svh-3.5rem)] flex-col pt-10 pb-6 sm:min-h-[calc(100svh-4.5rem)] sm:pt-12 sm:pb-16"
      id="products"
      aria-labelledby="hero-title"
    >
      <Container className="grid flex-1 gap-10 lg:grid-cols-12 lg:gap-6" id="screens">
        <div className="lg:col-span-6 lg:pr-6">
          <HeroTitle id="hero-title">
            <span className="block animate-rise">{h.mail.titleLines[0]}</span>
            <span className="block animate-rise [animation-delay:90ms]">{h.mail.titleLines[1]}</span>
          </HeroTitle>
          <PageLead className="mt-6 animate-rise [animation-delay:200ms]">{h.mail.description}</PageLead>
          <div className="mt-10 flex animate-rise flex-wrap gap-3 [animation-delay:280ms] max-sm:grid max-sm:grid-cols-1">
            <Button asChild size="cta">
              <a href={links.shop}>{h.mail.buy}</a>
            </Button>
            <Button asChild size="cta" variant="secondary">
              <a href="#demo">{h.mail.explore}</a>
            </Button>
          </div>
          <p className="mt-6 animate-rise text-md text-muted-foreground [animation-delay:340ms]">{h.mail.fact}</p>
        </div>

        <div className="relative min-h-60 animate-rise [animation-delay:320ms] max-lg:-mx-0 lg:col-span-6">
          {/* The lit panel holding the inbox: the screenshot at close to its true size, cut by the panel's right and bottom edges. */}
          <div className="absolute inset-0 overflow-hidden rounded-tile bg-lit">
            <div className="absolute top-8 left-8 w-[68rem] max-w-none overflow-hidden rounded-panel border border-border shadow-popover mask-b-from-[calc(100%-6rem)] max-sm:top-5 max-sm:left-5 max-sm:w-[44rem]">
              <ThemedImage
                className="block h-auto w-full"
                light={{ src: screenSrc(lang, inbox.key, inbox.width), srcSet: screenSrcSet(lang, inbox) }}
                dark={{
                  src: screenSrc(lang, inbox.key, inbox.width, "dark"),
                  srcSet: screenSrcSet(lang, inbox, "dark"),
                }}
                sizes="(min-width: 1024px) 1088px, 704px"
                width={inbox.width}
                height={inbox.height}
                alt={t.screens.inbox.alt}
                priority
                fetchPriority="high"
              />
            </div>
          </div>
          {/* The one float card: check the address before buying. Desktop only; the pricing section has it everywhere.
              When there is no check to offer it renders nothing, and the card goes with it. */}
          <div className="absolute bottom-8 left-8 w-[min(26rem,calc(100%-4rem))] rounded-panel border border-border bg-popover p-5 shadow-popover empty:hidden max-lg:hidden">
            <AddressCheck
              className="w-full min-w-0"
              lang={lang}
              copy={t.pricing.check}
              shop={links.shop}
              pricing={links.pricing}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
