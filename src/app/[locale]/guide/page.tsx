import type { Metadata } from "next";
import { JsonLd } from "~/components/ui/json-ld";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { storeStructuredData } from "~/lib/structured-data";
import { Guide } from "~/storefront/components/Guide";
import { StorePage } from "~/storefront/components/StorePage";
import { storeMetadata } from "~/storefront/server";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return storeMetadata(await pageLang(props), "guide");
}

export default async function GuidePage(props: LocaleParams) {
  const lang = await pageLang(props);
  return (
    <StorePage>
      <JsonLd data={storeStructuredData(lang, "/guide/")} />
      <Guide lang={lang} />
    </StorePage>
  );
}
