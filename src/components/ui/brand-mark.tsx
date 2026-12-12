import * as React from "react";
import { cn } from "~/lib/utils";

/**
 * The mark's nine squares in its 48×48 grid: three rows of three, 7px squares 3px apart, except the top right one, which
 * has stepped 3px up and 3px right, out of line. The drawing is centered on the tile, and its corners stay inside a 22px
 * radius of the center, so circular crops (avatars, BIMI) keep it whole.
 */
const CELLS =
  "M9 12h7v7h-7ZM19 12h7v7h-7ZM32 9h7v7h-7ZM9 22h7v7h-7ZM19 22h7v7h-7ZM29 22h7v7h-7ZM9 32h7v7h-7ZM19 32h7v7h-7ZM29 32h7v7h-7Z";

/** The arrow that ends an outbound link, in a 48×48 grid: square caps and a mitered corner, unlike the round-capped interface icons. */
const ARROW = "M28 21 37.8 11.2M30.5 10H39v8.5";

/**
 * The abnormal mark: nine ink squares on a highlighter-yellow tile, one of them out of line. The squares and their
 * square corners are drawn the way the products' glyphs are. The colors are fixed brand colors, the same in both themes.
 */
function BrandMark({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      data-slot="brand-mark"
      className={cn("block size-8 shrink-0 overflow-hidden rounded-chip", className)}
      {...props}
    >
      <rect width="48" height="48" fill="#ffdf4a" />
      <path d={CELLS} fill="#0f233d" />
    </svg>
  );
}

/**
 * Each product's glyph in a 20×20 box, drawn as BrandArrow is: square caps, mitered corners, one stroke weight.
 * `lines` (strokes) and `fill` (shapes) are drawn in paper, `accent` (strokes) and `accentFill` (shapes) in the
 * highlighter, the product's one yellow: the envelope's flap, the lit cell of the console's grid, the slash between the
 * brackets, the status pulse, the front window of Doppel, the play button of Take One, the route Nodus picks. The
 * console's cells are solid, because outlined cells run together at favicon size.
 */
const PRODUCT_GLYPHS: Record<
  "mail" | "console" | "developers" | "status" | "doppel" | "takeone" | "nodus",
  {
    lines: readonly string[];
    fill: readonly string[];
    accent: readonly string[];
    accentFill: readonly string[];
    /** The glyph's drawn box in the 20×20 grid, as [left, top, right, bottom], before the stroke: the favicon centers and sizes the glyph by it. */
    box: readonly [number, number, number, number];
  }
> = {
  mail: { lines: ["M1 4H19V17H1Z"], fill: [], accent: ["M2.2 5 10 11 17.8 5"], accentFill: [], box: [1, 4, 19, 17] },
  console: {
    lines: [],
    fill: ["M1 1H9V9H1Z", "M1 11H9V19H1Z", "M11 11H19V19H11Z"],
    accent: [],
    accentFill: ["M11 1H19V9H11Z"],
    box: [1, 1, 19, 19],
  },
  developers: {
    lines: ["M6.5 3.5 1 10 6.5 16.5", "M13.5 3.5 19 10 13.5 16.5"],
    fill: [],
    accent: ["M11.5 1.5 8.5 18.5"],
    accentFill: [],
    box: [1, 1.5, 19, 18.5],
  },
  status: { lines: [], fill: [], accent: ["M0 11H5L8 3L12 18L15 11H20"], accentFill: [], box: [0, 3, 20, 18] },
  doppel: { lines: ["M6 6V1H19V14H14"], fill: [], accent: ["M1 6H14V19H1Z"], accentFill: [], box: [1, 1, 19, 19] },
  takeone: {
    lines: ["M1 8H19V19H1Z", "M1 5.5 18 1"],
    fill: [],
    accent: [],
    accentFill: ["M7.5 10.5 13.5 13.5 7.5 16.5Z"],
    box: [1, 1, 19, 19],
  },
  // One line in that forks three ways, the way a selector chooses an outbound: the two it did not choose in paper, the
  // one it did straight through in the highlighter. Each fork is a single path, so the joint is mitered, not capped.
  nodus: {
    lines: ["M1 10H6L12 3H19", "M1 10H6L12 17H19"],
    fill: [],
    accent: ["M6 10H19"],
    accentFill: [],
    box: [1, 3, 19, 17],
  },
};

/**
 * Where the glyph sits in the 48×48 grid: scaled 1.6 times about the center, so it spans the middle 32px (two thirds of
 * the tile) and reads at 16px. Its corners stay inside a 23px radius,
 * so a round crop keeps it whole. The stroke is 3.6px of the grid: about 1.2px at 16px.
 */
const GLYPH_SCALE = 1.6;
const GLYPH_STROKE = 3.6;

type Product = keyof typeof PRODUCT_GLYPHS;

/**
 * A product's own mark beside the abnormal mark: an ink tile, the product's glyph in paper lines and one stroke or
 * shape in the highlighter. The abnormal mark keeps the yellow tile; every product takes the ink one, so a row of
 * browser tabs tells them apart while the family stays one. Fixed brand colors, the same in both themes. The glyph is
 * large enough to read on its own, so on a dark sidebar, where the ink tile disappears, the paper and yellow lines still
 * carry the mark.
 */
