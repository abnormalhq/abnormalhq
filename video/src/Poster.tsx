import { Coast, Wordmark } from "./Coast";
import { copies, type Lang } from "./copy";
import { font, type Theme } from "./theme";

/** Keep the middle of the sky clear for the player’s play button. */
export function Poster({ lang, theme, seconds }: { lang: Lang; theme: Theme; seconds: number }) {
  const t = copies[lang];
  return (
    <Coast theme={theme}>
      <div style={{ position: "absolute", top: 72 }}>
        <Wordmark size={62} />
      </div>
      <h1
        lang={t.htmlLang}
        style={{
          position: "absolute",
          top: 174,
          margin: 0,
          fontSize: 128,
          fontFamily: font.wordmark,
          fontWeight: 760,
          letterSpacing: "-0.05em",
          lineHeight: 1.25,
        }}
      >
        {t.titleLines.join(lang === "en" ? " " : "")}
      </h1>
      <div
        style={{
          position: "absolute",
          right: 44,
          bottom: 40,
          padding: "4px 20px",
          borderRadius: 15,
          backgroundColor: "#0f233d",
          color: "#fffef7",
          fontVariantNumeric: "tabular-nums",
          fontSize: 46,
          fontWeight: 650,
        }}
      >
        {Math.floor(seconds / 60)}:{String(Math.round(seconds % 60)).padStart(2, "0")}
      </div>
    </Coast>
  );
}
