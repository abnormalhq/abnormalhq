import type { ReactNode } from "react";
import { SectionTitle } from "~/components/ui/section-heading";

/**
 * The opening of a home page section: its title first, at the top of the section on the page's left edge, and the lead
 * under it on the same edge, then 48px (32px on a phone) to what the section holds.
 */
export function SectionIntro({
  title,
  titleId,
  children,
}: {
  title: ReactNode;
  titleId?: string;
  children?: ReactNode;
}) {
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
