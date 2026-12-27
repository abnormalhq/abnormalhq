import { postLinkClass } from "./site-classes";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Brand } from "./Brand";
import { Coast } from "./Coast";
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
    <footer className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[clamp(14rem,31vw,30rem)]">
        <Coast time="day" wideOnly className="object-[50%_82%] dark:hidden" />
        <Coast time="night" wideOnly className="hidden object-[50%_82%] dark:block" />
      </div>
      <div className="relative mx-auto mt-[clamp(11rem,26vw,25rem)] w-[min(83rem,100%-1.5rem)] rounded-t-dialog bg-background px-[clamp(1rem,2.5vw,1.5rem)]">
        <div className="grid grid-cols-[2fr_repeat(3,1fr)] gap-8 py-18 text-muted-foreground max-lg:grid-cols-[repeat(3,1fr)] max-sm:grid-cols-[1fr_1fr] max-sm:gap-x-4 max-sm:py-10">
          <div className="max-lg:col-span-full">
            <Brand lang={lang} />
            <p className="my-4 text-md/body">{t.products.titleLines.join(t.space)}</p>
            {email && (
              <a className={postLinkClass} href={`mailto:${email}`} aria-label={intl("footer.emailAria", { email })}>
                {email}
              </a>
            )}
          </div>
          {groups.map(({ title, items }) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-4 text-md/body font-[650] text-foreground">{title}</h2>
              <ul>
                {items.map(({ href, label }) => (
                  <li key={href} className="not-first:mt-2.5">
                    <a href={href} className="decoration-[1.5px] underline-offset-[0.3em] hover:underline">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-[0.65rem] border-t border-border py-5.5 text-sm/body text-muted-foreground max-sm:gap-x-2 max-sm:[&>span]:basis-full">
          <span>
            {intl.rich("footer.copyright", { year: () => <CurrentYear buildYear={new Date().getFullYear()} /> })}
          </span>
          <ServiceStatus copy={t.serviceStatus} href={links.status} />
          <a
            href="#main"
            aria-label={f.backToTop}
            className="ms-auto grid size-10 place-items-center rounded-control border border-border bg-background text-foreground"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true">
              <path d="M7 1h2v2h2v2h2v2h2v2h-2V7h-2V5H9v10H7V5H5v2H3v2H1V7h2V5h2V3h2z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
