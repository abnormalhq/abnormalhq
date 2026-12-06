import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { messagesFor } from "~/i18n/messages";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";

export default async function ShopLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const lang = await pageLang({ params });
  return (
    <NextIntlClientProvider
      locale={lang}
      messages={{ storefront: { shop: messagesFor(lang).storefront.shop } }}
      timeZone="UTC"
    >
      {children}
    </NextIntlClientProvider>
  );
}
