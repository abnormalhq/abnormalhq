"use client";

import { postLinkClass } from "./site-classes";
import { useQuery } from "@tanstack/react-query";
import type { Lang } from "~/data/site";
import { sizeLabel } from "~/lib/pricing";
import { shopCatalogQuery } from "~/storefront";
import { Icon } from "./Icon";

/**
 * The hero's free-trial line, from the shop's catalog as the home page's plans read it: shown only while the shop offers a
 * trial, with that trial's length and mailbox size, so nobody registers for an offer that is not there. Nothing shows while
 * the catalog loads or without JavaScript; the plans below carry the trial too.
 */
export function HeroTrial({
  lang,
  copy,
  register,
}: {
  lang: Lang;
  /** `fact` has {size} and {days}; `defaultSize` names a trial whose size is the plan default. */
  copy: { fact: string; action: string; defaultSize: string };
  register: string;
}) {
  const { data: catalog } = useQuery(shopCatalogQuery(lang));
  const trial = catalog?.trial;
  if (!trial) return null;
  const fact = copy.fact
    .replace("{size}", trial.quotaMb === 0 ? copy.defaultSize : sizeLabel(trial.quotaMb))
    .replace("{days}", String(trial.days));
  return (
    <p className="mt-3.5 text-sm/body text-balance text-muted-foreground">
      {fact}{" "}
      <a className={postLinkClass} href={register}>
        {copy.action} <Icon name="arrow" className="inline size-3.5" />
      </a>
    </p>
  );
}
