import type { Lang } from "~/data/site";
import { screenSrc, screenSrcSet, screens, type ScreenKey } from "~/lib/screens";
import { PhoneShell } from "./PhoneShell";
import { ThemedImage } from "./ThemedImage";

function Shot({ lang, name, className, sizes }: { lang: Lang; name: ScreenKey; className: string; sizes: string }) {
  const screen = screens.find(({ key }) => key === name)!;
  return (
    <ThemedImage
      className={className}
      light={{ src: screenSrc(lang, screen.key, screen.width), srcSet: screenSrcSet(lang, screen) }}
      dark={{ src: screenSrc(lang, screen.key, screen.width, "dark"), srcSet: screenSrcSet(lang, screen, "dark") }}
      sizes={sizes}
      width={screen.width}
      height={screen.height}
      alt=""
    />
  );
}

/**
 * The two wide pictures between the home page's chapters, where the editorial design had photographs: the real WebMail, as
 * product shots in the page's language and theme. The first sets the inbox on the brand's yellow; the second the calendar,
 * with the phone app beside it. Both only decorate (the demo and "Use it anywhere" show the same screens with their words),
 * so they are hidden from assistive technology.
 */
export function ProductBand({ lang, variant }: { lang: Lang; variant: "inbox" | "calendar" }) {
  const calendar = variant === "calendar";
  return (
    <section className={calendar ? "j-workspace-photo-chapter" : "j-photo-section"} aria-hidden="true">
      <div className="j-wide-photo-wrap">
        <div
          className={
            calendar ? "j-photo-frame j-workspace j-product-frame" : "j-photo-frame j-product-frame j-on-yellow"
          }
        >
          {calendar ? (
            <>
              <Shot
                lang={lang}
                name="calendar"
                className="j-product-shot j-product-shot-side"
                sizes="(max-width: 700px) 90vw, 760px"
              />
              <div className="j-product-phone">
                <PhoneShell>
                  <Shot lang={lang} name="phone" className="j-device-screen" sizes="176px" />
                </PhoneShell>
              </div>
            </>
          ) : (
            <Shot lang={lang} name="inbox" className="j-product-shot" sizes="(max-width: 700px) 90vw, 820px" />
          )}
        </div>
      </div>
    </section>
  );
}
