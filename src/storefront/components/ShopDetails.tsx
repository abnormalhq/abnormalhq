import { Badge } from "~/components/ui/badge";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "~/components/ui/description-list";
import type { Lang } from "~/storefront/i18n";
import { useShopCopy } from "./copy/hooks";
import type { ReactNode } from "react";
import { formatMoney, formatUsdt, type ShopProduct } from "~/storefront/lib/shop";
import { sizeLabel } from "~/storefront/lib/plan-text";

export function ShopDetails({
  item,
  lang,
  stripeCurrency,
  usdt = false,
  seatRange,
}: {
  item: Pick<
    ShopProduct,
    | "mailboxCount"
    | "quotaMb"
    | "quotaSupportedByDomain"
    | "codeExpiresDays"
    | "domains"
    | "periodDays"
    | "customDomains"
  > & { trial?: boolean; priceCents?: number; renewPriceCents?: number };
  lang: Lang;
  /**
   * Stripe order: the renewal price is a fiat amount in this currency. Empty when the backend did not say which: no renewal
   * price is shown then. A plan, and a legacy order (whose subscription renews by card at the plan's price), show none either.
   */
  stripeCurrency?: string;
  /** USDT order: the renewal price is in hundredths of a USDT, and it renews with USDT. */
  usdt?: boolean;
  /** A seat plan on the shop page: the buyer chooses how many mailboxes, and every price is for one of them. */
  seatRange?: { min: number; max: number };
}) {
  const { t, intl } = useShopCopy();
  const noQuotaDomains = item.domains.filter((domain) => item.quotaSupportedByDomain?.[domain] === false);
  const quota =
    noQuotaDomains.length > 0 && noQuotaDomains.length === item.domains.length
      ? t.noHardQuota
      : noQuotaDomains.length > 0
        ? t.mixedQuota
        : item.quotaMb === 0
          ? t.unlimitedQuota
          : sizeLabel(item.quotaMb);
  const renewCents = item.renewPriceCents || item.priceCents || 0;
  return (
    <DescriptionList variant="spread" className="border-t border-border text-sm/body">
      <Row label={t.count}>
        {seatRange
          ? intl("seatCountValue", { min: seatRange.min, max: seatRange.max })
          : intl("quantity", { n: item.mailboxCount })}
      </Row>
      <Row label={t.quota}>{quota}</Row>
      {item.periodDays !== undefined && !item.trial && (
        <Row label={t.period}>
          <>
            {item.periodDays > 0 ? (
              <>
                {intl("periodValue", { days: item.periodDays })}
                {renewCents > 0 && usdt ? (
                  <>
                    <br />
                    {intl("usdtPrice", { price: formatUsdt(renewCents), days: item.periodDays })}
                  </>
                ) : renewCents > 0 && stripeCurrency ? (
                  <>
                    <br />
                    {intl("cardPrice", { price: formatMoney(renewCents, stripeCurrency, lang), days: item.periodDays })}
                  </>
                ) : null}
              </>
            ) : (
              t.oneTime
            )}
          </>
        </Row>
      )}
      <Row label={t.expiry}>{item.codeExpiresDays ? intl("days", { n: item.codeExpiresDays }) : t.unlimited}</Row>
      {item.customDomains ? <Row label={t.ownDomains}>{intl("ownDomainsValue", { n: item.customDomains })}</Row> : null}
      <div className="py-2">
        <DescriptionTerm>{t.domains}</DescriptionTerm>
        <DescriptionDetails className="mt-2.5 flex flex-wrap gap-2">
          {item.domains.map((domain) => (
            <Badge
              className="h-auto w-auto shrink border-0 py-1 text-label/body font-normal whitespace-normal text-foreground"
              key={domain}
            >
              @{domain}
            </Badge>
          ))}
        </DescriptionDetails>
      </div>
    </DescriptionList>
  );
}

/** A fact of the plan: a receipt row whose value, when it wraps under its name, still keeps to the right. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DescriptionItem>
      <DescriptionTerm>{label}</DescriptionTerm>
      <DescriptionDetails className="ml-auto text-right">{children}</DescriptionDetails>
    </DescriptionItem>
  );
}
