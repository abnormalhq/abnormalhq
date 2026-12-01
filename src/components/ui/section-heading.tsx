import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "~/lib/utils";

/** Section spacing for a page that is not laid out in screens (an inner page, a document); a landing page uses Section. */
const sectionSpaceClassName = "py-16 md:py-20 lg:py-24";

/**
 * A short label over a title, in sentence case at 13px and weight 500: set apart by its place, never by capitals or
 * letter spacing. Use it rarely; a title that says what the section is needs no label.
 */
function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="eyebrow"
      className={cn("flex items-center gap-2.5 text-label font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * The headline of a landing page's first screen: 38px on a phone to 72px at 1440, in the display face at weight 500,
 * closed up as it grows. Three lines at most at every width: write it short. Chinese keeps normal spacing and opens the
 * leading a little, since its glyphs fill the whole em.
 */
function HeroTitle({ className, asChild = false, ...props }: React.ComponentProps<"h1"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h1";
  return (
    <Comp
      data-slot="hero-title"
      className={cn(
        "font-display text-hero font-medium tracking-hero text-balance [&:lang(zh)]:leading-[1.15] [&:lang(zh)]:tracking-normal",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A section's title: 30px on a phone to 48px at 1440, in the display face at weight 500. It is the first thing in its
 * section and names what the section holds.
 */
function SectionTitle({ className, asChild = false, ...props }: React.ComponentProps<"h2"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h2";
  return (
    <Comp
      data-slot="section-title"
      className={cn(
        "font-display text-section font-medium tracking-section text-balance [&:lang(zh)]:leading-[1.25] [&:lang(zh)]:tracking-normal",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The title at the top of an inner page (pricing, help, a document): its h1, from 38px on phones to 56px on wide
 * screens, a step under a landing page's hero line.
 */
function PageTitle({ className, asChild = false, ...props }: React.ComponentProps<"h1"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h1";
  return (
    <Comp
      data-slot="page-title"
      className={cn(
        "font-display text-[clamp(2.375rem,1.8rem+2.4vw,3.5rem)] leading-[1.08] font-medium tracking-section text-balance [&:lang(zh)]:leading-[1.2] [&:lang(zh)]:tracking-normal",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The sentence or two under a hero line, a page title or a section title: 18px on a phone, 20px on wide screens, in the
 * text color, since it is read, not scanned. Two or three lines; at most about 62 characters a line.
 */
function PageLead({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="page-lead"
      className={cn("mt-5 max-w-[38rem] text-lead text-pretty text-foreground/80", className)}
      {...props}
    />
  );
}

/** The punctuation that ends a headline, in the signal color: the one colored glyph of a page. */
function HeadingMark({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="heading-mark" className={cn("text-signal", className)} {...props} />;
}

export { Eyebrow, HeadingMark, HeroTitle, PageLead, PageTitle, SectionTitle, sectionSpaceClassName };
