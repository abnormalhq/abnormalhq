import Link from "next/link";
import { Fragment } from "react";
import { BrandMark, BrandName } from "~/components/ui/brand-mark";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { fillTemplate } from "~/lib/template";
import { CurrentYear } from "./CurrentYear";
import { ServiceStatus } from "./ServiceStatus";

/**
 * The footer of every page, from the editorial design (editorial.css): the mark and the closing line with the small print
 * under it, the site's links in two columns under large headings, and the wordmark across the page's foot, rising into
 * place as it scrolls in (where the browser has scroll-driven animations; elsewhere it is simply there).
 */
export function Footer({ lang }: { lang: Lang }) {
  const { t, links, path } = getCopy(lang);
  const f = t.footer;
  const productLinks = f.productLinks.map(({ link, label }) => ({ href: links[link], label }));
  const supportLinks = f.supportLinks.map(({ link, label }) => ({ href: links[link], label }));
  const supportEmail = site.contact.email.trim();

  return (
    <footer className="j-footer">
      <div className="j-col">
        <div className="j-footer-cols">
          <div className="j-footer-brand-col">
            <BrandMark className="size-[35px] rounded-control" />
            <p className="j-footer-tagline">
              {t.closing.titleLines[0]}
              {t.space}
              {t.closing.titleLines[1]}
            </p>
            <div className="j-footer-meta">
              {/* Shown once the status is known; nothing while it is not (see ServiceStatus). */}
              <ServiceStatus copy={t.serviceStatus} href={links.status} />
              {supportEmail && (
                <a className="wrap-anywhere" href={`mailto:${supportEmail}`} aria-label={f.emailAria(supportEmail)}>
                  {supportEmail}
                </a>
              )}
              <span>
                {fillTemplate(f.copyright, {
                  // The prerendered year is a placeholder that CurrentYear replaces in the browser.
                  year: <CurrentYear buildYear={new Date().getFullYear()} />,
                }).map((part, index) => (
                  <Fragment key={index}>{part}</Fragment>
                ))}
              </span>
            </div>
          </div>
          <nav aria-label={f.productLabel}>
            <h2 className="j-footer-heading">{f.productLabel}</h2>
            <ul className="j-footer-links">
              {productLinks.map(({ href, label }) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
              <li>
                <Link href={path("/download/")}>{t.download.navLabel}</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={f.supportLabel}>
            <h2 className="j-footer-heading">{f.supportLabel}</h2>
            <ul className="j-footer-links">
              {supportLinks.map(({ href, label }) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
              <li>
                <Link href={path("/#faq")}>{f.faq}</Link>
              </li>
              {t.legalPages.map(({ path: page, label }) => (
                <li key={page}>
                  <Link href={path(page)}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="j-footer-wordmark-wrap" aria-hidden="true">
        <BrandName className="j-footer-wordmark text-[clamp(63px,17vw,245px)] leading-none font-bold tracking-[-0.05em]" />
      </div>
    </footer>
  );
}
