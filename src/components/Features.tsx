import type { ReactNode } from "react";
import { Bento, BentoDescription, BentoTile, BentoTitle, BentoVisual } from "~/components/ui/bento";
import { BrandArrow } from "~/components/ui/brand-mark";
import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { TextLink } from "~/components/ui/text-link";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import type { Copy, IconName } from "~/i18n/types";
import { screens, screenSrc, screenSrcSet } from "~/lib/screens";
import { cn } from "~/lib/utils";
import { FeatureChapters } from "./FeatureChapters";
import { Icon } from "./Icon";
import { MaskedAddressSample } from "./MaskedAddressSample";
import { SectionIntro } from "./SectionIntro";
import { StatementLight } from "./StatementLight";
import { ThemedImage } from "./ThemedImage";

type Samples = Copy["features"]["samples"];

/**
 * A row of cards that fills what is left of its screen. Each card lies on three rows of the row's own grid (title, text,
 * picture), so the titles, the texts and the pictures of a row line up whatever their lengths, and the picture row
 * takes the height that is left: the cards end on the section's foot on a short screen and on a tall one alike.
 * `fillRows` is for the grid (one row of cards; two from `sm` where the cards wrap), `fillCard` for each card.
 */
const fillCard = "row-span-3 grid grid-rows-subgrid gap-y-0";
/** A sample standing in the middle of its picture, a little above it, clear of the fade at the picture's foot. */
const sampleStage = "flex h-full flex-col justify-center pb-10";

/** Micro-UI specimens for the everyday workflow items on warm paper. */
function workflowSample(icon: IconName, s: Samples): ReactNode {
  switch (icon) {
    case "inbox":
      return (
        <div className="flex flex-wrap gap-1.5">
          {s.inboxTabs.map((tab, index) => (
            <span
              key={tab}
              className={
                index === 0
                  ? "inline-flex items-center gap-2 rounded-control bg-foreground px-3 py-1.5 text-label font-medium text-background"
                  : "inline-flex items-center gap-2 rounded-control border border-border-strong px-3 py-1.5 text-label text-muted-foreground"
              }
            >
              {tab}
              <span className="font-mono text-2xs tabular-nums">{[3, 12, 5][index]}</span>
            </span>
          ))}
        </div>
      );
    case "undo":
      return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="ink inline-flex items-center gap-4 rounded-mark bg-ink px-3.5 py-2 text-label text-foreground">
            {s.sent}
            <span className="font-medium text-highlight underline underline-offset-4">{s.undo}</span>
          </span>
          <span className="font-mono text-label text-muted-foreground">{s.scheduled}</span>
        </div>
      );
    case "search":
      return (
        <div className="flex items-center justify-between gap-3 rounded-mark border border-border-strong bg-popover px-3 py-2 text-label">
          <code className="min-w-0 truncate font-mono text-foreground" lang="en">
            from:<span className="font-medium">alice</span> has:attachment
          </code>
          <span className="shrink-0 rounded-chip bg-indigo-soft px-2 py-0.5 font-mono text-2xs text-indigo-ink">
            {s.searchHits}
          </span>
        </div>
      );
    case "import":
      return (
        <div className="grid gap-2 font-mono text-label text-foreground/75" lang="en">
          <span className="flex flex-wrap justify-between gap-x-4 gap-y-1 whitespace-nowrap">
            <span>imap.gmail.com</span>
            <span className="tabular-nums">12,480 / 18,200</span>
          </span>
          <span className="block h-1.5 rounded-full bg-surface">
            <span className="block h-1.5 w-[68%] rounded-full bg-sage" />
          </span>
        </div>
      );
    case "filter":
      return (
        <p className="rounded-mark border border-border bg-popover px-3 py-2 text-label text-foreground/75">{s.rule}</p>
      );
    case "spark":
      return (
        <div className="flex flex-wrap gap-1.5">
          {s.ai.map((action) => (
            <span
              key={action}
              className="inline-flex items-center gap-1.5 rounded-control border border-border bg-popover px-2 py-1.5 text-label text-foreground"
            >
              <Icon name="spark" className="size-3 text-indigo" />
              {action}
            </span>
          ))}
        </div>
      );
    case "install":
      return (
        <span className="inline-flex items-center gap-2.5 rounded-mark border border-border bg-popover px-3 py-2 text-label text-foreground">
          <Icon name="install" className="size-3.5 text-muted-foreground" />
          {s.install}
        </span>
      );
    default:
      return null;
  }
}

