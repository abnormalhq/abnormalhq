import { doppelDownloadMarkdownResponse } from "~/lib/pricing-markdown";

export const dynamic = "force-dynamic";

export function GET() {
  return doppelDownloadMarkdownResponse("zh");
}
