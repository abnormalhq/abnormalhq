import type { Metadata } from "next";
import { Home } from "~/components/Home";
import { pageLang, type LocaleParams } from "~/i18n/page-lang";
import { pageMetadata } from "~/lib/metadata";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata({ lang: await pageLang(props), path: "/" });
}

export default async function HomePage(props: LocaleParams) {
  return <Home lang={await pageLang(props)} />;
}
