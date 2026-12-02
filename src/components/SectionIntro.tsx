import type { ReactNode } from "react";
import { SectionTitle } from "~/components/ui/section-heading";

/**
 * The opening of a home page section: its title first, at the top of the section on the page's left edge, and the lead
 * under it on the same edge, then 48px (32px on a phone) to what the section holds.
 * `split` sets the lead beside the title from 1024px, on the hero's split line, for a section whose content needs the
 * height the lead would take (the demo's frame).
 */
export function SectionIntro({
  title,
  titleId,
  split = false,
  children,
}: {
  title: ReactNode;
  titleId?: string;
  split?: boolean;
  children?: ReactNode;
}) {
  if (split) {
    return (
      <div className="mb-12 grid gap-x-6 gap-y-5 max-sm:mb-8 lg:grid-cols-12">
        <SectionTitle className="lg:col-span-6" id={titleId}>
          {title}
        </SectionTitle>
        {children && (
          <div className="grid gap-3 text-lead text-pretty text-foreground/80 max-lg:max-w-[38rem] lg:col-span-6">
            {children}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="mb-12 max-sm:mb-8">
      <SectionTitle className="max-w-[22em]" id={titleId}>
        {title}
      </SectionTitle>
      {children && (
        <div className="mt-5 grid max-w-[38rem] gap-3 text-lead text-pretty text-foreground/80">{children}</div>
      )}
    </div>
  );
}
