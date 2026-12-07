/**
 * HTML skeleton shared by both languages: theme script, font preloads, skip link, header, footer and the inquiry dialog.
 * The root layout of every page (src/app/[locale]/layout.tsx), for / (English) and /zh/ (Chinese), only hands the language to this.
 */
import { SkipLink } from "~/components/ui/skip-link";
import { ThemeScript } from "~/components/ui/theme-script";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { clientMessages } from "~/i18n/client-messages";
import { BentoTile } from "~/components/ui/bento";
import { BrandArrow } from "~/components/ui/brand-mark";
import { linksFor, type LinkKey } from "~/data/site";
import { screens, screenSrc, screenSrcSet } from "~/lib/screens";
import { Brand } from "./Brand";
import { ThemedImage } from "./ThemedImage";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { InquiryProvider } from "./InquiryDialog";
import { QueryProvider } from "./QueryProvider";
import "~/styles/global.css";

const fontOptions = { as: "font", type: "font/woff2", crossOrigin: "anonymous" } as const;

export function SiteLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { t, path } = getCopy(lang);
  const links = linksFor(lang);
  const legalPage = (page: string) => {
    const { label } = t.legalPages.find(({ path: candidate }) => candidate === page)!;
    return { href: path(page), label };
  };
  // Text and display lines are Manrope and the wordmark Bricolage Grotesque, both from the theme's fonts in public/fonts.
  preload("/fonts/Manrope-Variable.woff2", fontOptions);
  preload("/fonts/BricolageGrotesque-Variable.woff2", fontOptions);
  const inbox = screens.find(({ key }) => key === "inbox")!;
  const footerLinks = (list: readonly { link: LinkKey; label: string }[], keys: readonly LinkKey[]) =>
    keys.flatMap((key) =>
      list.filter(({ link }) => link === key).map(({ link, label }) => ({ href: links[link], label })),
    );

  return (
    // suppressHydrationWarning: ThemeScript rewrites data-theme and color-scheme on <html> before hydration.
    <html lang={t.htmlLang} suppressHydrationWarning>
      {/* This is the App Router root layout skeleton; it only lives under components/, so the path-based rule mistakes it for Pages Router. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {/* Follow the visitor's system appearance by default until they pick light or dark in the header. */}
        <ThemeScript />
        {/* Rem type scale: let supporting browsers scale 1rem with the system text size instead of zooming the page. */}
        <meta name="text-scale" content="scale" />
      </head>
      <body>
        <NextIntlClientProvider locale={lang} messages={clientMessages(lang)}>
          <QueryProvider>
            <SkipLink href="#main">{t.skipLink}</SkipLink>
            <InquiryProvider
              lang={lang}
              copy={t.inquiry}
              dot={t.dot}
              products={[...t.products.items.filter(({ link }) => link === "mail"), ...t.services.products].map(
                ({ name }) => name,
              )}
              termsPage={legalPage("/terms/")}
              privacyPage={legalPage("/privacy/")}
            >
              <Header
                lang={lang}
                brand={<Brand lang={lang} />}
                copy={t.header}
                themeCopy={t.theme}
                langToggle={t.langToggle}
                mega={{
                  // Five links at most to a column, from the footer's words; the footer keeps the full lists.
                  columns: [
                    {
                      title: t.footer.productLabel,
                      links: [
                        { href: links.mail, label: t.products.items[0]!.action },
                        ...footerLinks(t.footer.productLinks, ["shop", "pricing", "compare"]),
                        { href: path("/download/"), label: t.download.navLabel },
                      ],
                    },
                    {
                      title: t.footer.supportLabel,
                      links: [
                        ...footerLinks(t.footer.supportLinks, ["help"]),
                        ...footerLinks(t.footer.productLinks, ["guide"]),
                        ...footerLinks(t.footer.supportLinks, ["status", "security"]),
                        ...footerLinks(t.footer.productLinks, ["developers"]),
                      ],
                    },
                    {
                      title: t.header.accountsLabel,
                      links: [
                        { href: links.account, label: t.header.account, note: t.header.accountNote },
                        { href: links.redeem, label: t.header.haveCode },
                      ],
                    },
                  ],
                }}
                megaCard={
                  // The panel's picture card: Abnormal Mail itself, the card the link to it.
                  <BentoTile className="col-span-6 p-6! pb-0! sm:p-6! lg:p-6!" render={<a href={links.webmail} />}>
                    <span className="flex items-center justify-between gap-4 text-lead font-medium">
                      {t.header.loginWebmail}
                      <BrandArrow className="size-3.5 text-muted-foreground" />
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{t.header.webmailNote}</span>
                    <span className="-mb-px mt-5 block h-44 overflow-hidden rounded-t-panel border border-b-0 border-border">
                      <ThemedImage
                        className="block h-auto w-full"
                        light={{ src: screenSrc(lang, inbox.key, inbox.width), srcSet: screenSrcSet(lang, inbox) }}
                        dark={{
                          src: screenSrc(lang, inbox.key, inbox.width, "dark"),
                          srcSet: screenSrcSet(lang, inbox, "dark"),
                        }}
                        sizes="620px"
                        width={inbox.width}
                        height={inbox.height}
                        alt=""
                      />
                    </span>
                  </BentoTile>
                }
              />
              {/* The header is fixed over the page; the main column starts under it. */}
              <main id="main" tabIndex={-1} className="pt-14 sm:pt-19.75">
                {children}
              </main>
              <Footer lang={lang} />
            </InquiryProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
