import type { ReactNode } from "react";
import { Img, staticFile } from "remotion";
import { BrandMark } from "./BrandMark";
import { color, font, themeStyle, type Theme } from "./theme";
import { Paper } from "./ui";

/** The title card and both ends of the film share the homepage horizon at two thirds of the frame. */
export function Coast({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <Paper style={{ ...themeStyle(theme), alignItems: "center", textAlign: "center" }}>
      <Img
        src={staticFile(theme === "light" ? "coast/day.webp" : "coast/night.webp")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      {children}
    </Paper>
  );
}

export function Wordmark({ size }: { size: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: size * 0.22,
        fontFamily: font.wordmark,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.055em",
        fontWeight: 780,
      }}
    >
      <div
        style={{
          borderRadius: size * 0.25,
          border: Math.ceil(size / 24) + "px solid #0f233d",
          boxShadow: `0 ${Math.ceil(size / 15)}px #0f233d`,
          backgroundColor: color.highlight,
        }}
      >
        <BrandMark size={size} radius={size * 0.2} />
      </div>
      <span>
        abnormal<span style={{ color: color.signal }}>.</span>
      </span>
    </div>
  );
}
