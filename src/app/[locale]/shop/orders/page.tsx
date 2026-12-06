import type { Metadata } from "next";
import { Suspense } from "react";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { ShopOrder } from "~/storefront/components/ShopOrder";
import { ShopPageLoading } from "~/storefront/components/ShopParts";
import { StorePage } from "~/storefront/components/StorePage";
import { shopMetadata } from "~/storefront/server";

const loading = { en: "Loading your order…", zh: "正在加载订单…" };

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return shopMetadata(await pageLang(props), "orders");
}

/** Reads the query string in the browser (useSearchParams), so the prerendered HTML shows the fallback until it hydrates. */
export default async function ShopOrderPage(props: LocaleParams) {
  const lang = await pageLang(props);
  return (
    <StorePage>
      <Suspense fallback={<ShopPageLoading>{loading[lang]}</ShopPageLoading>}>
        <ShopOrder lang={lang} />
      </Suspense>
    </StorePage>
  );
}
