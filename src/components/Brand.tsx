import { BrandMark, BrandName } from "~/components/ui/brand-mark";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";

export function Brand({ lang }: { lang: Lang }) {
  const { t, path } = getCopy(lang);
  return (
    <a className="wordmark" href={path("/#products")} aria-label={t.brandLabel}>
      <BrandMark />
      <BrandName lang="en" />
    </a>
  );
}
