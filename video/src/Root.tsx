import { Composition } from "remotion";
import { loadFonts } from "./fonts";
import { Poster } from "./Poster";
import { durationInFrames, Promo } from "./Promo";
import { FPS, HEIGHT, WIDTH } from "./theme";

void loadFonts();

/**
 * One composition per language and theme: promo-en and promo-zh in the site's light theme, promo-en-dark and promo-zh-dark in its dark
 * one. Each has a poster of its own, a one-frame title card (poster-en, poster-en-dark and so on; Poster.tsx) rendered with remotion
 * still (see package.json), so the player shows no picture of the page's controls before the film starts.
 */
export function Root() {
  return (
    <>
      {(["en", "zh"] as const).flatMap((lang) =>
        (["light", "dark"] as const).map((theme) => (
          <Composition
            key={`${lang}-${theme}`}
            id={theme === "light" ? `promo-${lang}` : `promo-${lang}-${theme}`}
            component={Promo}
            durationInFrames={durationInFrames()}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
            defaultProps={{ lang, theme }}
          />
        )),
      )}
      {(["en", "zh"] as const).flatMap((lang) =>
        (["light", "dark"] as const).map((theme) => (
          <Composition
            key={`poster-${lang}-${theme}`}
            id={theme === "light" ? `poster-${lang}` : `poster-${lang}-${theme}`}
            component={Poster}
            durationInFrames={1}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
            defaultProps={{ lang, theme, seconds: durationInFrames() / FPS }}
          />
        )),
      )}
    </>
  );
}
