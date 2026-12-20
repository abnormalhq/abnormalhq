import { mediaInfoClass, postLinkClass } from "./site-classes";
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
      <figcaption className={mediaInfoClass}>
        <a className={postLinkClass} href={video.src} download>
          {v.download} <Icon name="download" className="size-4" />
        </a>
        <details>
          <summary className="font-[650]">{v.transcriptTitle}</summary>
          <div className="mx-auto my-4 max-w-184 text-left [&_p]:leading-[1.7] [&_p]:text-muted-foreground [&_p+p]:mt-4">
            {v.transcript.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      </figcaption>
    </figure>
  );
}
