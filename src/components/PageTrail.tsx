import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";

/** The breadcrumb over an inner page's title. */
export function PageTrail({
  lang,
  trail,
  page,
}: {
  lang: Lang;
  /** The pages above this one, nearest last; the home page comes first by itself. Paths without the language prefix. */
  trail: readonly { label: string; path: string }[];
  /** This page's own name, the last entry. */
  page: string;
}) {
  const { t, path } = getCopy(lang);
  return (
    <Breadcrumb label={t.help.breadcrumbLabel}>
      <BreadcrumbList>
        {[{ label: t.help.home, path: "/" }, ...trail].map((entry) => (
          <Fragment key={entry.path}>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href={path(entry.path)} />}>{entry.label}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{page}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
