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
import { Brand } from "./Brand";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { InquiryProvider } from "./InquiryDialog";
import { QueryProvider } from "./QueryProvider";
import "~/styles/global.css";

const fontOptions = { as: "font", type: "font/woff2", crossOrigin: "anonymous" } as const;

export function SiteLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { t, path } = getCopy(lang);
  const legalPage = (page: string) => {
    const { label } = t.legalPages.find(({ path: candidate }) => candidate === page)!;
    return { href: path(page), label };
  };
  // Body copy is Manrope and headings and the wordmark use Bricolage Grotesque, both from the theme's fonts in public/fonts.
  preload("/fonts/Manrope-Variable.woff2", fontOptions);
  preload("/fonts/BricolageGrotesque-Variable.woff2", fontOptions);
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
              />
              {/* The header is fixed over the page; the main column starts under it. */}
              <main id="main" tabIndex={-1} className="site-main">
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
