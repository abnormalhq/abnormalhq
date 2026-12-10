/**
 * The shop's copy for server code and tests: the message tree (shopCopy) and next-intl's translator for it (shopIntl).
 */
import { createTranslator } from "use-intl/core";
import type { Lang } from "~/storefront/i18n.ts";
import { describeShopError } from "./shop-error.ts";
import type { ShopCopyMessages, ShopTranslator } from "./shop-copy.types.ts";
import { storefrontMessages } from "~/storefront/messages.ts";

function shopIntlFor(locale: Lang): ShopTranslator {
  return createTranslator({
    locale,
    messages: { storefront: storefrontMessages[locale] },
    namespace: "storefront.shop",
  });
}

export const shopCopy: Record<Lang, ShopCopyMessages> = {
  en: storefrontMessages.en.shop,
  zh: storefrontMessages.zh.shop,
};

export const shopIntl: Record<Lang, ShopTranslator> = {
  en: shopIntlFor("en"),
  zh: shopIntlFor("zh"),
};

/** describeShopError with the language's copy looked up here (see shop-error.ts). */
export function shopError(error: unknown, lang: Lang, fallback: { notFound?: string } = {}): string {
  return describeShopError(error, lang, { t: shopCopy[lang], intl: shopIntl[lang] }, fallback);
}
