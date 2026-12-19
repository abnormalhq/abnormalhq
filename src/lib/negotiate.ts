import { site } from "~/data/site.ts";
import { wantsMarkdown } from "./accept.ts";
import { pages } from "./pages.ts";

const markdownByUrl = new Map(pages.map((page) => [page.url, page.markdown]));

export { wantsMarkdown };

/** The Markdown address this request should be routed to instead; undefined when no negotiation is needed. */
export function markdownUrl(request: Request): URL | undefined {
  const url = new URL(request.url);
  // www is 301-redirected to the main domain by the redirects in next.config.ts. Let it redirect on its original path first and negotiate on the main domain, otherwise it would redirect permanently to the /md/ address.
  if (url.hostname === site.wwwHost) return undefined;
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;

  const markdown = markdownByUrl.get(url.pathname);
  if (!markdown || !wantsMarkdown(request.headers.get("accept"))) return undefined;
  url.pathname = markdown;
  return url;
}

/**
 * The same address has an HTML and a Markdown version, so a negotiated response must declare Vary: Accept, or a shared cache could hand Markdown to a browser.
 * It has to be added at the Worker layer: in production, responses of prerendered routes do not always carry the Vary the route set itself.
 */
export function varyOnAccept(response: Response): Response {
  const negotiated = new Response(response.body, response);
  negotiated.headers.append("Vary", "Accept");
  return negotiated;
}
