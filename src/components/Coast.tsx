import { cn } from "~/lib/utils";

const files = {
  day: { wide: "/coast/web/day.webp", tall: "/coast/web/day-mobile.webp" },
  night: { wide: "/coast/web/night.webp", tall: "/coast/web/night-mobile.webp" },
} as const;

/**
 * The coast by day or by night, filling its positioned parent. Phones get the portrait drawing. The day and night versions
 * have the same framing, so one laid over the other lines up. With `priority` it is the page's first picture; otherwise it
 * waits until it is near the screen.
 */
export function Coast({
  time,
  priority = false,
  wideOnly = false,
  className,
}: {
  time: keyof typeof files;
  priority?: boolean;
  /** For a low band, where the portrait drawing would show only its middle. */
  wideOnly?: boolean;
  className?: string;
}) {
  const { wide, tall } = files[time];
  return (
    <picture className="contents">
      {!wideOnly && <source media="(width < 40rem)" srcSet={tall} width={941} height={1672} />}
      <img
        src={wide}
        width={1774}
        height={887}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={cn("absolute inset-0 size-full object-cover object-bottom", className)}
      />
    </picture>
  );
}
