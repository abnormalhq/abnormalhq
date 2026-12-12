import { Badge } from "~/components/ui/badge";
import { BrandArrow } from "~/components/ui/brand-mark";
import { Container } from "~/components/ui/container";
import { TextLink } from "~/components/ui/text-link";
import { desktopDownloads, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { fileLabel, formatSize, releaseDate, type DesktopReleases } from "~/lib/releases";
import { downloadStructuredData } from "~/lib/structured-data";
import { CommandLine } from "./CommandLine";
import { ForThisComputer, OtherDeviceNote } from "./DownloadHint";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";
import { PostageStamp } from "~/components/ui/coast-art";
import { JsonLd } from "~/components/ui/json-ld";

/**
 * Desktop client download page: the macOS installer, version number, sign-in notes, past releases and checksums. The app is
 * made for the Mac only; a visitor on another computer or a phone is pointed at WebMail and mail apps instead (OtherDeviceNote).
 * releases is read on every request (src/lib/releases.ts); when unavailable, the version number and past releases are hidden and the download button still works.
 */
/** Previous versions shown before the fold; the rest open from "Show N earlier versions". */
const RECENT_RELEASES = 3;

export function Download({ lang, releases }: { lang: Lang; releases?: DesktopReleases }) {
  const { t, intl, links, path } = getCopy(lang);
  const d = t.download;
  const mac = d.macos;

  const renderRelease = (release: DesktopReleases["previous"][number]) => (
    <li className="flex flex-wrap items-baseline gap-x-8 gap-y-2 border-b border-border py-4" key={release.version}>
      <span className="flex min-w-40 items-baseline gap-3">
        <span className="font-mono text-base/[1.6] font-medium">{release.version}</span>
        <time className="text-sm/[1.6] text-muted-foreground" dateTime={release.releasedAt}>
          {releaseDate(release)}
        </time>
      </span>
      <span className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        {release.files.map((file) => (
          <TextLink className="inline text-sm/[1.6]" download href={file.url} key={file.name}>
            {fileLabel(file)} <span className="font-normal whitespace-nowrap">({formatSize(file.size)})</span>
          </TextLink>
        ))}
        <TextLink className="text-sm/[1.6]" href={release.manifestUrl}>
          {d.historyChecksums} <Icon name="up-right" className="size-3.5" />
        </TextLink>
      </span>
    </li>
  );

  return (
    <section aria-labelledby="download-title">
      <JsonLd data={downloadStructuredData(lang, releases)} />
      <PageHeader
        id="download-title"
        title={d.title}
        dot={t.dot}
        lead={d.intro}
        aside={<PostageStamp motif="desktop" />}
      >
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a className="post-button" href={desktopDownloads.macos} download>
            <Icon name="download" className="size-4" />
            {mac.download}
          </a>
          <p className="text-sm/prose text-muted-foreground">{mac.requirement}</p>
        </div>
        <OtherDeviceNote phone={d.phone} computer={d.otherComputer} webmail={links.webmail} apps={path("/help/")} />
      </PageHeader>
      <Container className="page-body">
        <div className="page-setup">
          <section aria-labelledby="install-title">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="page-heading" id="install-title">
                {mac.name}
              </h2>
              <ForThisComputer platform="macos" label={d.forThisComputer} />
            </div>
            {releases && (
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm/[1.6] text-muted-foreground">
                <span>{d.currentLabel}</span>
                <Badge className="font-mono" variant="brand">
                  {releases.current.version}
                </Badge>
                <span aria-hidden="true">·</span>
                <span>
                  {d.releasedLabel} <time dateTime={releases.current.releasedAt}>{releaseDate(releases.current)}</time>
                </span>
              </p>
            )}

            <CommandLine
              label={mac.brewLabel}
              code={desktopDownloads.brew}
              copy={d.copyCommand}
              copied={d.copiedCommand}
              failed={d.copyFailed}
            />
            <p className="mt-5 text-sm/prose text-muted-foreground">{mac.firstLaunch}</p>
          </section>
          <section aria-labelledby="desktop-sign-in">
            <h2 className="page-heading" id="desktop-sign-in">
              {d.signInTitle}
            </h2>
            <ol className="mt-5 grid gap-5 text-md/prose text-muted-foreground">
              {d.signInSteps.map((step, index) => (
                <li className="flex items-start gap-4" key={step}>
                  <span className="page-step" aria-hidden="true">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {releases && (
          <div className="mt-16 border-t border-dashed border-border pt-12">
            <h2 className="page-heading" id="previous-versions">
              {d.historyTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-base/prose text-muted-foreground">
              {releases.previous.length > 0 ? d.historyIntro : d.historyEmpty}
            </p>
            {releases.previous.length > 0 && (
              <>
                <ul aria-labelledby="previous-versions" className="mt-5 border-t border-border">
                  {releases.previous.slice(0, RECENT_RELEASES).map(renderRelease)}
                </ul>
                {/* The rest fold away: a dozen releases ran to a screen and a half on a phone. Native <details>, no script. */}
                {releases.previous.length > RECENT_RELEASES && (
                  <details className="group/history">
                    <summary className="mt-3 inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm/[1.6] text-foreground underline decoration-border underline-offset-4 hover:decoration-current [&::-webkit-details-marker]:hidden">
                      {intl("download.historyMore", { count: String(releases.previous.length - RECENT_RELEASES) })}
                      <Icon
                        name="plus"
                        className="size-3.5 transition-transform duration-150 group-open/history:rotate-45"
                      />
                    </summary>
                    <ul aria-labelledby="previous-versions" className="border-t border-border">
                      {releases.previous.slice(RECENT_RELEASES).map(renderRelease)}
                    </ul>
                  </details>
                )}
              </>
            )}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-2">
          <TextLink className="text-sm/[1.6]" href={desktopDownloads.manifest}>
            {d.checksums} <Icon name="up-right" className="size-3.5" />
          </TextLink>
          <span className="text-sm/[1.6] text-muted-foreground">
            {d.webmailNote}
            {t.space}
            <TextLink href={links.webmail}>
              {d.webmailLink} <BrandArrow className="size-3" />
            </TextLink>
          </span>
        </div>
      </Container>
    </section>
  );
}
