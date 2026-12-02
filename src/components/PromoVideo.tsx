import { ChevronRightIcon } from "lucide-react";
import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { SectionTitle } from "~/components/ui/section-heading";
import { TextLink } from "~/components/ui/text-link";
import { configuredVideo, videoMimeType, type Lang, type PromoVideo as Video } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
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
    <Section id="video" aria-labelledby="video-title">
      {/* The words in one row across the page (the title, and beside it the lead with the film's download and its text
          version), then the film in what is left of the screen. */}
      <Container className="flex flex-1 flex-col">
        <div className="mb-12 grid gap-x-6 gap-y-5 max-sm:mb-8 lg:grid-cols-12">
          <SectionTitle className="lg:col-span-6" id="video-title">
            {v.title}
          </SectionTitle>
          <div className="lg:col-span-6">
            <p className="text-lead text-pretty text-foreground/80 max-lg:max-w-[38rem]">{v.description}</p>
            <div className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-3">
              <TextLink href={video.src} download>
                {v.download} <Icon name="up-right" className="size-4" />
              </TextLink>
              {/* The film has music and no voice; its words, for a visitor who cannot watch it, in a native <details> so it
                  opens without JavaScript too. Open, it takes a row of its own under the download link. */}
              <details className="group/transcript text-md/[1.6] text-muted-foreground open:basis-full">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 hover:text-foreground [&::-webkit-details-marker]:hidden">
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="size-4 transition-transform duration-100 group-open/transcript:rotate-90"
                  />
                  {v.transcriptTitle}
                </summary>
                <div id="video-transcript" className="mt-3 grid max-w-[72ch] gap-2">
                  {v.transcript.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </details>
            </div>
          </div>
        </div>
        {/* The film is drawn on the page's own paper in each theme, so the frame's ground is that paper too and no black bars
            show. From 1024px the frame runs from edge to edge and down to the section's foot, and the film is as large as
            fits in it at 16:9, in its middle: the layer inside the frame is a size container, which gives the film the
            frame's height to measure against. Narrower, the frame is the film's own shape. */}
        <figure className="relative overflow-hidden rounded-tile border border-border bg-card lg:min-h-80 lg:flex-1">
          <div className="lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:[container-type:size]">
            <VideoPlayer
              className="lg:w-[min(100cqw,calc(100cqh*16/9))]"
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
          </div>
          <figcaption className="sr-only">{v.label}</figcaption>
        </figure>
      </Container>
    </Section>
  );
}
