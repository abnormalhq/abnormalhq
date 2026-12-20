import { BrandMark, BrandName } from "~/components/ui/brand-mark";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";

export function Brand({ lang }: { lang: Lang }) {
  const { t, path } = getCopy(lang);
  return (
    <a
      className="inline-flex items-center gap-[0.55rem] rounded-control whitespace-nowrap text-foreground"
      href={path("/#products")}
      aria-label={t.brandLabel}
    >
      <BrandMark className="max-sm:size-7" />
      <BrandName lang="en" className="text-2xl/none font-bold tracking-[-0.04em] max-sm:text-xl/none" />
    </a>
  );
}
