import { ChevronRightIcon } from "lucide-react";
import { Container } from "~/components/ui/container";
import { Section } from "~/components/ui/section";
import { TextLink } from "~/components/ui/text-link";
import { configuredVideo, videoMimeType, type Lang, type PromoVideo as Video } from "~/data/site";
import { getCopy } from "~/i18n";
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
    <Section id="video" aria-labelledby="video-title">
      {/* A split: the words on four columns, the film on the other eight, both starting on the title's top. */}
      <Container className="grid flex-1 content-start gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4 lg:pr-6">
          <SectionIntro title={v.title} titleId="video-title">
            <p>{v.description}</p>
          </SectionIntro>
          <TextLink href={video.src} download>
            {v.download} <Icon name="up-right" className="size-4" />
          </TextLink>
          {/* The film has music and no voice; its words, for a visitor who cannot watch it, in a native <details> so it opens
              without JavaScript too. */}
          <details className="group/transcript mt-6 text-md/[1.6] text-muted-foreground">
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
        {/* The film is drawn on the page's own paper in each theme, so the frame's ground is that paper too and no black bars show. */}
        <figure className="overflow-hidden rounded-tile border border-border bg-card lg:col-span-8">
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
          <figcaption className="sr-only">{v.label}</figcaption>
        </figure>
      </Container>
    </Section>
  );
}
