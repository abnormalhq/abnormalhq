import type { Metadata } from "next";
import { JsonLd } from "~/components/ui/json-ld";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { storeStructuredData } from "~/lib/structured-data";
import { Shop } from "~/storefront/components/Shop";
import { ShopCatalogPrefetch } from "~/storefront/components/ShopCatalogPrefetch";
import { StorePage } from "~/storefront/components/StorePage";
import { shopMetadata } from "~/storefront/server";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return shopMetadata(await pageLang(props));
}

export default async function ShopPage(props: LocaleParams) {
  const lang = await pageLang(props);
  return (
    <StorePage>
      <JsonLd data={storeStructuredData(lang, "/shop/")} />
      <ShopCatalogPrefetch lang={lang} />
      <Shop lang={lang} />
    </StorePage>
  );
}
