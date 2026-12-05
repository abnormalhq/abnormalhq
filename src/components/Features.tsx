import Link from "next/link";
import type { ReactNode } from "react";
import { BrandArrow } from "~/components/ui/brand-mark";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import type { Copy, IconName } from "~/i18n/types";
import { screens, screenSrc, screenSrcSet, type ScreenKey } from "~/lib/screens";
import { Icon } from "./Icon";
import { ThemedImage } from "./ThemedImage";

type Samples = Copy["features"]["samples"];

/**
 * The small picture under each feature card, from the editorial design (editorial.css): one quiet card of the product
 * drawn with the copy's sample words. The pictures only illustrate what the descriptions say, so they are hidden from
 * assistive technology.
 */
function vignette(icon: IconName, s: Samples): ReactNode {
  switch (icon) {
    case "inbox":
      return (
        <div className="j-vig-card">
          {s.inboxTabs.map((tab, index) => (
            <div className="j-vig-row" key={tab}>
              <span>{tab}</span>
              {index === 0 ? (
                <span className="j-badge-new">12</span>
              ) : (
                <span className="j-vig-muted">{index === 1 ? 3 : 1}</span>
              )}
            </div>
          ))}
        </div>
      );
    case "undo":
      return (
        <div className="j-vig-chips">
          <span className="j-pill j-pill-outline h-[34px] bg-(--j-card) text-xs">{s.scheduled}</span>
          <span className="j-pill h-[34px] bg-(--j-dark-raised) text-xs text-(--j-yellow)">
            {s.sent} · {s.undo}
          </span>
        </div>
      );
    case "calendar":
      return (
        <div className="j-vig-card max-w-[250px]">
          <div className="flex justify-between gap-3">
            <strong className="font-semibold">{s.events[4]?.title}</strong>
            <span className="j-vig-muted">{s.weekdays[2]} 10:00</span>
          </div>
          <div className="j-vig-cal-grid">
            {s.weekdays.map((day, index) => (
              <span className={index === 2 ? "j-vig-cal-day j-ringed" : "j-vig-cal-day"} key={day}>
                {11 + index}
              </span>
            ))}
          </div>
        </div>
      );
    case "search":
      return (
        <div className="j-vig-card j-vig-mono flex items-center gap-2">
          <Icon name="search" className="size-3.5 shrink-0 text-(--j-label)" />
          <span className="flex-1" lang="en">
            from:maya has:attachment
          </span>
          <span className="j-vig-muted font-sans">{s.searchHits}</span>
        </div>
      );
    case "alert":
      return (
        <div className="j-vig-card flex items-start gap-2.5">
          <Icon name="shield" className="size-3.5 shrink-0 text-(--j-taken)" />
          <span>{s.suspicious}</span>
        </div>
      );
    case "key":
      return (
        <div className="j-vig-card flex max-w-[240px] items-center justify-between">
          <span>{s.passkeyReady}</span>
          <span className="size-2.5 rounded-full bg-(--j-yellow)" />
        </div>
      );
    case "import":
      return (
        <div className="j-vig-card">
          <div className="j-vig-muted mb-1">{s.importFrom}</div>
          {["Gmail", "QQ Mail", "163", "IMAP"].map((name) => (
            <div className="j-vig-row" key={name}>
              <span lang="en">{name}</span>
              <span className="j-vig-ok">{s.importReady}</span>
            </div>
          ))}
        </div>
      );
    case "filter":
      return (
        <div className="j-vig-card flex items-center justify-between gap-3">
          <span>{s.rule}</span>
          <span className="j-vig-toggle" />
        </div>
      );
    case "install":
      return (
        <div className="j-vig-card">
          <div>{s.install}</div>
          <div className="j-vig-muted mt-1" lang="en">
            webmail.abnormalhq.com
          </div>
          <div className="mt-3 flex justify-end">
            <span className="j-vig-button j-vig-button-ink">{s.install}</span>
          </div>
        </div>
      );
    case "lock":
      return (
        <div className="j-vig-card">
          <div lang="en">{s.encryptionSpec}</div>
          <div className="j-vig-button mt-2 bg-(--j-surface)">{s.encrypted}</div>
        </div>
      );
    case "mask":
      return (
        <div className="j-vig-card">
          <div className="j-vig-mono j-vig-small mb-2 wrap-anywhere">{s.masked[0]}</div>
          <div className="flex items-center justify-between">
            <span>{s.masked[1]}</span>
            <span className="j-vig-toggle" />
          </div>
        </div>
      );
    case "spark":
      return (
        <div className="j-vig-chips">
          {s.ai.map((action) => (
            <span className="j-vig-card j-vig-chip" key={action}>
              {action}
            </span>
          ))}
        </div>
      );
    default:
      return null;
  }
}

/**
 * "Everything a mailbox should do": every feature as a card, its title and description over its small picture, two to
 * a row; then the smaller things every mailbox does, as a ruled list; then the way on to the comparison page.
 */
