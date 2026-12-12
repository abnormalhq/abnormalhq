import type { CSSProperties } from "react";

/** The film is rendered once per site theme (Root.tsx), so the site can show the one that matches the page. */
export type Theme = "light" | "dark";

/** The coast palette. Yellow controls and the brand mark keep dark text in both themes. */
const palettes = {
  light: {
    paper: "#fffefb",
    ink: "#0f233d",
    muted: "#465b70",
    surface: "#e2eff7",
    selected: "#daedfb",
    control: "#0f233d0b",
    segment: "#ffffff",
    popover: "#ffffff",
    popoverShadow: "0 1px 2px #0f233d14, 0 16px 48px #0f233d24",
    highlight: "#ffdf4a",
    highlightMuted: "#fff3bd",
    signal: "#0f233d",
    indigo: "#12549d",
    indigoSoft: "#dfe7f2",
    clay: "#b0502a",
    sky: "#e8f6ff",
    success: "#335c24",
    onHighlight: "#0f233d",
    onInk: "#ffffff",
    toast: "#0f233d",
    onToast: "#fffefb",
  },
  dark: {
    paper: "#0b192c",
    ink: "#f1f8ff",
    muted: "#aec4dd",
    surface: "#213752",
    selected: "#26425e",
    control: "#f1f8ff0d",
    segment: "#f1f8ff1a",
    popover: "#132843",
    popoverShadow: "0 0 0 1px #f1f8ff08, 0 16px 48px #00000080",
    highlight: "#ffdf4a",
    highlightMuted: "#3c361e",
    signal: "#ffdf4a",
    indigo: "#89addb",
    indigoSoft: "#152840",
    clay: "#e48c63",
    sky: "#122844",
    success: "#a8c48f",
    onHighlight: "#0f233d",
    onInk: "#0f233d",
    toast: "#26425e",
    onToast: "#f1f8ff",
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
export const brand = { highlight: "#ffdf4a", ink: "#0f233d", paper: "#fffefb" } as const;

/** The site's radii at the film's scale: a chip, a control, the brand mark, a popover card and a lit panel (the site's tile). */
export const radius = { chip: 12, control: 22, mark: 8, card: 30, tile: 40 } as const;

export const font = {
  sans: "'Manrope Variable', 'Noto Sans SC Variable', sans-serif",
  wordmark: "'Bricolage Grotesque', 'Noto Sans SC Variable', sans-serif",
} as const;

/** The two weights the site uses. */
export const weight = { regular: 480, medium: 650 } as const;

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
