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
 * The left column holds the screen's whole height: the words at its top and, from 1024px, the address check at its foot,
 * on the picture's bottom line, so a tall screen has no empty corner under the words.
 * The picture is the real inbox on a lit panel, cut by the panel's right and bottom edges. From 1024px it is as tall as
 * the panel, so it grows with the screen and never leaves bare ground under it. On a phone the words come first and the
 * picture fills what is left of the screen, fading out at its foot.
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
        <div className="flex flex-col lg:col-span-6 lg:pr-6">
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
          {/* Check the address before buying, at the foot of the column. Desktop only; the pricing section has it at every
              width. When there is no check to offer it renders nothing, and its box goes with it. */}
          <div className="mt-auto w-full max-w-104 animate-rise pt-10 [animation-delay:400ms] empty:hidden max-lg:hidden">
            <AddressCheck
              className="w-full min-w-0"
              lang={lang}
              copy={t.pricing.check}
              shop={links.shop}
              pricing={links.pricing}
            />
          </div>
        </div>

        <div className="relative min-h-60 animate-rise [animation-delay:320ms] max-lg:-mx-0 lg:col-span-6">
          {/* The lit panel holding the inbox, cut by the panel's right and bottom edges. From 1024px the window runs
              40px past the panel's foot and takes its width from that height (8:5, the screenshot's shape), at least
              960px wide so its text stays readable on a short screen. */}
          <div className="absolute inset-0 overflow-hidden rounded-tile bg-lit">
            <div className="absolute top-8 left-8 w-[68rem] max-w-none overflow-hidden rounded-panel border border-border shadow-popover max-lg:mask-b-from-[calc(100%-6rem)] max-sm:top-5 max-sm:left-5 max-sm:w-[44rem] lg:-bottom-10 lg:aspect-[8/5] lg:w-auto lg:min-w-240">
              <ThemedImage
                className="block h-auto w-full lg:h-full lg:object-cover lg:object-top-left"
                light={{ src: screenSrc(lang, inbox.key, inbox.width), srcSet: screenSrcSet(lang, inbox) }}
                dark={{
                  src: screenSrc(lang, inbox.key, inbox.width, "dark"),
                  srcSet: screenSrcSet(lang, inbox, "dark"),
                }}
                sizes="(min-width: 1024px) max(960px, 150svh), 704px"
                width={inbox.width}
                height={inbox.height}
                alt={t.screens.inbox.alt}
                priority
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