export function Features({ lang }: { lang: Lang }) {
  const { t, path } = getCopy(lang);
  const f = t.features;

  return (
    // "mail" is where the header's "Mail" points; "features" and "more" keep older links landing here.
    <section className="j-features-chapter" id="mail" aria-labelledby="features-title">
      <div className="j-container" id="features">
        <h2 className="j-chapter-heading" id="features-title">
          {f.title}
        </h2>
        <p className="j-chapter-intro">
          {f.intro[0]}
          {t.space}
          {f.intro[1]}
        </p>
        <div className="j-feature-grid">
          {f.items.map((item) => (
            <article className="j-feature-card" key={item.title}>
              <div className="j-feature-card-text">
                <h3 className="j-feature-title">{item.title}</h3>
                <p className="j-feature-desc">{item.description}</p>
              </div>
              <div className="j-vignette-band" aria-hidden="true">
                {vignette(item.icon, f.samples)}
              </div>
            </article>
          ))}
        </div>
        <h3 className="sr-only">{f.more.title}</h3>
        <ul className="j-also-grid" id="more" role="list">
          {f.more.items.map((item) => (
            <li className="j-also-item" key={item}>
              <span className="j-also-title">{item}</span>
            </li>
          ))}
        </ul>
        <p className="j-compare-link">
          <Link className="j-start-link" href={path("/compare/")}>
            {f.compareLink} <Icon name="arrow" className="size-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}

/** "Private and protected out of the box": the second ink chapter, three promises under the mark in highlighter. */
export function Privacy({ lang }: { lang: Lang }) {
  const { t } = getCopy(lang);
  const p = t.features.privacy;

  return (
    <section className="j-chapter-dark j-privacy-chapter" id="privacy" aria-labelledby="privacy-title">
      <div className="j-container">
        <svg className="j-privacy-mark" width="24" height="24" viewBox="7 7 34 34" aria-hidden="true">
          <path
            d="M9 12h7v7h-7ZM19 12h7v7h-7ZM32 9h7v7h-7ZM9 22h7v7h-7ZM19 22h7v7h-7ZM29 22h7v7h-7ZM9 32h7v7h-7ZM19 32h7v7h-7ZM29 32h7v7h-7Z"
            fill="#f4d939"
          />
        </svg>
        <h2 className="j-chapter-heading" id="privacy-title">
          {p.title}
        </h2>
        <div className="j-privacy-grid">
          {p.items.map((item) => (
            <div key={item.title}>
              <h3 className="j-privacy-title">{item.title}</h3>
              <p className="j-privacy-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** One WebMail screenshot, in its dark version on either theme: the design draws the devices dark on the paper. */
function Screen({ lang, name, sizes }: { lang: Lang; name: ScreenKey; sizes: string }) {
  const screen = screens.find(({ key }) => key === name)!;
  return (
    <ThemedImage
      className="j-device-screen"
      light={{ src: screenSrc(lang, screen.key, screen.width, "dark"), srcSet: screenSrcSet(lang, screen, "dark") }}
      sizes={sizes}
      width={screen.width}
      height={screen.height}
      alt=""
    />
  );
}

/**
 * "Use it anywhere": the three places a mailbox opens, as three devices stacked down the column (a browser, the desktop
 * app's window and a phone), each showing the real WebMail and named under it with its way in.
 */
export function Apps({ lang }: { lang: Lang }) {
  const { t, links, path } = getCopy(lang);
  const f = t.features;
  const [web, desktop, phone] = f.platforms;

  const caption = (platform: (typeof f.platforms)[number] | undefined) => {
    if (!platform) return null;
    const href = platform.link ? links[platform.link] : path(platform.path ?? "/");
    return (
      <div className="j-device-caption">
        <h3 className="j-device-name">{platform.name}</h3>
        <p className="j-device-desc">{platform.description}</p>
        <p className="j-device-action">
          <a className="j-start-link" href={href}>
            {platform.action}
            {platform.link === "webmail" ? (
              <BrandArrow className="size-3" />
            ) : (
              <Icon name="arrow" className="size-3.5" />
            )}
          </a>
        </p>
      </div>
    );
  };

  return (
    <section className="j-anywhere-chapter" id="apps" aria-labelledby="platforms-title">
      <div className="j-container">
        <h2 className="j-chapter-heading" id="platforms-title">
          {f.platformsTitle}
        </h2>
        <p className="j-chapter-intro">{f.platformsIntro}</p>
        <div className="j-devices-stack">
          <div className="j-device">
            <div className="j-mini-browser" aria-hidden="true">
              <div className="j-mini-browser-bar">
                <strong className="tracking-[-0.4px]">abnormal.</strong>
                <span lang="en">webmail.abnormalhq.com</span>
              </div>
              <Screen lang={lang} name="calendar" sizes="(min-width: 640px) 610px, 100vw" />
            </div>
            {caption(web)}
          </div>
          <div className="j-device">
            <div className="j-mini-desktop" aria-hidden="true">
              <div className="j-mini-desktop-titlebar">
                <span className="j-win-dot" />
                <span className="j-win-dot" />
                <span className="j-win-dot" />
                <span className="ml-2" lang="en">
                  Abnormal Mail — macOS, Windows &amp; Linux
                </span>
              </div>
              <Screen lang={lang} name="inbox" sizes="(min-width: 640px) 610px, 100vw" />
            </div>
            {caption(desktop)}
          </div>
          <div className="j-device">
            <div className="j-phone-frame" aria-hidden="true">
              <div className="j-phone-status">
                <span>9:41</span>
                <span>5G · 100%</span>
              </div>
              <Screen lang={lang} name="phone" sizes="242px" />
            </div>
            {caption(phone)}
          </div>
        </div>
      </div>
    </section>
  );
}
