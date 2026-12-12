import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";

/** The shop's plan-specific terms are in the comparison above. These terms apply to every mailbox. */
export function Included({ lang, id }: { lang: Lang; id: string }) {
  const { t } = getCopy(lang);
  const { included } = t.pricing;
  return (
    <section aria-labelledby={id}>
      <h2 className="page-heading" id={id}>
        {included.title}
      </h2>
      <p className="mt-3 max-w-160 text-md/prose text-muted-foreground">{included.intro}</p>
      <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {included.items.map((item) => (
          <li key={item.title} className="border-t border-border pt-5">
            <h3 className="flex items-start gap-3 text-md/body font-bold">
              <Icon name={item.icon} className="mt-0.5" />
              {item.title}
            </h3>
            <p className="mt-2 text-sm/prose text-muted-foreground">{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
