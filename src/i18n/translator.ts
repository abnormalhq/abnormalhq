/**
 * The type of next-intl's translator for the marketing copy, the same whether it comes from `useTranslations("marketing")` in a
 * client component or from getCopy's `intl` on the server. Libraries that both use (src/lib/pricing.ts, calculator.ts) take it
 * as an argument. Type-only, so client code can import it without the messages.
 */
import type { useTranslations } from "next-intl";

export type MarketingTranslator = ReturnType<typeof useTranslations<"marketing">>;
