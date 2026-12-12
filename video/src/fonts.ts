import "@fontsource-variable/noto-sans-sc/wght.css";
import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender, staticFile } from "remotion";
import { copies } from "./copy";

/** Preload the site fonts and only the Chinese glyph ranges used in the film. */
export function loadFonts() {
  const text = JSON.stringify(copies);
  const handle = delayRender("Loading the fonts");
  return Promise.all([
    loadFont({
      family: "Manrope Variable",
      url: staticFile("fonts/Manrope-Variable.woff2"),
      weight: "200 800",
    }),
    loadFont({
      family: "Bricolage Grotesque",
      url: staticFile("fonts/BricolageGrotesque-Variable.woff2"),
      weight: "200 800",
    }),
    ...["480", "650", "760"].map((weight) => document.fonts.load(`${weight} 32px "Noto Sans SC Variable"`, text)),
  ]).then(() => continueRender(handle));
}
