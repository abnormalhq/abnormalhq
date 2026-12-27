/** Shared by the home page, article pages and navigation. */
export const columnClass = "mx-auto w-[min(80rem,100%-2*var(--gutter))]";
export const postLinkClass =
  "inline-flex items-center gap-2 text-left font-semibold text-indigo hover:underline hover:underline-offset-[0.2em] [&_svg:not([class*='size-'])]:size-[1em] [&_svg]:shrink-0";

export const homeSectionClass = `${columnClass} py-[clamp(3.5rem,6vw,5.5rem)] text-md/body max-md:text-sm/body`;
export const sectionTitleClass =
  "text-section/[1.15] font-[650] tracking-section [&:lang(zh)]:leading-[1.25] [&:lang(zh)]:tracking-normal";
export const sectionLeadClass = "mt-5 text-lead/[1.6] text-muted-foreground";
export const summaryClass =
  "flex list-none items-center gap-4 py-5 text-[clamp(1rem,1.35vw,1.25rem)]/[1.4] font-semibold tracking-section hover:text-indigo [&::-webkit-details-marker]:hidden";
export const disclosureClass = "ms-auto size-[1.1em] shrink-0 transition-[rotate] duration-200 group-open:rotate-45";
export const mediaInfoClass =
  "flex flex-wrap items-baseline justify-center gap-x-8 gap-y-2 border-t border-border p-5 text-sm/body";
/** The home page's section titles, a step above the ones on inner pages. */
export const displayTitleClass =
  "text-[clamp(2.125rem,1.2rem+3.4vw,4rem)]/[1.1] font-bold tracking-section text-balance [&:lang(zh)]:leading-[1.2] [&:lang(zh)]:tracking-normal [&:lang(zh)]:[font-feature-settings:'halt']";
