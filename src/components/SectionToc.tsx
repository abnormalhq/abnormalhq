import type { ReactNode } from "react";
import { Toc, TocLink, TocList, TocTitle } from "~/components/ui/toc";
import { Icon } from "./Icon";

/** The compact disclosure keeps long documents within reach on phones. The desktop rail follows the current section. */
export function SectionToc({
  label,
  title,
  sections,
}: {
  label: string;
  title: ReactNode;
  sections: readonly { id: string; text: ReactNode }[];
}) {
  const list = (
    <TocList className="border-0">
      {sections.map(({ id, text }, index) => (
        <TocLink
          className="ml-0 flex items-baseline gap-3 rounded-control border-0 px-3 py-2.5 text-sm/[1.5] hover:bg-control aria-[current=location]:bg-card aria-[current=location]:font-bold"
          href={`#${id}`}
          key={id}
        >
          <span className="shrink-0 font-mono text-2xs" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          {text}
        </TocLink>
      ))}
    </TocList>
  );
  return (
    <>
      <Toc label={label} className="max-lg:hidden">
        <TocTitle className="mb-3 px-3 text-md font-bold">{title}</TocTitle>
        {list}
      </Toc>
      <details className="group/toc lg:hidden">
        <summary className="flex list-none items-center justify-between gap-3 px-3 py-2 text-md font-bold [&::-webkit-details-marker]:hidden">
          {title}
          <Icon name="plus" className="size-4 group-open/toc:rotate-45" />
        </summary>
        <nav aria-label={label}>{list}</nav>
      </details>
    </>
  );
}
