import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { cn } from "~/lib/utils";

/**
 * "What every mailbox gets": the limits and terms that hold on every plan (own storage, the username rules, the 7-day grace period and
 * 30-day retention, protocols, apps, webmail attachments). They are mail's rules rather than the catalog's, so they are copy
 * (pricing.included) and prerender; the plan cards beside them carry what differs per plan.
 */
export function Included({
  lang,
  heading = "h3",
  id,
  columns = 3,
}: {
  lang: Lang;
  heading?: "h2" | "h3";
  id: string;
  /** How many columns the entries take on a wide screen: three across a page, two (from 1280px) beside a picture. */
  columns?: 2 | 3;
}) {
  const { t } = getCopy(lang);
  const { included } = t.pricing;
  const Heading = heading;
  const Item = heading === "h2" ? "h3" : "h4";
  return (
    // Beside a picture the entries share the column's whole height in three equal rows, so the list ends where the
    // picture does.
    <div className={cn(columns === 2 && "xl:flex xl:flex-1 xl:flex-col")}>
      <Heading className="font-display text-subhead font-medium tracking-title text-balance" id={id}>
        {included.title}
      </Heading>
      <p className="mt-3 max-w-[38rem] text-md/[1.6] text-pretty text-foreground/80">{included.intro}</p>
      {/* Parted by space alone: columns of short entries, no rules between them. */}
      <ul
        className={cn(
          "mt-8 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3",
          columns === 2 && "xl:flex-1 xl:grid-cols-2 xl:grid-rows-3",
        )}
        aria-labelledby={id}
      >
        {included.items.map((item) => (
          <li key={item.title}>
            <div className="min-w-0">
              <Item className="text-lg/[1.4] font-medium">{item.title}</Item>
              <p className="mt-1.5 text-md/[1.55] text-pretty text-muted-foreground">{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
