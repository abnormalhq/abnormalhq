import { doppelPricingMarkdownResponse } from "~/lib/pricing-markdown";

export const dynamic = "force-dynamic";

export function GET() {
  return doppelPricingMarkdownResponse("zh");
}
