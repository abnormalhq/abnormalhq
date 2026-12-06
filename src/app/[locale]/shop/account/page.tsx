import type { Metadata } from "next";
import { Suspense } from "react";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { ShopAccount } from "~/storefront/components/ShopAccount";
import { ShopPageLoading } from "~/storefront/components/ShopParts";
import { StorePage } from "~/storefront/components/StorePage";
import { shopMetadata } from "~/storefront/server";

const loading = { en: "Loading your account…", zh: "正在加载账户…" };

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return shopMetadata(await pageLang(props), "account");
}

/** Reads the query string in the browser (useSearchParams), so the prerendered HTML shows the fallback until it hydrates. */
export default async function ShopAccountPage(props: LocaleParams) {
  const lang = await pageLang(props);
  return (
    <StorePage>
      <Suspense fallback={<ShopPageLoading>{loading[lang]}</ShopPageLoading>}>
        <ShopAccount lang={lang} />
      </Suspense>
    </StorePage>
  );
}
