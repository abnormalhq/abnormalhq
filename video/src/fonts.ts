import "@fontsource-variable/albert-sans/wght.css";
import "@fontsource-variable/noto-sans-sc/wght.css";
import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender, staticFile } from "remotion";
import { copies } from "./copy";

/**
 * The website's faces, from the same npm packages the site uses: Albert Sans, and Noto Sans SC for Chinese, split by
 * unicode-range into slices a frame only downloads when it shows their characters. The self-hosted Bricolage Grotesque
 * is for the wordmark. The slices load on demand, so rendering waits until every character of both languages' copy has
 * loaded in both weights.
 */
export function loadFonts() {
  const text = JSON.stringify(copies);
  const handle = delayRender("Loading the fonts");
  return Promise.all([
    // The poster's title is in the site's text face as it is now (Poster.tsx).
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
    ...["400", "500"].flatMap((weight) =>
      ["Albert Sans Variable", "Noto Sans SC Variable"].map((family) =>
        document.fonts.load(`${weight} 32px "${family}"`, text),
      ),
    ),
  ]).then(() => continueRender(handle));
}
