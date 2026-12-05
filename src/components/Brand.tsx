import Link from "next/link";
import { BrandMark, BrandName } from "~/components/ui/brand-mark";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";

/** The lockup at the head of the bar: the mark and the wordmark, at the editorial design's sizes (editorial.css). */
export function Brand({ lang }: { lang: Lang }) {
  const { t, path } = getCopy(lang);
  return (
    <Link className="j-brand-link rounded-control whitespace-nowrap" href={path("/")} aria-label={t.brandLabel}>
      <BrandMark className="size-5 rounded-chip" />
      {/* abnormal-allow: the lockup's own size and tracking in the editorial bar, which follow neither the type scale nor the density. */}
      <BrandName className="text-[23px] tracking-[-1px]" />
    </Link>
  );
}
