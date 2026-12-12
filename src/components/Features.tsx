import { ArrowRightIcon, ArrowUpRightIcon, PlusIcon } from "lucide-react";
import { configuredVideo, demoUrl, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { screens, screenSrc, screenSrcSet, type ScreenKey } from "~/lib/screens";
import { Demo } from "./Demo";
import { Icon } from "./Icon";
import { PostageStamp } from "~/components/ui/coast-art";
import { PromoVideo } from "./PromoVideo";
import { ThemedImage } from "./ThemedImage";
import { WebmailDemo } from "./WebmailDemo";

function Screen({ lang, name }: { lang: Lang; name: ScreenKey }) {
  const screen = screens.find(({ key }) => key === name)!;
  return (
    <ThemedImage
      className="mail-screen"
      light={{ src: screenSrc(lang, name, screen.width), srcSet: screenSrcSet(lang, screen) }}
      dark={{ src: screenSrc(lang, name, screen.width, "dark"), srcSet: screenSrcSet(lang, screen, "dark") }}
      sizes={name === "phone" ? "260px" : "(max-width: 1250px) 90vw, 1160px"}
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
    <a className="post-link" href={demoUrl(lang)} target="_blank" rel="noopener">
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
          content: <Screen lang={lang} name="inbox" />,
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
              <WebmailDemo lang={lang} copy={t.demo} className="tour-interactive rounded-none border-0" />
              <div className="media-info">{openDemo}</div>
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
        <div className="media-info">
          {openDemo}
          {video && (
            <a className="post-link" href={video.src}>
              {t.video.label} <ArrowUpRightIcon aria-hidden="true" />
            </a>
          )}
        </div>
      }
    />
  );
}

// The three privacy topics have a dedicated section below.
const everyday = new Set(["undo", "search", "import", "filter", "spark", "inbox", "calendar", "key", "install"]);

export function Features({ lang }: { lang: Lang }) {
  const { t, links, path } = getCopy(lang);
  const f = t.features;
  const privacy = f.privacy;

  return (
    <>
      <section className="coast-wrap home-section highlights" id="features" aria-labelledby="everyday-title">
        <div className="home-intro">
          <h2 id="everyday-title" className="coast-title">
            {f.more.heading}
          </h2>
          <a className="post-link" href={links.compare}>
            {f.compareLink} <ArrowRightIcon aria-hidden="true" />
          </a>
        </div>
        <div className="everyday-list" id="more">
          {f.items
            .filter(({ icon }) => everyday.has(icon))
            .map(({ title, description, icon }) => (
              <details key={icon}>
                <summary>
                  <Icon name={icon} className="size-5" />
                  {title}
                  <PlusIcon className="disclosure" aria-hidden="true" />
                </summary>
                <p>{description}</p>
              </details>
            ))}
          <details>
            <summary>
              <Icon name="mail" className="size-5" />
              {f.more.title}
              <PlusIcon className="disclosure" aria-hidden="true" />
            </summary>
            <ul>
              {f.more.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      <section className="privacy-post" id="privacy" aria-labelledby="privacy-title">
        <div className="coast-wrap home-section">
          <div className="home-intro">
            <div>
              <h2 className="coast-title" id="privacy-title">
                {privacy.title}
              </h2>
              <a href={links.security} className="post-link">
                {privacy.action} <ArrowRightIcon aria-hidden="true" />
              </a>
            </div>
            <PostageStamp motif="lock" className="security-stamp" />
          </div>
          <div className="protection-list">
            {privacy.items.map(({ title, description }) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="coast-wrap home-section platforms" id="apps" aria-labelledby="platforms-title">
        <div className="phone-post">
          <ThemedImage
            className="absolute inset-0 size-full object-cover object-bottom"
            light={{ src: "/coast/day-mobile.webp" }}
            dark={{ src: "/coast/night-mobile.webp" }}
            alt=""
          />
          <div className="phone-preview">
            <Screen lang={lang} name="phone" />
          </div>
        </div>
        <div>
          <h2 className="coast-title" id="platforms-title">
            {f.platformsTitle}
          </h2>
          <p className="coast-lead">{f.platformsIntro}</p>
          <ul className="platform-list">
            {f.platforms.map(({ name, icon, action, path: page, link, description }) => (
              <li key={name}>
                <Icon name={icon} className="size-6" />
                <div>
                  <h3>{name}</h3>
                  <p>{description}</p>
                  <a className="post-link" href={link ? links[link] : path(page ?? "/")}>
                    {action}
                    {link === "webmail" ? (
                      <ArrowUpRightIcon aria-hidden="true" />
                    ) : (
                      <ArrowRightIcon aria-hidden="true" />
                    )}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
