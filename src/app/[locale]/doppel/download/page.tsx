import type { Metadata } from "next";
import { DoppelDownload } from "~/components/DoppelDownload";
import { copies } from "~/i18n";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { liveDoppelCatalog } from "~/lib/doppel-live";
import { pageMetadata } from "~/lib/metadata";

// The console's catalog is read on every request: a build must never bake in a price or a release.
export const dynamic = "force-dynamic";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  const lang = await pageLang(props);
  const t = copies[lang].doppel;
  return pageMetadata({ lang, path: "/doppel/download/", title: t.downloadsMetaTitle, description: t.setup });
}

export default async function DoppelDownloadPage(props: LocaleParams) {
  return <DoppelDownload lang={await pageLang(props)} catalog={await liveDoppelCatalog()} />;
}