function ProductMark({ product, className, ...props }: React.ComponentProps<"svg"> & { product: Product }) {
  const glyph = PRODUCT_GLYPHS[product];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      data-slot="product-mark"
      data-product={product}
      className={cn("block size-8 shrink-0 overflow-hidden rounded-chip", className)}
      {...props}
    >
      <rect width="48" height="48" fill="#0f233d" />
      <g
        transform={`translate(${24 - 10 * GLYPH_SCALE} ${24 - 10 * GLYPH_SCALE}) scale(${GLYPH_SCALE})`}
        fill="none"
        strokeWidth={GLYPH_STROKE / GLYPH_SCALE}
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {glyph.lines.map((d) => (
          <path key={d} d={d} stroke="#fffef7" />
        ))}
        {glyph.fill.map((d) => (
          <path key={d} d={d} fill="#fffef7" />
        ))}
        {glyph.accent.map((d) => (
          <path key={d} d={d} stroke="#ffdf4a" />
        ))}
        {glyph.accentFill.map((d) => (
          <path key={d} d={d} fill="#ffdf4a" />
        ))}
      </g>
    </svg>
  );
}

/**
 * The glyph on a dark tab strip: no tile, the glyph alone, as large as GitHub's or ChatGPT's mark is in theirs. Its
 * drawn box, stroke included, is 44px of the 48px canvas on its long side, and the stroke is 4.4px (about 1.5px at
 * 16px), heavier than on the tile because nothing behind it sets it off.
 */
const FAVICON_GLYPH_SIZE = 44;
const FAVICON_GLYPH_STROKE = 4.4;

// Shortens a number for an SVG attribute: at most three decimals, without trailing zeros.
function svgNumber(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

// The glyph's paths as SVG markup, in the colors ProductMark draws them in.
function glyphMarkup(glyph: (typeof PRODUCT_GLYPHS)[Product]): string {
  return [
    ...glyph.lines.map((d) => `<path d="${d}" stroke="#fffef7"/>`),
    ...glyph.fill.map((d) => `<path d="${d}" fill="#fffef7"/>`),
    ...glyph.accent.map((d) => `<path d="${d}" stroke="#ffdf4a"/>`),
    ...glyph.accentFill.map((d) => `<path d="${d}" fill="#ffdf4a"/>`),
  ].join("");
}

/**
 * A product's favicon as a standalone SVG document, for an app's `icon.svg` or a route that serves one. On a light tab
 * strip it is the ProductMark cropped to a circle, which reads as a full-size round mark there. On a dark one the ink
 * disc all but disappears and only the glyph, two thirds of the canvas, is left, so that a mark looked small beside its
 * neighbors; there the favicon drops the disc and draws the glyph alone, nearly as large as the canvas. Browsers that
 * draw SVG favicons (Chromium, Firefox) pick the drawing by the color scheme; a PNG or ICO beside it stays the disc.
 */
function productFaviconSvg(product: Product): string {
  const glyph = PRODUCT_GLYPHS[product];
  const [left, top, right, bottom] = glyph.box;
  const stroked = glyph.lines.length + glyph.accent.length > 0;
  const outside = stroked ? FAVICON_GLYPH_STROKE : 0;
  // Rounded before the offsets are worked out from it, so the glyph stays centered on the canvas as written out.
  const scale = Number(svgNumber((FAVICON_GLYPH_SIZE - outside) / Math.max(right - left, bottom - top)));
  const x = 24 - ((left + right) / 2) * scale;
  const y = 24 - ((top + bottom) / 2) * scale;
  const tile = 24 - 10 * GLYPH_SCALE;
  const group = (transform: string, stroke: number) =>
    `transform="${transform}" fill="none" stroke-width="${svgNumber(stroke)}" stroke-linecap="square" stroke-linejoin="miter"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">` +
    `<style>.dark{display:none}@media (prefers-color-scheme:dark){.light{display:none}.dark{display:inline}}</style>` +
    `<g class="light"><circle cx="24" cy="24" r="24" fill="#0f233d"/>` +
    `<g ${group(`translate(${svgNumber(tile)} ${svgNumber(tile)}) scale(${GLYPH_SCALE})`, GLYPH_STROKE / GLYPH_SCALE)}>${glyphMarkup(glyph)}</g></g>` +
    `<g class="dark" ${group(`translate(${svgNumber(x)} ${svgNumber(y)}) scale(${svgNumber(scale)})`, FAVICON_GLYPH_STROKE / scale)}>${glyphMarkup(glyph)}</g>` +
    `</svg>`
  );
}

/** The wordmark: "abnormal" with a signal-colored period. */
function BrandName({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="brand-name"
      // abnormal-allow: the lockup's own size, which follows neither the type scale nor the density.
      className={cn("font-heading text-[17px] leading-none font-semibold tracking-heading", className)}
      {...props}
    >
      abnormal<span className="text-signal">.</span>
    </span>
  );
}

/**
 * An upward arrow in the text color and at the size of the text: it ends a link that leaves for
 * another product or another site. Everything else keeps the interface icons.
 */
function BrandArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="24 6 18 18"
      data-slot="brand-arrow"
      className={cn("inline-block size-[0.875em] shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      {...props}
    >
      <path d={ARROW} />
    </svg>
  );
}

export { BrandArrow, BrandMark, BrandName, ProductMark, productFaviconSvg };
export type { Product };
