import Link from "next/link";
import { Fragment } from "react";
import { Button } from "~/components/ui/button";
import { TextLink } from "~/components/ui/text-link";
import { Container } from "~/components/ui/container";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { fillTemplate } from "~/lib/template";
import { Brand } from "./Brand";
import { CurrentYear } from "./CurrentYear";
import { Icon } from "./Icon";
import { InquiryButton } from "./InquiryDialog";
import { ServiceStatus } from "./ServiceStatus";

const labelClass = "mb-4 text-label font-medium text-muted-foreground";
const linkClass = "link-draw text-md/[1.6] text-foreground/80 hover:text-foreground";

export function Footer({ lang }: { lang: Lang }) {
  const { t, links, path } = getCopy(lang);
  const f = t.footer;
  const productLinks = f.productLinks.map(({ link, label }) => ({ href: links[link], label }));
  const supportLinks = f.supportLinks.map(({ link, label }) => ({ href: links[link], label }));
  const supportEmail = site.contact.email.trim();

  return (
    // The close and the footer are one section on the lit ground, at least a screen tall: the closing line with the one
    // big button first, then the site's links, then the legal row, parted by space alone.
    <footer className="flex min-h-svh flex-col bg-lit pt-24 pb-10 sm:pt-30" aria-labelledby="closing-title">
      <Container className="flex flex-1 flex-col">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
          <h2
            className="font-display text-[clamp(2.5rem,1.4rem+4.4vw,5.5rem)] leading-[1.02] font-medium tracking-hero text-balance lg:col-span-8 [&:lang(zh)]:leading-[1.15] [&:lang(zh)]:tracking-normal"
            id="closing-title"
          >
            {t.closing.titleLines[0]}
            {t.space}
            <br className="hidden md:block" />
            {t.closing.titleLines[1]}
          </h2>
          <div className="lg:col-span-4 lg:self-end">
            <p className="text-lead text-pretty text-foreground/80">{t.closing.body}</p>
            <div className="mt-8 flex flex-wrap gap-3 max-sm:grid">
              <Button asChild size="cta" className="h-14 px-8 text-lg">
                <a href={links.shop}>
                  {t.closing.buy} <Icon name="arrow" className="size-4" />
                </a>
              </Button>
              <InquiryButton>
                <Button variant="secondary" size="cta" className="h-14 px-8 text-lg">
                  {t.closing.custom}
                </Button>
              </InquiryButton>
            </div>
          </div>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-x-6 gap-y-10 pt-20 md:items-start lg:grid-cols-12">
          <div className="col-span-full lg:col-span-6">
            <Brand lang={lang} />
            <p className="mt-4 text-md text-muted-foreground" lang="en">
              {f.tagline}
            </p>
          </div>
          <nav className="lg:col-span-2" aria-label={f.productLabel}>
            <p className={labelClass}>{f.productLabel}</p>
            <ul className="grid justify-items-start gap-3">
              {productLinks.map(({ href, label }) => (
                <li key={label}>
                  <a className={linkClass} href={href}>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link className={linkClass} href={path("/download/")}>
                  {t.download.navLabel}
                </Link>
              </li>
            </ul>
          </nav>
          <nav className="lg:col-span-2" aria-label={f.supportLabel}>
            <p className={labelClass}>{f.supportLabel}</p>
            <ul className="grid justify-items-start gap-3">
              {supportLinks.map(({ href, label }) => (
                <li key={label}>
                  <a className={linkClass} href={href}>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <Link className={linkClass} href={path("/#faq")}>
                  {f.faq}
                </Link>
              </li>
            </ul>
          </nav>
          <div className="col-span-full lg:col-span-2">
            <p className={labelClass}>{f.contactLabel}</p>
            {supportEmail && (
              <TextLink
                variant="inline"
                className="text-md/[1.6] font-medium wrap-anywhere"
                href={`mailto:${supportEmail}`}
                aria-label={f.emailAria(supportEmail)}
              >
                {supportEmail}
              </TextLink>
            )}
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-4 text-sm/[1.7] text-muted-foreground md:flex-row md:items-center md:justify-between md:gap-8">
          <span>
            {fillTemplate(f.copyright, {
              // The prerendered year is a placeholder that CurrentYear replaces in the browser.
              year: <CurrentYear buildYear={new Date().getFullYear()} />,
            }).map((part, index) => (
              <Fragment key={index}>{part}</Fragment>
            ))}
          </span>
          <div className="flex flex-col gap-3 md:items-end card:flex-row card:items-center card:gap-7">
            {/* Shown once the status is known; nothing while it is not (see ServiceStatus). */}
            <ServiceStatus copy={t.serviceStatus} href={links.status} />
            <p>
              <a
                className="inline-flex items-center gap-1.5 transition-colors duration-150 hover:text-foreground"
                href={links.shop}
              >
                {f.buyOnline} <Icon name="arrow" className="size-3.5" />
              </a>
            </p>
            <nav className="flex gap-5" aria-label={f.legalLabel}>
              {t.legalPages.map(({ path: page, label }) => (
                <Link className="transition-colors hover:text-foreground" href={path(page)} key={page}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </Container>
    </footer>
  );
}
