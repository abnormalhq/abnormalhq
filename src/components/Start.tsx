import { Bento, BentoDescription, BentoTile, BentoTitle, BentoVisual } from "~/components/ui/bento";
import { BrandArrow } from "~/components/ui/brand-mark";
import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { TextLink } from "~/components/ui/text-link";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
import { SectionIntro } from "./SectionIntro";

/**
 * A card on five rows of its row's own grid (label, title, text, action, picture): the parts of the four cards line up
 * whatever their lengths, and the picture row takes the height the screen has left.
 */
const fillCard = "row-span-5 grid grid-rows-subgrid gap-y-0";

/**
 * "Start here": the four ways in as four linked cards, each one whole a link that lifts under the pointer, with the
 * address it leads to in an address bar at its foot, so a visitor sees where each goes before clicking. The cards fill
 * what is left of the screen. The account links that matter less sit under them as plain text links.
 */
export function Start({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const s = t.start;
  const supportEmail = site.contact.email.trim();

  return (
    <Section id="start" aria-labelledby="start-title">
      {/* "how-it-works" was the activation steps section this one replaced; the id keeps its saved links landing here. */}
      <Container className="flex flex-1 flex-col" id="how-it-works">
        <SectionIntro title={s.title} titleId="start-title">
          <p>
            {s.intro[0]}
            {t.space}
            {s.intro[1]}
          </p>
        </SectionIntro>
        {/* The cards take the height the screen has left, each with its way in on its foot. */}
        <Bento
          asChild
          className="flex-1 sm:grid-rows-[repeat(2,auto_auto_auto_auto_1fr)] lg:grid-cols-2 xl:grid-cols-4 xl:grid-rows-[auto_auto_auto_auto_1fr]"
        >
          <ul role="list">
            {s.entries.map((entry, index) => {
              const address = new URL(links[entry.link], site.url);
              const page = address.pathname.replace(/\/$/, "");
              return (
                <li className={fillCard} key={entry.title}>
                  <BentoTile asChild className={fillCard}>
                    <a href={links[entry.link]}>
                      <span className="flex items-center justify-between gap-3 text-label text-muted-foreground">
                        <span className="tabular-nums" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{entry.eyebrow}</span>
                      </span>
                      <BentoTitle asChild>
                        <h3 className="mt-10">{entry.title}</h3>
                      </BentoTitle>
                      <BentoDescription>{entry.description}</BentoDescription>
                      <span className="mt-6 inline-flex items-center gap-2 text-md font-medium">
                        {entry.action}
                        {entry.link === "webmail" ? (
                          <BrandArrow className="size-3.5 text-muted-foreground" />
                        ) : (
                          <Icon name="arrow" className="size-4 text-muted-foreground" />
                        )}
                      </span>
                      {/* Where the card leads, as a browser's address bar would show it. */}
                      <BentoVisual aria-hidden="true" className="min-h-28 xl:p-4 xl:pb-0">
                        <div className="flex h-full flex-col justify-center pb-10">
                          <span
                            className="flex items-center gap-2.5 rounded-control border border-border bg-popover px-3 py-2 font-mono text-label shadow-control xl:gap-2 xl:px-2.5 xl:text-2xs"
                            lang="en"
                          >
                            <Icon name={entry.icon} className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="flex min-w-0 flex-wrap">
                              <span className="text-muted-foreground">{address.host}</span>
                              <span>{page}</span>
                            </span>
                          </span>
                        </div>
                      </BentoVisual>
                    </a>
                  </BentoTile>
                </li>
              );
            })}
          </ul>
        </Bento>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          {s.secondary.map(({ link, label }) => (
            <TextLink className="wrap-anywhere" href={links[link]} key={link}>
              {label} <Icon name="up-right" className="size-4" />
            </TextLink>
          ))}
          {supportEmail && (
            <TextLink className="wrap-anywhere" href={`mailto:${supportEmail}`}>
              {s.support} {supportEmail}
            </TextLink>
          )}
        </div>
      </Container>
    </Section>
  );
}
