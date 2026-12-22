import { langs } from "~/i18n/paths";
import { docsIndex } from "~/lib/docs-index";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return langs.map((lang) => ({ file: `${lang}.json` }));
}

/** The documentation's search index of one language, read by src/components/DocsSearch.tsx. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const lang = langs.find((candidate) => `${candidate}.json` === file);
  if (!lang) return new Response(null, { status: 404 });
  // The index is no page of its own; what it leads to is.
  return Response.json(docsIndex(lang), { headers: { "X-Robots-Tag": "noindex" } });
}
