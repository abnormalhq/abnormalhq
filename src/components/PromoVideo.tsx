import { configuredVideo, videoMimeType, type Lang, type PromoVideo as Video } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
import { VideoPlayer } from "./VideoPlayer";

/**
 * The promo film, the third ink chapter, in the site's own player (VideoPlayer): it does not autoplay or interrupt visitors with sound, loads only metadata at first, and lets the poster hold the layout.
 * Before hydration, and without JavaScript, the player is a native <video controls>.
 * One per language (the text in the film is the page's language); the addresses are in promoVideos in src/data/site.ts, and without one the whole section is not rendered.
 */
export function PromoVideo({ lang, video = configuredVideo(lang) }: { lang: Lang; video?: Video | null }) {
  const { t } = getCopy(lang);
  if (!video) return null;
  const v = t.video;
  // The chapter is ink in both themes, so the film is the one drawn for the dark theme wherever there is one.
  const film = video.dark ?? { src: video.src, poster: video.poster };
  const type = videoMimeType(film.src);

  return (
    <section className="j-chapter-dark j-film-chapter" id="video" aria-labelledby="video-title">
      <div className="j-container">
        <h2 className="j-chapter-heading" id="video-title">
          {v.title}
        </h2>
        <p className="j-chapter-intro">{v.description}</p>
        <div className="j-film-links">
          <a className="j-start-link text-(--j-band-ink)" href={film.src} download>
            {v.download} <Icon name="download" className="size-3.5" />
          </a>
          {/* The film has music and no voice; its words, for a visitor who cannot watch it, in a native <details> so it
              opens without JavaScript too. Open, it takes a row of its own under the download link. */}
          <details className="j-film-transcript">
            <summary>{v.transcriptTitle}</summary>
            <div id="video-transcript">
              {v.transcript.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </details>
        </div>
      </div>
      <div className="j-film-wrap">
        {/* The film at its own 16:9 in the design's rounded frame; its poster is a title card of its own
            (video/src/Poster.tsx) that leaves the middle clear for the play button. */}
        <figure className="j-film-box">
          {/* The player stands on the film's own ground, so no paper shows at the edge of a poster scaled to a fraction of a pixel. */}
          <VideoPlayer
            className="bg-(--j-film-ground)"
            src={film.src}
            type={type}
            poster={film.poster || undefined}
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
      </div>
    </section>
  );
}
