/** Generate local, script-free SVG illustrations. Run from the repository root with Node 24. */
import { mkdirSync, writeFileSync } from "node:fs";
import { format } from "oxfmt";
import { illustrations, illustrationHeight, type Illustration } from "~/content/help/illustrations.ts";

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!);

mkdirSync("public/help/images", { recursive: true });
for (const [lang, entries] of Object.entries<Record<string, Illustration>>(illustrations)) {
  for (const [key, { title, alt, steps }] of Object.entries(entries)) {
    const height = illustrationHeight(steps.length);
    const nodes = steps
      .map(([heading, detail], index) => {
        const y = 120 + index * 132;
        return `<g transform="translate(0 ${y})">
  ${index < steps.length - 1 ? '<path d="M58 76v58m-6-6 6 6 6-6" fill="none" stroke="#697e93" stroke-width="2"/>' : ""}
  <rect x="100" y="0" width="584" height="108" rx="12" fill="#fff" stroke="#d4dfe8"/>
  <circle cx="58" cy="40" r="22" fill="#ffdf4a"/>
  <text x="58" y="48" text-anchor="middle" font-size="22" font-weight="600">${index + 1}</text>
  <text x="120" y="40" font-size="25" font-weight="600">${escape(heading)}</text>
  <text x="120" y="78" font-size="21" fill="#465b70">${escape(detail)}</text>
</g>`;
      })
      .join("\n");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${height}" viewBox="0 0 720 ${height}" lang="${lang}" role="img" aria-labelledby="title desc">
<title id="title">${escape(title)}</title>
<desc id="desc">${escape(alt)}</desc>
<rect width="720" height="${height}" fill="#e8f6ff"/>
<g fill="#0f233d" font-family="Manrope, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif">
<text x="36" y="37" font-size="14" letter-spacing="2" fill="#465b70">ABNORMAL / ${lang === "zh" ? "帮助图解" : "ILLUSTRATED HELP"}</text>
<text x="36" y="82" font-size="30" font-weight="600">${escape(title)}</text>
${nodes}
</g>
</svg>\n`;
    // Laid out as HTML, which the formatter reads SVG markup as.
    const { code, errors } = await format(`${lang}-${key}.html`, svg, { printWidth: 120 });
    if (errors.length > 0) throw new Error(`${lang}-${key}: ${errors.map((error) => error.message).join("; ")}`);
    writeFileSync(`public/help/images/${lang}-${key}.svg`, code);
  }
}
