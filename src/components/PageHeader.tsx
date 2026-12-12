import type { ReactNode } from "react";
import { Container } from "~/components/ui/container";
import { cn } from "~/lib/utils";

/** A shared letterhead. The stamp sits beside the title on small screens so the lead and controls keep the full width. */
export function PageHeader({
  id,
  title,
  dot,
  lead,
  before,
  aside,
  children,
  className,
}: {
  id: string;
  title: ReactNode;
  dot: string;
  lead?: ReactNode;
  before?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("page-letterhead", className)}>
      <Container className="page-letterhead-grid">
        {before && <div className="page-trail">{before}</div>}
        <h1 className="page-title" id={id}>
          {title}
          {dot}
        </h1>
        {aside}
        {lead && <p className="page-lead">{lead}</p>}
        {children && <div className="page-extra">{children}</div>}
      </Container>
    </header>
  );
}
