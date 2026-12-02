import { Bento, BentoDescription, BentoTile, BentoTitle } from "~/components/ui/bento";
import { BrandArrow } from "~/components/ui/brand-mark";
import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { TextLink } from "~/components/ui/text-link";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
import { SectionIntro } from "./SectionIntro";

/**
 * "Start here": the four ways in as four linked cards, each one whole a link that lifts under the pointer. The first,
 * buying a mailbox, is the usual way in, so it is the one card on the lit ground. The account links that matter less sit
 * under them as plain text links.
 */
export function Start({ lang }: { lang: Lang }) {
  const { t, links } = getCopy(lang);
  const s = t.start;
  const supportEmail = site.contact.email.trim();

  return (
    <Section id="start" aria-labelledby="start-title">
      {/* "how-it-works" was the activation steps section this one replaced; the id keeps its saved links landing here. */}
      <Container id="how-it-works">
        <SectionIntro title={s.title} titleId="start-title">
          <p>
            {s.intro[0]}
            {t.space}
            {s.intro[1]}
          </p>
        </SectionIntro>
        <Bento asChild className="lg:grid-cols-2 xl:grid-cols-4">
          <ul role="list">
            {s.entries.map((entry, index) => (
              <li className="flex" key={entry.title}>
                <BentoTile asChild className={entry.primary ? "w-full bg-lit" : "w-full"}>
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
                    <BentoDescription className="flex-1">{entry.description}</BentoDescription>
                    <span className="mt-8 inline-flex items-center gap-2 text-md font-medium">
                      {entry.action}
                      {entry.link === "webmail" ? (
                        <BrandArrow className="size-3.5 text-muted-foreground" />
                      ) : (
                        <Icon name="arrow" className="size-4 text-muted-foreground" />
                      )}
                    </span>
                  </a>
                </BentoTile>
              </li>
            ))}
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
