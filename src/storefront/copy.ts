/**
 * The redeem page's copy for server components and tests: the message tree (copy) and next-intl's translator for it (redeemIntl).
 */
import { createTranslator } from "use-intl/core";
import type { CopyMessages, Lang, RedeemTranslator } from "./i18n.ts";
import { storefrontMessages } from "./messages.ts";

function redeemIntlFor(locale: Lang): RedeemTranslator {
  return createTranslator({
    locale,
    messages: { storefront: storefrontMessages[locale] },
    namespace: "storefront.redeem",
  });
}

export const copy: Record<Lang, CopyMessages> = {
  en: storefrontMessages.en.redeem,
  zh: storefrontMessages.zh.redeem,
};

export const redeemIntl: Record<Lang, RedeemTranslator> = {
  en: redeemIntlFor("en"),
  zh: redeemIntlFor("zh"),
};
