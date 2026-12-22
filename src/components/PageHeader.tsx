import type { ReactNode } from "react";
import { Container } from "~/components/ui/container";
import { cn } from "~/lib/utils";

/** A shared title, breadcrumb, introduction and optional controls. */
export function PageHeader({
  id,
  title,
  dot,
  lead,
  before,
  children,
  compact,
  inset,
}: {
  id: string;
  title: ReactNode;
  dot: string;
  lead?: ReactNode;
  before?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
  /** Inside the documentation's sheet: no band of its own, and closer to the text it opens. */
  inset?: boolean;
}) {
  return (
    <header className={cn(!inset && "border-b border-border bg-sidebar [&_[data-slot=alert]]:bg-card")}>
      <Container
        className={cn(
          "page-column",
          compact ? "py-[clamp(2rem,4vw,3.5rem)]" : "py-[clamp(2rem,4vw,3.75rem)]",
          inset && "pb-0",
        )}
      >
        {before && <div className="mb-6 wrap-anywhere">{before}</div>}
        <h1
          className={cn("page-title max-w-[24em]", compact ? "text-[clamp(1.875rem,3vw,2.5rem)]" : "text-section")}
          id={id}
        >
          {title}
          {dot}
        </h1>
        {lead && (
          <p
            className={cn(
              "mt-5 max-w-172 text-muted-foreground",
              compact ? "text-md/prose" : "text-lead/body max-[46rem]:text-md/body",
            )}
          >
            {lead}
          </p>
        )}
        {children && <div className="min-w-0">{children}</div>}
      </Container>
    </header>
  );
}
