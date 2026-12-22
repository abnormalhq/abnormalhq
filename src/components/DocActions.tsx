import { CopyButton } from "~/components/ui/copy-button";
import { TextLink } from "~/components/ui/text-link";
import { site, type Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { markdownAddress } from "~/lib/pages";

/** A documentation page's Markdown version: open it, or copy its address to hand to an agent. `path` is without the language prefix. */
export function DocActions({ lang, path }: { lang: Lang; path: string }) {
  const { t, path: localized } = getCopy(lang);
  const { page } = t.docs;
  const markdown = markdownAddress(localized(path));
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <TextLink href={markdown}>{page.markdown}</TextLink>
      <CopyButton
        text={`${site.url}${markdown}`}
        label={page.copy}
        copiedLabel={page.copied}
        failedLabel={page.failed}
        variant="outline"
        size="sm"
      >
        {page.copy}
      </CopyButton>
    </div>
  );
}