/** Specimens inside the permanent deep-ink privacy chapter. */
function privacySample(icon: IconName, s: Samples): ReactNode {
  switch (icon) {
    case "lock":
      return (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-mark border border-border bg-background px-3 py-2.5 text-label">
          <span className="inline-flex items-center gap-2 text-sage">
            <Icon name="lock" className="size-3.5 shrink-0" />
            {s.encrypted}
          </span>
          <span className="shrink-0 font-mono text-2xs text-muted-foreground" lang="en">
            {s.encryptionSpec}
          </span>
        </div>
      );
    case "mask":
      return <MaskedAddressSample address={s.masked[0]} turnOff={s.masked[1]} restore={s.maskedRestore} />;
    case "key":
      return (
        <div className="flex items-center justify-between gap-3 rounded-mark border border-border bg-background px-3 py-2">
          <span
            className="font-mono text-xl tracking-[0.18em] whitespace-nowrap text-foreground tabular-nums"
            aria-hidden="true"
          >
            482 913
          </span>
          <span className="shrink-0 rounded-chip bg-indigo-soft px-2 py-0.5 text-2xs font-medium text-indigo-ink">
            {s.passkeyReady}
          </span>
        </div>
      );
    case "alert":
      return (
        <p className="flex gap-2.5 rounded-mark border border-border bg-background px-3 py-2.5 text-label/prose text-foreground">
          <Icon name="alert" className="mt-0.5 size-3.5 shrink-0 text-warning" />
          {s.suspicious}
        </p>
      );
    default:
      return null;
  }
}

/** A WebMail screenshot in a window on a lit panel, at close to its true size and cut by the panel's edges. */
function ScreenCrop({
  lang,
  screen,
  alt,
  className,
}: {
  lang: Lang;
  screen: "inbox" | "calendar";
  alt: string;
  className?: string;
}) {
  const shot = screens.find(({ key }) => key === screen)!;
  return (
    <div
      className={cn(
        "absolute w-[72rem] max-w-none overflow-hidden rounded-panel border border-border shadow-popover",
        className,
      )}
    >
      <ThemedImage
        className="block h-auto w-full"
        light={{ src: screenSrc(lang, shot.key, shot.width), srcSet: screenSrcSet(lang, shot) }}
        dark={{ src: screenSrc(lang, shot.key, shot.width, "dark"), srcSet: screenSrcSet(lang, shot, "dark") }}
        sizes="1152px"
        width={shot.width}
        height={shot.height}
        alt={alt}
      />
    </div>
  );
}

/**
 * What Abnormal Mail does, told in four chapters beside one picture: the split inbox, the calendar, undo and schedule, and
 * search. The section holds on screen for two screens of scroll while the chapters open one at a time and the picture
 * changes with them (FeatureChapters); on a phone and under reduced motion each chapter stands with its picture under it.
 */
