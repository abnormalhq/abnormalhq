import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Brand } from "./Brand";
import { CurrentYear } from "./CurrentYear";
import { ServiceStatus } from "./ServiceStatus";

export function Footer({ lang }: { lang: Lang }) {
  const { t, intl, links, path } = getCopy(lang);
  const f = t.footer;
  const email = site.contact.email.trim();
  const groups = [
    {
      title: f.productLabel,
      items: [
        ...f.productLinks.map(({ link, label }) => ({ href: links[link], label })),
        { href: path("/download/"), label: t.download.navLabel },
      ],
    },
    {
      title: f.supportLabel,
      items: [
        ...f.supportLinks.map(({ link, label }) => ({ href: links[link], label })),
        { href: path("/#faq"), label: f.faq },
      ],
    },
    { title: f.legalLabel, items: t.legalPages.map(({ path: page, label }) => ({ href: path(page), label })) },
  ];

  return (
    <footer className="site-foot">
      <div className="coast-wrap foot-columns">
        <div className="foot-identity">
          <Brand lang={lang} />
          <p>{t.hero.mail.titleLines.join(t.space)}</p>
          {email && (
            <a className="post-link" href={`mailto:${email}`} aria-label={intl("footer.emailAria", { email })}>
              {email}
            </a>
          )}
        </div>
        {groups.map(({ title, items }) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {items.map(({ href, label }) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="coast-wrap foot-line">
        <span>
          {intl.rich("footer.copyright", { year: () => <CurrentYear buildYear={new Date().getFullYear()} /> })}
        </span>
        <ServiceStatus copy={t.serviceStatus} href={links.status} />
        <a href="#main" aria-label={f.backToTop} className="foot-back">
          <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true">
            <path d="M7 1h2v2h2v2h2v2h2v2h-2V7h-2V5H9v10H7V5H5v2H3v2H1V7h2V5h2V3h2z" />
          </svg>
        </a>
      </div>
    </footer>
  );
}
