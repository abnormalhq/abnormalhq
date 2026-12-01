import type { CSSProperties } from "react";

/** The film is rendered once per site theme (Root.tsx), so the site can show the one that matches the page. */
export type Theme = "light" | "dark";

/**
 * The colors of the site's light and dark themes (the registry's @abnormal/theme). Text on the highlight yellow stays ink in both, as on
 * the site, and the button's text is the color of the button's own foreground (--brand-foreground). signal is the small mark that must
 * show on any ground (the wordmark's period, an unread dot): ink in light, yellow in dark.
 */
const palettes = {
  light: {
    paper: "#f7f7f4",
    ink: "#141412",
    muted: "#5c5c55",
    surface: "#ecece6",
    selected: "#e8e8e3",
    control: "#1414120b",
    segment: "#ffffff",
    popover: "#ffffff",
    popoverShadow: "0 1px 2px #14141214, 0 16px 48px #14141224",
    highlight: "#ffe14d",
    highlightMuted: "#fff4bf",
    signal: "#141412",
    indigo: "#12549d",
    indigoSoft: "#dfe7f2",
    clay: "#b0502a",
    sage: "#47735a",
    success: "#335c24",
    onHighlight: "#141412",
    onInk: "#ffffff",
    toast: "#141412",
    onToast: "#f7f7f4",
  },
  dark: {
    paper: "#141412",
    ink: "#f0f0ea",
    muted: "#a6a69c",
    surface: "#252520",
    selected: "#242420",
    control: "#f0f0ea0d",
    segment: "#f0f0ea1a",
    popover: "#1c1c19",
    popoverShadow: "0 0 0 1px #f0f0ea08, 0 16px 48px #00000080",
    highlight: "#ffe14d",
    highlightMuted: "#34311b",
    signal: "#ffe14d",
    indigo: "#89addb",
    indigoSoft: "#152840",
    clay: "#e48c63",
    sage: "#8ebf9e",
    success: "#a8c48f",
    onHighlight: "#141412",
    onInk: "#141412",
    toast: "#2e2e29",
    onToast: "#f0f0ea",
  },
} as const satisfies Record<Theme, Record<string, string>>;

type ColorName = keyof (typeof palettes)["light"];

/**
 * The colors as CSS variables, so the scenes stay plain style objects: Promo writes the theme's values on its root (themeStyle) and
 * every color below reads them.
 */
export const color = Object.fromEntries(
  Object.keys(palettes.light).map((name) => [name, `var(--video-${name})`]),
) as Record<ColorName, string>;

export const themeStyle = (theme: Theme) =>
  Object.fromEntries(
    Object.entries(palettes[theme]).map(([name, value]) => [`--video-${name}`, value]),
  ) as CSSProperties;

/** The brand mark is the same picture in both themes, as on the site. */
export const brand = { highlight: "#ffe14d", ink: "#141412", paper: "#f7f7f4" } as const;

/** The site's radii at the film's scale: a chip, a control, the brand mark, a popover card and a lit panel (the site's tile). */
export const radius = { chip: 6, control: 10, mark: 8, card: 18, tile: 36 } as const;

/**
 * The site's faces: Albert Sans for display lines and text alike (weights 400 and 500 only), Noto Sans SC for Chinese
 * (the site's fallback where the system has no PingFang), and Bricolage Grotesque for the wordmark alone.
 */
export const font = {
  sans: "'Albert Sans Variable', 'Noto Sans SC Variable', sans-serif",
  wordmark: "'Bricolage Grotesque', 'Noto Sans SC Variable', sans-serif",
} as const;

/** The two weights the site uses. */
export const weight = { regular: 400, medium: 500 } as const;

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
