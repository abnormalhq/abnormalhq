import { brand as color } from "./theme";

/** The same picture as the site's src/components/ui/brand-mark.tsx: nine ink squares on a highlight-yellow square, three by three, with the top right one stepped out of line. */
const CELLS =
  "M9 12h7v7h-7ZM19 12h7v7h-7ZM32 9h7v7h-7ZM9 22h7v7h-7ZM19 22h7v7h-7ZM29 22h7v7h-7ZM9 32h7v7h-7ZM19 32h7v7h-7ZM29 32h7v7h-7Z";

export function BrandMark({ size, radius = size / 6 }: { size: number; radius?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} style={{ display: "block", borderRadius: radius }}>
      <rect width="48" height="48" fill={color.highlight} />
      <path d={CELLS} fill={color.ink} />
    </svg>
  );
}