export function Features({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const f = t.features;
  const tile = (icon: IconName) => f.items.find((item) => item.icon === icon)!;
  const s = f.samples;

  const chapters = [
    {
      key: "inbox",
      ...tile("inbox"),
      visual: (
        <>
          <ScreenCrop lang={lang} screen="inbox" alt={t.screens.inbox.alt} className="top-10 -left-11" />
          <div className="absolute bottom-10 left-10 rounded-panel bg-popover p-4 shadow-popover" aria-hidden="true">
            {workflowSample("inbox", s)}
          </div>
        </>
      ),
    },
    {
      key: "calendar",
      ...tile("calendar"),
      visual: <ScreenCrop lang={lang} screen="calendar" alt={t.screens.calendar.alt} className="top-10 -left-56" />,
    },
    {
      key: "undo",
      ...tile("undo"),
      visual: (
        <>
          <ScreenCrop lang={lang} screen="inbox" alt="" className="top-10 left-10 opacity-60" />
          <div className="absolute bottom-10 left-10 rounded-panel bg-popover p-4 shadow-popover" aria-hidden="true">
            {workflowSample("undo", s)}
          </div>
        </>
      ),
    },
    {
      key: "search",
      ...tile("search"),
      visual: (
        <>
          <ScreenCrop lang={lang} screen="inbox" alt="" className="top-24 -left-10 opacity-60" />
          <div className="absolute top-10 left-10 w-[min(26rem,calc(100%-5rem))]" aria-hidden="true">
            {workflowSample("search", s)}
          </div>
        </>
      ),
    },
  ];

  return (
    // "mail" is the header's link to this section, "features" an older anchor; both keep landing here.
    <section id="mail" aria-labelledby="features-title">
      <FeatureChapters
        id="features"
        title={f.title}
        titleId="features-title"
        intro={`${f.intro[0]}${t.space}${f.intro[1]}`}
        chapters={chapters.map(({ key, title, description, visual }) => ({ key, title, description, visual }))}
      />
    </section>
  );
}

/** The cards after the chapters: moving in, rules, AI and installing it, then the shorter list of what else is there. */
export function MoreFeatures({ lang }: { lang: Lang }) {
  const { t, path } = getCopy(lang);
  const f = t.features;
  const tile = (icon: IconName) => f.items.find((item) => item.icon === icon)!;
  const cards: readonly IconName[] = ["import", "filter", "spark", "install"];

  return (
    <Section id="more" aria-labelledby="features-more-title">
      <Container className="flex flex-1 flex-col">
        <SectionIntro title={f.more.heading} titleId="features-more-title" />
        {/* Two cards a row until there is room for four that still hold a sentence a line (1280px). The text keeps
            32px over its picture, and the pictures take the height the screen has left (fillCard). */}
        <Bento
          asChild
          className="flex-1 sm:grid-rows-[repeat(2,auto_auto_1fr)] lg:grid-cols-2 xl:grid-cols-4 xl:grid-rows-[auto_auto_1fr]"
        >
          <ul role="list">
            {cards.map((key) => {
              const item = tile(key);
              return (
                <BentoTile asChild key={key} className={fillCard}>
                  <li>
                    <BentoTitle>{item.title}</BentoTitle>
                    <BentoDescription className="mb-8">{item.description}</BentoDescription>
                    <BentoVisual aria-hidden="true" className="mt-0 min-h-36 xl:p-4 xl:pb-0">
                      <div className={sampleStage}>{workflowSample(key, f.samples)}</div>
                    </BentoVisual>
                  </li>
                </BentoTile>
              );
            })}
          </ul>
        </Bento>
        {/* The shorter list under its own heading: the same columns as the cards above it, so every entry starts on a
            card's left edge and the eight come out as full rows. */}
        <h3 className="mt-7 text-lead font-medium" id="features-also-title">
          {f.more.title}
        </h3>
        <ul
          role="list"
          className="mt-3 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-4"
          aria-labelledby="features-also-title"
        >
          {f.more.items.map((item) => (
            <li className="py-1.5 text-md text-foreground/80" key={item}>
              {item}
            </li>
          ))}
        </ul>
        <TextLink className="mt-5" href={path("/compare/")}>
          {f.compareLink} <Icon name="arrow" className="size-4" />
        </TextLink>
      </Container>
    </Section>
  );
}

/**
 * Privacy, over two screens: first its promise set large, lighting up word by word as it is read (StatementLight), then
 * the four things that keep it, each with a piece of the product.
 */
export function Privacy({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const f = t.features;
  const tile = (icon: IconName) => f.items.find((item) => item.icon === icon)!;
  const cards: readonly IconName[] = ["lock", "mask", "key", "alert"];

  return (
    <Section screens={2} id="privacy" aria-labelledby="privacy-title">
      <Container className="flex flex-1 flex-col">
        {/* The first screen is the title and the promise, the promise in the middle of what is left of it; the cards open
            the second screen, 120px under its top like any title. */}
        <div className="flex flex-col lg:min-h-[calc(100svh-12rem)]">
          <SectionIntro title={f.privacy.title} titleId="privacy-title" />
          <div className="flex flex-1 items-center">
            <StatementLight text={f.privacy.intro} />
          </div>
        </div>
        {/* Two cards a row, two rows: wide enough for each piece of the product to stand at its true size on one line, and
            together they fill the second screen, however tall it is (fillCard). */}
        <div className="flex flex-1 flex-col pt-16 lg:pt-48">
          <Bento asChild className="flex-1 sm:grid-rows-[repeat(2,auto_auto_1fr)] lg:grid-cols-2">
            <ul role="list">
              {cards.map((key) => {
                const item = tile(key);
                return (
                  <BentoTile asChild key={key} className={fillCard}>
                    <li>
                      <BentoTitle>{item.title}</BentoTitle>
                      <BentoDescription className="mb-8 max-w-[64ch]">{item.description}</BentoDescription>
                      <BentoVisual className="mt-0 min-h-36 lg:p-6 lg:pb-0">
                        <div className={sampleStage}>
                          <div className="max-w-sm">{privacySample(key, f.samples)}</div>
                        </div>
                      </BentoVisual>
                    </li>
                  </BentoTile>
                );
              })}
            </ul>
          </Bento>
        </div>
      </Container>
    </Section>
  );
}

/** Where it runs: WebMail, the desktop app and the mail apps already on a phone, each card the link to it. */
export function Apps({ lang }: { lang: Lang }) {
  const { t, links, path } = getCopy(lang);
  const f = t.features;
  const phone = screens.find(({ key }) => key === "phone")!;

  return (
    <Section id="apps" aria-labelledby="apps-title">
      <Container className="flex flex-1 flex-col">
        <SectionIntro title={f.platformsTitle} titleId="apps-title" />
        {/* The three cards fill what is left of the screen, their pictures taking the height (fillCard): more of the
            inbox and of the phone shows on a taller screen. */}
        <Bento asChild className="flex-1 sm:grid-rows-[repeat(2,auto_auto_1fr)] lg:grid-rows-[auto_auto_1fr]">
          <ul role="list">
            {f.platforms.map((platform) => (
              <li className={fillCard} key={platform.name}>
                <BentoTile asChild className={fillCard}>
                  <a href={platform.link ? links[platform.link] : path(platform.path ?? "/")}>
                    <BentoTitle asChild>
                      <h3 className="flex items-center justify-between gap-4">
                        {platform.name}
                        {platform.link === "webmail" ? (
                          <BrandArrow className="size-3.5 text-muted-foreground" />
                        ) : (
                          <Icon name="arrow" className="size-4 text-muted-foreground" />
                        )}
                      </h3>
                    </BentoTitle>
                    <BentoDescription className="mb-8">{platform.description}</BentoDescription>
                    <BentoVisual aria-hidden="true" className="mt-0 min-h-64 p-0 lg:min-h-80 lg:p-0">
                      {platform.icon === "phone" ? (
                        <div className="absolute top-8 left-1/2 w-56 -translate-x-1/2 overflow-hidden rounded-tile border-4 border-foreground/85 shadow-popover">
                          <ThemedImage
                            className="block h-auto w-full"
                            light={{ src: screenSrc(lang, phone.key, phone.width), srcSet: screenSrcSet(lang, phone) }}
                            dark={{
                              src: screenSrc(lang, phone.key, phone.width, "dark"),
                              srcSet: screenSrcSet(lang, phone, "dark"),
                            }}
                            sizes="224px"
                            width={phone.width}
                            height={phone.height}
                            alt=""
                          />
                        </div>
                      ) : platform.icon === "laptop" ? (
                        // A piece of the download page: the three systems and their downloads. With three cards a row
                        // under 1280px a row has room for the system's name and the arrow only.
                        <div className="absolute inset-x-8 inset-y-0 grid content-center gap-2 pb-10">
                          {[t.download.macos, t.download.windows, t.download.linux].map((system) => (
                            <span
                              className="flex items-center justify-between gap-4 rounded-mark bg-popover px-4 py-3 text-sm shadow-control"
                              key={system.name}
                            >
                              <span className="font-medium">{system.name}</span>
                              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
                                <span className="lg:max-xl:hidden">{system.download}</span>
                                <Icon name="arrow" className="size-3.5 rotate-90" />
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="absolute top-8 left-8 w-[44rem] overflow-hidden rounded-panel border border-border shadow-popover">
                          <ThemedImage
                            className="block h-auto w-full"
                            light={{
                              src: screenSrc(lang, "inbox", 1440),
                              srcSet: screenSrcSet(
                                lang,
                                screens.find(({ key }) => key === "inbox")!,
                              ),
                            }}
                            dark={{
                              src: screenSrc(lang, "inbox", 1440, "dark"),
                              srcSet: screenSrcSet(
                                lang,
                                screens.find(({ key }) => key === "inbox")!,
                                "dark",
                              ),
                            }}
                            sizes="704px"
                            width={1440}
                            height={900}
                            alt=""
                          />
                        </div>
                      )}
                    </BentoVisual>
                  </a>
                </BentoTile>
              </li>
            ))}
          </ul>
        </Bento>
      </Container>
    </Section>
  );
}
