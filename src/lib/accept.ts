// Keep src/lib/accept.ts in sync in abnormalhq/abnormalhq and abnormalhq/ui.
type MediaRange = { type: string; charset: boolean; q: number };

/** Both representations are UTF-8. Only parameters before q constrain a match. */
function matchingRange([type, ...parameters]: string[]): MediaRange | null {
  if (!type) return null;
  let charset = false;
  for (const field of parameters) {
    if (!field) continue; // RFC 9110 permits empty parameter slots.
    const equals = field.indexOf("=");
    if (equals < 1) return null;
    const name = field.slice(0, equals).trimEnd();
    const value = field.slice(equals + 1).trimStart();
    if (name === "q") {
      // A weight has at most three fractional digits. Keep accepting the common .5 shorthand.
      if (!/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?|\.\d{1,3})$/.test(value)) return null;
      return { type, charset, q: Number(value) };
    }
    if (name !== "charset") return null;
    const encoding = value.startsWith('"') && value.endsWith('"') ? value.slice(1, -1).replace(/\\(.)/g, "$1") : value;
    if (encoding !== "utf-8") return null;
    charset = true;
  }
  return { type, charset, q: 1 };
}

function parseAccept(accept: string | null): MediaRange[] {
  const ranges: MediaRange[] = [];
  if (!accept) return ranges;
  // Keep fields in wire order (including numeric names), and only split outside quoted strings.
  // An unclosed quote leaves the incomplete range uncommitted.
  const fields: string[] = [];
  let quoted = false;
  let start = 0;
  for (let i = 0; i <= accept.length; i++) {
    const char = accept[i];
    if (quoted && char === "\\") {
      i++;
      continue;
    }
    if (char === '"') quoted = !quoted;
    if (quoted || (char !== ";" && char !== "," && char !== undefined)) continue;
    fields.push(accept.slice(start, i).trim().toLowerCase());
    start = i + 1;
    if (char === ";") continue;
    const range = matchingRange(fields);
    if (range) ranges.push(range);
    fields.length = 0;
  }
  return ranges;
}

/** A matching range with an explicit charset is more specific than one without it. */
function weightOf(ranges: MediaRange[], type: string): number | undefined {
  const matching = ranges.filter((range) => range.type === type);
  return (matching.find((range) => range.charset) ?? matching[0])?.q;
}

/**
 * Markdown is only considered when text/markdown is spelled out, so requests with only wildcards still get HTML.
 * HTML takes the weight of the most specific matching range; on a tie Markdown wins, since browsers never send text/markdown.
 */
export function wantsMarkdown(accept: string | null): boolean {
  const ranges = parseAccept(accept);
  const markdown = weightOf(ranges, "text/markdown") ?? 0;
  const html = weightOf(ranges, "text/html") ?? weightOf(ranges, "text/*") ?? weightOf(ranges, "*/*") ?? 0;
  return markdown > 0 && markdown >= html;
}
