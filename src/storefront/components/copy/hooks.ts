"use client";

import { useLocale, useMessages, useTranslations } from "next-intl";
import { useMemo } from "react";
import type { RedeemText } from "~/storefront/i18n";
import type { ShopText } from "~/storefront/lib/shop-copy.types";

type StorefrontMessages = { storefront: { shop: ShopText["t"]; redeem: RedeemText["t"] } };

/** The shop's message tree and next-intl translator from the provider (see shop-copy.types.ts). */
export function useShopCopy(): ShopText {
  const intl = useTranslations("storefront.shop");
  const messages = useMessages() as unknown as StorefrontMessages;
  return useMemo(() => ({ t: messages.storefront.shop, intl }), [messages, intl]);
}

/** The redeem page's message tree and next-intl translator from the provider. */
export function useOnboardCopy(): RedeemText {
  const intl = useTranslations("storefront.redeem");
  const lang = useLocale();
  const messages = useMessages() as unknown as StorefrontMessages;
  return useMemo(() => ({ t: messages.storefront.redeem, intl, lang }), [messages, intl, lang]);
}
