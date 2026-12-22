import type { ReactNode } from "react";
import { DocsLayout } from "~/components/DocsLayout";
import type { LocaleParams } from "~/i18n/page-lang";
import { toLang } from "~/i18n/paths";

/** The documentation's frame around /docs/, /help/, /claude/ and /security/; the sidebar stays in place while its pages change. */
export default async function DocsFrame({ children, params }: LocaleParams & { children: ReactNode }) {
  return <DocsLayout lang={toLang((await params).locale)}>{children}</DocsLayout>;
}
