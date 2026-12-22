import type { ReactNode } from "react";
import type { Lang } from "~/data/site";
import { getCopy } from "~/i18n";
import { docsIndexPath } from "~/lib/docs-index";
import { docsNav } from "~/lib/docs-nav";
import { DocsSearch } from "./DocsSearch";
import { DocsSidebar } from "./DocsSidebar";

/**
 * The frame of the documentation (/docs/, /help/, /claude/, /security/): the sidebar with the search beside one raised sheet that holds
 * the page. On narrow screens the sheet fills the width and the sidebar folds up above it.
 */
export function DocsLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { docs } = getCopy(lang).t;
  return (
    <div className="bg-canvas">
      <div className="mx-auto grid gap-x-6 lg:w-[min(80rem,100%-2*var(--gutter))] lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <div className="min-w-0 max-lg:px-(--gutter)">
          <DocsSidebar nav={docsNav(lang)} label={docs.navTitle} menu={docs.menu}>
            <DocsSearch copy={docs.search} indexPath={docsIndexPath(lang)} />
          </DocsSidebar>
        </div>
        <div className="docs-sheet min-w-0 border-border bg-background max-lg:mt-6 max-lg:border-t lg:my-6 lg:rounded-panel lg:border">
          {children}
        </div>
      </div>
    </div>
  );
}
