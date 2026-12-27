import {
  columnClass,
  postLinkClass,
  homeSectionClass,
  sectionTitleClass,
  sectionLeadClass,
  mediaInfoClass,
  summaryClass,
  disclosureClass,
} from "./site-classes";
import { ArrowRightIcon, ArrowUpRightIcon, PlusIcon } from "lucide-react";
import { configuredVideo, demoUrl, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { screens, screenSrc, screenSrcSet, type ScreenKey } from "~/lib/screens";
import { Demo } from "./Demo";
import { Icon } from "./Icon";
import { PromoVideo } from "./PromoVideo";
import { ThemedImage } from "./ThemedImage";
import { WebmailDemo } from "./WebmailDemo";

function Screen({ lang, name, preview = false }: { lang: Lang; name: ScreenKey; preview?: boolean }) {
  const screen = screens.find(({ key }) => key === name)!;
  return (
    <ThemedImage
      className={name === "calendar" ? "h-auto w-full max-md:min-w-360" : "h-auto w-full"}
      fetchPriority={preview ? "high" : undefined}
      light={{ src: screenSrc(lang, name, screen.width), srcSet: screenSrcSet(lang, screen) }}
      dark={{ src: screenSrc(lang, name, screen.width, "dark"), srcSet: screenSrcSet(lang, screen, "dark") }}
      sizes={
        name === "phone" ? (preview ? "(max-width: 425px) 90vw, 384px" : "300px") : "(max-width: 1422px) 90vw, 1280px"
      }
      width={screen.width}
      height={screen.height}
      alt={getCopy(lang).t.screens[name].alt}
    />
  );
}

export function ProductTour({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const video = configuredVideo(lang);
  const { inbox, calendar } = t.screens;
  const openDemo = (
    <a className={postLinkClass} href={demoUrl(lang)} target="_blank" rel="noopener">
      {t.demo.open} <ArrowUpRightIcon aria-hidden="true" />
    </a>
  );

  return (
    <Demo
      title={t.features.title}
      views={[
        {
          id: "screens",
          label: inbox.title,
          description: inbox.description,
          // Both variants are lazy, so the browser loads only the visible layout and theme.
          content: (
            <>
              <div className="max-sm:hidden">
                <Screen lang={lang} name="inbox" preview />
              </div>
              <div className="sm:hidden">
                <Screen lang={lang} name="phone" preview />
              </div>
            </>
          ),
        },
        {
          id: "calendar",
          label: calendar.title,
          description: calendar.description,
          content: <Screen lang={lang} name="calendar" />,
        },
        {
          id: "demo",
          label: t.demo.title,
          description: t.demo.description,
          content: (
            <>
              <WebmailDemo lang={lang} copy={t.demo} className="rounded-none border-0" />
              <div className={mediaInfoClass}>{openDemo}</div>
            </>
          ),
        },
        ...(video
          ? [
              {
                id: "video" as const,
                label: t.video.tab,
                description: t.video.description,
                content: <PromoVideo video={video} lang={lang} />,
              },
            ]
          : []),
      ]}
      fallback={
        <div className={mediaInfoClass}>
          {openDemo}
          {video && (
            <a className={postLinkClass} href={video.src}>
              {t.video.label} <ArrowUpRightIcon aria-hidden="true" />
            </a>
          )}
        </div>
      }
    />
  );
}

const highlights = new Set(["inbox", "mask", "calendar"]);

/** Three things about Mail under the tour on the home page; Mail's own page has them all. */
export function MailHighlights({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  return (
    <ul
      className={`${columnClass} grid grid-cols-3 gap-x-14 gap-y-8 pt-14 pb-[clamp(4.5rem,8vw,7.5rem)] max-md:grid-cols-1`}
    >
      {t.features.items
        .filter(({ icon }) => highlights.has(icon))
        .map(({ icon, title, description }) => (
          <li key={icon}>
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-2 text-md/prose text-muted-foreground">{description}</p>
          </li>
        ))}
    </ul>
  );
}

const introClass = "mb-[clamp(2rem,4vw,3.5rem)] flex flex-wrap items-center justify-between gap-5";
const detailsClass = "group border-t border-border";
const answerClass = "ml-9 pr-6 pb-6 leading-[1.7] text-muted-foreground";

// The three privacy topics have a dedicated section below.
const everyday = new Set(["undo", "search", "import", "filter", "spark", "inbox", "calendar", "key", "install"]);

export function Features({ lang }: { lang: Lang }) {
  const { t, links, path } = getCopy(lang);
  const f = t.features;
  const privacy = f.privacy;

  return (
    <>
      <section className={homeSectionClass} id="features" aria-labelledby="everyday-title">
        <div className={introClass}>
          <h2 id="everyday-title" className={sectionTitleClass}>
            {f.more.heading}
          </h2>
          <a className={postLinkClass} href={links.compare}>
            {f.compareLink} <ArrowRightIcon aria-hidden="true" />
          </a>
        </div>
        <div className="grid grid-cols-2 gap-x-[clamp(1.75rem,6vw,5rem)] max-md:grid-cols-1" id="more">
          {f.items
            .filter(({ icon }) => everyday.has(icon))
            .map(({ title, description, icon }) => (
              <details className={detailsClass} key={icon}>
                <summary className={summaryClass}>
                  <Icon name={icon} className="size-5 shrink-0 text-indigo" />
                  {title}
                  <PlusIcon className={disclosureClass} aria-hidden="true" />
                </summary>
                <p className={answerClass}>{description}</p>
              </details>
            ))}
          <details className={detailsClass}>
            <summary className={summaryClass}>
              <Icon name="mail" className="size-5 shrink-0 text-indigo" />
              {f.more.title}
              <PlusIcon className={disclosureClass} aria-hidden="true" />
            </summary>
            <ul className={answerClass}>
              {f.more.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      <section className="border-y border-border bg-sidebar" id="privacy" aria-labelledby="privacy-title">
        <div className={`${columnClass} py-[clamp(2.5rem,5vw,4rem)] text-md/body max-md:text-sm/body`}>
          <div className={introClass}>
            <h2 className={sectionTitleClass} id="privacy-title">
              {privacy.title}
            </h2>
            <a href={links.security} className={postLinkClass}>
              {privacy.action} <ArrowRightIcon aria-hidden="true" />
            </a>
          </div>
          <div className="grid grid-cols-3 gap-8 border-t border-border pt-10 max-md:grid-cols-1 max-md:gap-6 max-md:pt-6">
            {privacy.items.map(({ title, description }) => (
              <div key={title}>
                <h3 className="mb-2.5 text-xl/[1.2] font-[650]">{title}</h3>
                <p className="leading-[1.7] text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className={`${homeSectionClass} grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-x-[clamp(3rem,7vw,7rem)] gap-y-8 max-lg:gap-x-10 max-md:grid-cols-1`}
        id="apps"
        aria-labelledby="platforms-title"
      >
        <div className="self-end">
          <h2 className={sectionTitleClass} id="platforms-title">
            {f.platformsTitle}
          </h2>
          <p className={sectionLeadClass}>{f.platformsIntro}</p>
        </div>
        <div className="relative col-start-1 row-span-2 row-start-1 grid place-items-center self-stretch overflow-hidden rounded-tile bg-sidebar px-5 py-8 max-lg:self-center max-md:col-auto max-md:row-auto max-md:py-6 max-sm:hidden">
          {/* Follow the 390 × 844 screen so the corner controls stay inside the bezel. */}
          <div className="relative w-[min(100%,19.5rem)] overflow-hidden rounded-[9%/4.25%] border-[0.375rem] border-ink bg-card shadow-(--soft-shadow)">
            <Screen lang={lang} name="phone" />
          </div>
        </div>
        <ul className="self-start">
          {f.platforms.map(({ name, icon, action, path: page, link, description }) => (
            <li className="flex items-start gap-4 border-t border-border py-5 last:pb-0" key={name}>
              <Icon name={icon} className="size-6 shrink-0" />
              <div>
                <h3 className="mb-1 text-xl/[1.2] font-[650]">{name}</h3>
                <p className="leading-[1.7] text-muted-foreground">{description}</p>
                <a
                  className={`${postLinkClass} mt-[0.65rem] text-sm/body`}
                  href={link ? links[link] : path(page ?? "/")}
                >
                  {action}
                  {link === "webmail" ? <ArrowUpRightIcon aria-hidden="true" /> : <ArrowRightIcon aria-hidden="true" />}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
