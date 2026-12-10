/**
 * Types of the shop's copy. `t` is the message tree as written in shop-copy.en.ts, read as is for plain text, lists and
 * structured entries; `intl` is next-intl's translator for the same namespace, which formats an entry that takes values:
 * `intl("seatsUsed", { used, total })`. The same pair comes from useShopCopy in a client component and from shopCopy and
 * shopIntl on the server.
 */
import type { useTranslations } from "next-intl";
import type { en } from "./shop-copy.en.ts";

export type ShopCopyMessages = typeof en;

export type ShopTranslator = ReturnType<typeof useTranslations<"storefront.shop">>;

export type ShopText = { t: ShopCopyMessages; intl: ShopTranslator };
