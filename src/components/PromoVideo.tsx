import { ChevronRightIcon } from "lucide-react";
import { Container } from "~/components/ui/container";
import { sectionSpaceClassName } from "~/components/ui/section-heading";
import { TextLink } from "~/components/ui/text-link";
import { configuredVideo, videoMimeType, type Lang, type PromoVideo as Video } from "~/data/site";
import { getCopy } from "~/i18n";
import { reveal } from "~/lib/reveal";
import { Icon } from "./Icon";
import { SectionIntro } from "./SectionIntro";
import { VideoPlayer } from "./VideoPlayer";

/**
 * The promo video under the hero, in the site's own player (VideoPlayer): it does not autoplay or interrupt visitors with sound, loads only metadata at first, and lets the poster hold the layout.
 * Before hydration, and without JavaScript, the player is a native <video controls>.
 * One per language (the text in the film is the page's language); the addresses are in promoVideos in src/data/site.ts, and without one the whole section is not rendered.
 */
export function PromoVideo({ lang, video = configuredVideo(lang) }: { lang: Lang; video?: Video | null }) {
  const { t } = getCopy(lang);
  if (!video) return null;
  const v = t.video;
  const type = videoMimeType(video.src);

  return (
    <section className="border-t border-border" id="video" aria-labelledby="video-title">
      <Container className={sectionSpaceClassName}>
        <SectionIntro title={v.title} titleId="video-title">
          <p>{v.description}</p>
        </SectionIntro>
        {/* Same treatment as the cards: a thin border, no fill, no shadow. The film is drawn on the page's own paper in each theme, so the background is that paper too and no black bars show. The figure is the film and its caption, which HTML wants first or last; the text version follows it on the same card. */}
        <div className="overflow-hidden rounded-panel border border-border bg-card" {...reveal(1)}>
          <figure>
            <VideoPlayer
              src={video.src}
              type={type}
              poster={video.poster || undefined}
              dark={video.dark}
              copy={{
                label: v.label,
                fallback: v.fallback,
                play: v.play,
                pause: v.pause,
                replay: v.replay,
                mute: v.mute,
                unmute: v.unmute,
                fullscreen: v.fullscreen,
                exitFullscreen: v.exitFullscreen,
                seek: v.seek,
                seekTemplate: v.seekTemplate,
                volume: v.volume,
              }}
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border px-5 py-3 text-sm/[1.6] text-muted-foreground max-phone:px-4">
              <span>{v.label}</span>
              <TextLink className="text-sm/[1.6]" href={video.src} download>
                {v.download} <Icon name="up-right" className="size-3.5" />
              </TextLink>
            </figcaption>
          </figure>
          {/* The film in words, for a visitor who cannot watch it: native <details>, so it opens without JavaScript too. */}
          <details className="group/transcript border-t border-border text-sm/[1.6] text-muted-foreground">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 px-5 py-3 hover:text-foreground max-phone:px-4 [&::-webkit-details-marker]:hidden">
              <ChevronRightIcon
                aria-hidden="true"
                className="size-3.5 transition-transform duration-100 group-open/transcript:rotate-90"
              />
              {v.transcriptTitle}
            </summary>
            <div id="video-transcript" className="grid max-w-[72ch] gap-2 px-5 pb-4 max-phone:px-4">
              {v.transcript.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </details>
        </div>
      </Container>
    </section>
  );
}
