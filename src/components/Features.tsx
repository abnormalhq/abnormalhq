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
      className="mail-screen"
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
      <section className="site-wrap home-section highlights" id="features" aria-labelledby="everyday-title">
        <div className="home-intro">
          <h2 id="everyday-title" className="section-title">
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
        <div className="site-wrap home-section">
          <div className="home-intro">
            <h2 className="section-title" id="privacy-title">
              {privacy.title}
            </h2>
            <a href={links.security} className="post-link">
              {privacy.action} <ArrowRightIcon aria-hidden="true" />
            </a>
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

      <section className="site-wrap home-section platforms" id="apps" aria-labelledby="platforms-title">
        <div className="platform-intro">
          <h2 className="section-title" id="platforms-title">
            {f.platformsTitle}
          </h2>
          <p className="section-lead">{f.platformsIntro}</p>
        </div>
        <div className="phone-post max-sm:hidden">
          <div className="phone-preview">
            <Screen lang={lang} name="phone" />
          </div>
        </div>
        <ul className="platform-list">
          {f.platforms.map(({ name, icon, action, path: page, link, description }) => (
            <li key={name}>
              <Icon name={icon} className="size-6" />
              <div>
                <h3>{name}</h3>
                <p>{description}</p>
                <a className="post-link" href={link ? links[link] : path(page ?? "/")}>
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
