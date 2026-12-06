import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { JsonLd } from "~/components/ui/json-ld";
import { messagesFor } from "~/i18n/messages";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { storeStructuredData } from "~/lib/structured-data";
import { Onboard } from "~/storefront/components/Onboard";
import { StorePage } from "~/storefront/components/StorePage";
import { storeMetadata } from "~/storefront/server";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return storeMetadata(await pageLang(props), "redeem");
}

export default async function RedeemPage(props: LocaleParams) {
  const lang = await pageLang(props);
  return (
    <StorePage>
      <JsonLd data={storeStructuredData(lang, "/redeem/")} />
      <NextIntlClientProvider
        locale={lang}
        messages={{ storefront: { redeem: messagesFor(lang).storefront.redeem } }}
        timeZone="UTC"
      >
        <Onboard lang={lang} />
      </NextIntlClientProvider>
    </StorePage>
  );
}
