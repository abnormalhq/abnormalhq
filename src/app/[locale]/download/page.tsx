import type { Metadata } from "next";
import { Download } from "~/components/Download";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";
import { fetchDesktopReleases } from "~/lib/releases";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].download;
  return pageMetadata({ lang, path: "/download/", title: t.metaTitle, description: t.metaDescription });
}

// The release list is read on every request (src/lib/releases.ts), so this page is not prerendered and a new mail release needs no redeploy.
export const dynamic = "force-dynamic";

export default async function DownloadPage(props: LocaleParams) {
  return <Download lang={await pageLang(props)} releases={await fetchDesktopReleases()} />;
}
