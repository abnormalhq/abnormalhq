"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import type { Lang } from "~/storefront/i18n";
import { claimTrial, getTrial, type TrialOffer } from "~/storefront/lib/trial";
import { describeShopError } from "~/storefront/lib/shop-error";
import { useShopCopy } from "./copy/hooks";
import { ShopAlert, ShopButton, ShopPanel, shopHeadingClass, shopTextClass } from "./ShopParts";
import { sizeLabel } from "~/storefront/lib/plan-text";

export function ShopTrial({ lang, onClaimed }: { lang: Lang; onClaimed: () => void }) {
  const shopText = useShopCopy();
  const { intl } = shopText;
  const t = shopText.t.trial;
  const [offer, setOffer] = useState<TrialOffer | null>(null);
  const [error, setError] = useState("");
  const [claiming, setClaiming] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    getTrial(controller.signal, lang)
      .then((value) => {
        if (!controller.signal.aborted) setOffer(value);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(describeShopError(cause, lang, shopText));
      });
    return () => controller.abort();
  }, [lang, shopText]);
  async function claim() {
    if (lock.current) return;
    lock.current = true;
    setClaiming(true);
    setError("");
    try {
      const orderId = await claimTrial(lang);
      setOffer({ claimed: true, orderId });
      onClaimed();
    } catch (cause) {
      setError(describeShopError(cause, lang, shopText));
    } finally {
      setClaiming(false);
      lock.current = false;
    }
  }
  if (!offer && !error) return null;
  return (
    <ShopPanel>
      <h2 className={shopHeadingClass}>{t.title}</h2>
      {error && <ShopAlert>{error}</ShopAlert>}
      {offer?.claimed ? (
        <p className={shopTextClass}>{t.claimed}</p>
      ) : offer ? (
        <>
          <p className={shopTextClass}>
            {intl("trial.description", {
              days: offer.days,
              size: offer.quotaMb ? sizeLabel(offer.quotaMb) : t.defaultSize,
            })}
          </p>
          <p className={cn(shopTextClass, "wrap-anywhere")}>
            {offer.domains.map((domain) => `@${domain}`).join(" · ")}
          </p>
          <p className={shopTextClass}>{t.expiry}</p>
          <ShopButton type="button" disabled={claiming} onClick={() => void claim()}>
            {claiming ? t.starting : t.start}
          </ShopButton>
        </>
      ) : null}
    </ShopPanel>
  );
}
