import { AbsoluteFill } from "remotion";
import { BrandMark } from "./BrandMark";
import { copies, type Lang } from "./copy";
import type { Theme } from "./theme";

/**
 * The colors of the site as it is now (src/styles/abnormal.css, the registry's @abnormal/theme), for the poster only: the
 * film itself was drawn with the palette in theme.ts and keeps it until it is rendered again.
 */
const palettes = {
  light: {
    paper: "#f9f8f5",
    ink: "#111111",
    muted: "#666666",
    line: "#dddddd",
    highlight: "#ffe14d",
    signal: "#111111",
  },
  dark: {
    paper: "#141412",
    ink: "#f0f0ea",
    muted: "#a6a69c",
    line: "#2e2e29",
    highlight: "#ffe14d",
    signal: "#ffe14d",
  },
} as const satisfies Record<Theme, Record<string, string>>;

const sans = '"Manrope Variable", "Noto Sans SC Variable", sans-serif';

/**
 * The poster the player shows before the film starts: a title card, not a frame of the film. It draws no buttons or
 * fields a visitor could take for the page's own, and it keeps its middle empty, where the player puts its play button
 * (about 150px across at this size, so its edge is near y 615): the mark and the wordmark sit at the top left, the title and the film's length at
 * the bottom left, under a highlighter stroke.
 */
export function Poster({ lang, theme, seconds }: { lang: Lang; theme: Theme; seconds: number }) {
  const t = copies[lang];
  const c = palettes[theme];
  return (
    <AbsoluteFill lang={t.htmlLang} style={{ backgroundColor: c.paper, color: c.ink, fontFamily: sans }}>
      <div style={{ position: "absolute", left: 120, top: 110, display: "flex", alignItems: "center", gap: 28 }}>
        <BrandMark size={84} radius={16} />
        <span
          style={{
            fontFamily: '"Bricolage Grotesque", sans-serif',
            fontSize: 64,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          abnormal<span style={{ color: c.signal }}>.</span>
        </span>
      </div>

      <div style={{ position: "absolute", left: 120, right: 120, bottom: 96 }}>
        <div style={{ width: 160, height: 14, borderRadius: 7, backgroundColor: c.highlight }} />
        <h1
          style={{
            margin: "36px 0 0",
            fontSize: 104,
            fontWeight: 500,
            lineHeight: 1.04,
            letterSpacing: t.htmlLang === "en" ? "-0.035em" : "0",
          }}
        >
          <span style={{ display: "block" }}>{t.titleLines[0]}</span>
          <span style={{ display: "block" }}>{t.titleLines[1]}</span>
        </h1>
        <p
          style={{
            margin: "32px 0 0",
            paddingTop: 28,
            borderTop: `2px solid ${c.line}`,
            fontSize: 36,
            color: c.muted,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>{t.posterNote}</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {Math.floor(seconds / 60)}:{String(Math.round(seconds % 60)).padStart(2, "0")}
          </span>
        </p>
      </div>
    </AbsoluteFill>
  );
}
