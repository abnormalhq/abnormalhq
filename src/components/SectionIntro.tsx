import type { ReactNode } from "react";
import { Eyebrow, SectionTitle } from "@/components/ui/section-heading";
import { reveal } from "@/lib/reveal";

/**
 * The opening of a home page section: the eyebrow and title on the left, the lead in a fixed right-hand column, its
 * last line on the title's baseline. Every section opens the same way, so the lead always starts on the same vertical
 * line and reads left-aligned: ragged-left paragraphs are hard to read, the longer Chinese ones most of all.
 */
export function SectionIntro({
  eyebrow,
  eyebrowClassName,
  title,
  titleId,
  children,
}: {
  eyebrow: string;
  eyebrowClassName?: string;
  title: ReactNode;
  titleId?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-10 grid gap-4 max-md:mb-7 md:grid-cols-12 md:items-end md:gap-x-8" {...reveal()}>
      <div className="md:col-span-7">
        <Eyebrow lang="en" className={eyebrowClassName}>
          {eyebrow}
        </Eyebrow>
        <SectionTitle id={titleId}>{title}</SectionTitle>
      </div>
      {children && (
        <div className="max-w-120 pb-0.75 text-md/prose text-pretty text-muted-foreground md:col-span-5">
          {children}
        </div>
      )}
    </div>
  );
}
