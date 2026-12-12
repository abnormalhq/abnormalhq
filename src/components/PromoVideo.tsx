import { configuredVideo, videoMimeType, type Lang, type PromoVideo as Video } from "~/data/site";
import { getCopy } from "~/i18n";
import { Icon } from "./Icon";
import { VideoPlayer } from "./VideoPlayer";

export function PromoVideo({ lang, video = configuredVideo(lang) }: { lang: Lang; video?: Video | null }) {
  const { t } = getCopy(lang);
  if (!video) return null;
  const v = t.video;
  return (
    <figure>
      <VideoPlayer
        src={video.src}
        type={videoMimeType(video.src)}
        poster={video.poster}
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
      <figcaption className="media-info">
        <a className="post-link" href={video.src} download>
          {v.download} <Icon name="download" className="size-4" />
        </a>
        <details>
          <summary>{v.transcriptTitle}</summary>
          <div className="transcript">
            {v.transcript.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </figcaption>
    </figure>
  );
}
