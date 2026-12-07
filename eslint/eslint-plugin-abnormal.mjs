/*
 * An ESLint plugin that keeps hand-picked values out of a product's UI, so a change to the theme reaches every screen.
 * Install it with `shadcn add @abnormal/eslint-plugin`, then in eslint.config.mjs:
 *
 *   import css from "@eslint/css";
 *   import { tailwind4 } from "tailwind-csstree";
 *   import abnormal from "./eslint/eslint-plugin-abnormal.mjs";
 *
 *   { files: ["**\/*.{ts,tsx}"], plugins: { abnormal }, rules: { "abnormal/no-hardcoded-classes": "error" } },
 *   { files: ["**\/*.css"], language: "css/css", languageOptions: { customSyntax: tailwind4 },
 *     plugins: { css, abnormal }, rules: { "abnormal/no-hardcoded-css": "error" } },
 *
 * and leave out the theme (abnormal.css), where the literal values live. The Tailwind syntax lets the CSS parser read
 * @theme, @utility, @apply with variants and nested rules, so every declaration in them is checked. A @keyframes inside
 * @theme and an @apply of an arbitrary variant (data-[orientation=vertical]:underline) are beyond that syntax for now and fail as
 * a parse error, so nothing passes unchecked; add `tolerant: true` only if your CSS holds one, knowing it also lets
 * other syntax errors (a missing brace) through. Blocks of your config
 * that set rules without `files` (eslint-config-next's, for one) also run on CSS, whose syntax their rules cannot read:
 * give them `files: ["**\/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"]`.
 *
 * A value that has to stay takes a comment on its line or the line above that contains `abnormal-allow` and says why
 * (`// abnormal-allow: a QR code is black on white in every theme`). It is a plain comment, so code that carries one
 * lints the same where the plugin is not installed; the registry's components use it for that reason. An
 * `eslint-disable-next-line abnormal/no-hardcoded-classes -- reason` comment works too, where the plugin is loaded.
 * In a project with existing values, `eslint --suppress-rule abnormal/no-hardcoded-classes` records them in
 * eslint-suppressions.json, so only new ones fail; the file shrinks as they are fixed (`eslint --prune-suppressions`).
 *
 * no-hardcoded-classes reads every string in a TS or TSX file as a possible class list, and the style objects of JSX:
 * - Tailwind's palette (text-zinc-500, bg-sky-500/12) and arbitrary colors (bg-[#f7f7f4]): use a semantic color, or a
 *   category hue for things told apart by color.
 * - dark: with a color: the theme's colors already change with the theme.
 * - Arbitrary font sizes (text-[13px]): use the type scale, text-2xs to text-display-lg. text-[0px], which hides text
 *   while keeping it in the accessibility tree, stays allowed.
 * - Arbitrary whole-pixel spacing, in px or rem (mt-[18px], mt-[3.25rem]): use a spacing step (mt-4.5, mt-13), so the
 *   density reaches it. Values that fall between pixels (mt-[0.2rem]) are left alone.
 * - Tailwind's own radii and shadows (rounded-md, shadow-lg) and arbitrary radii above 2px: use rounded-chip /
 *   control / mark / panel / dialog and shadow-control / panel / popover / sheet. rounded-xs (2px) and pill radii of
 *   999px or more stay allowed, like rounded-full.
 * - Numeric layers of 10 or more (z-50, z-60, z-[60]): use z-raised, z-sticky, z-header, z-chrome, z-overlay,
 *   z-floating or z-skip-link. Small arbitrary layers under 10 (z-[2]) stay allowed for stacking inside one component,
 *   and so do negative ones (-z-10, behind the parent).
 * - Letter spacing that has a name (tracking-[-0.02em]): tracking-title, heading, display or caps.
 * - Hex and rgb() colors in a JSX style object.
 *
 * no-hardcoded-css checks declarations in CSS files (custom property definitions are left alone):
 * - Hex, rgb(), hsl() and oklch() colors: use var(--token). url() references (url(#mask)) and strings are not colors.
 * - font-size, or the size in the font shorthand, in px or rem: var(--text-*).
 * - padding, margin, gap and inset in px of 3 or more: --spacing(n) or calc(var(--spacing) * n).
 * - border-radius in px above 2 and below 999 (a pill): var(--radius-*).
 * - z-index of 10 or more: var(--z-index-*).
 *
 * no-deprecated-colors reports theme colors that are other names for one another in every theme (bg-brand is
 * bg-primary, bg-surface and bg-secondary are bg-muted, info is indigo) and `eslint --fix` moves them to the name that
 * stays. The old names still work; turn it on as "warn" while a project moves off them, then as "error":
 *
 *   { files: ["**\/*.{ts,tsx}"], plugins: { abnormal }, rules: { "abnormal/no-deprecated-colors": "warn" } },
 *
 * Two rules keep every hint in the theme's tooltip, which opens where there is room and is never covered:
 *
 *   { files: ["**\/*.tsx"], plugins: { abnormal },
 *     rules: { "abnormal/no-native-title": "error", "abnormal/icon-button-label": "error" } },
 *
 * no-parent-imports reports a module path that climbs out of its file's folder (`../`), in imports, exports, import(),
 * import types, require() and Vitest's vi.mock family. A climbing path is hard to read and breaks when a file moves:
 * import through the project's `~` alias for its source root instead (`~/lib/utils`), and across workspace packages
 * through the package's name. A path into the same folder (`./`) stays allowed. Given `aliases` (folders relative to
 * where ESLint runs), it reports a climbing path into one of those folders and `eslint --fix` rewrites it through the
 * alias; a path to a file outside all of them (a config file at the root, a test helper beside the tests) has no alias
 * to take and may climb. Without `aliases` every climbing path is reported:
 *
 *   { files: ["**\/*.{ts,tsx,mts,mjs}"], plugins: { abnormal },
 *     rules: { "abnormal/no-parent-imports": ["error", { aliases: { "~/": "src" } }] } },
 *
 * no-native-title reports `title` on HTML elements and on the components that pass it to one (Button, IconButton, Link,
 * Toggle, ToggleGroupItem, ThemePicker, LanguagePicker; the `components` option replaces the list). The browser's title ignores the theme, waits
 * about a second, never opens for the keyboard and can sit over the thing it explains. Use IconButton's label for an
 * icon button, TruncatedText for cut text and LabelTooltip for anything else. An iframe's, frame's or object's title
 * (its accessible name), abbr's and a style sheet link's are left alone.
 * icon-button-label reports a Button of an icon size (icon, icon-xs, icon-sm, icon-lg) outside a TooltipTrigger: use
 * IconButton, whose required label is the name and the tooltip. It also reports a bare <button> that shows no text
 * (only icons, or text marked sr-only) outside a TooltipTrigger or LabelTooltip. A button whose attributes are spread
 * is left alone, since the name may be in the spread, and so is one that is hidden or aria-hidden. A childless button
 * given as another element's `render` is read through that element: its children and where it sits. A server-only
 * page, which cannot run the tooltip, marks its buttons with `abnormal-allow:` and a reason.
 *
 */

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLOR_PROPS =
  "text|bg|border|border-[trblxyse]|ring|ring-offset|fill|stroke|from|via|to|outline|divide|decoration|shadow|accent|caret|placeholder|inset-shadow|inset-ring";
const SPACING_PROPS =
  "p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|left|right|bottom|start|end|scroll-m|scroll-mt|scroll-mb|scroll-p|scroll-pt|scroll-pb";

/** An opacity modifier: /50, /[.5] or /(--alpha). */
const OPACITY = "(?:/(?:\\d+|\\[[^\\]]+\\]|\\([^)]+\\)))?";
const palette = new RegExp(`^-?(?:${COLOR_PROPS})-(?:${PALETTE})-\\d{2,3}${OPACITY}$`);
const blackWhite = new RegExp(`^(?:${COLOR_PROPS})-(?:black|white)${OPACITY}$`);
const arbitraryColor = new RegExp(`^(?:${COLOR_PROPS})-\\[(?:#|rgba?\\(|hsla?\\(|oklch\\(|color:#)`);
// A line height after the size (text-[13px]/6) is part of the same class, and a length: hint names the same size.
const fontSize = /^text-\[(?:length:)?(?!0(?:px|rem)?\])\d*\.?\d+(?:px|rem)\](?:\/\S+)?$/i;
const spacing = new RegExp(`^-?(?:${SPACING_PROPS})-\\[(\\d*\\.?\\d+)(px|rem)\\]$`);
const radius =
  /^rounded(?:-(?:[trblse]|tl|tr|bl|br|ss|se|es|ee))?-(?:(sm|md|lg|xl|2xl|3xl|4xl)|\[(\d*\.?\d+)(px|rem)\])$/;
const shadow = /^shadow-(?:2xs|xs|sm|md|lg|xl|2xl)$/;
const zNumber = /^z-(?:(\d+)|\[(\d+)\])$/;
const tracking = /^tracking-\[(-0\.01em|-0\.02em|-0\.03em|0\.06em)\]$/;
const trackingName = { "-0.01em": "title", "-0.02em": "heading", "-0.03em": "display", "0.06em": "caps" };
const literalColor = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(\s*\d/;

/**
 * A CSS value with its strings emptied and its url() references dropped: neither holds a color or a size, whatever its
 * text looks like ("#1", a family named "Mono 12px", url(#mask)). One scan reads both, so a ) inside url("a).png") or an
 * escaped quote in url(a\'b.png) cannot end either early and hide what follows.
 */
function bareValue(value) {
  let bare = "";
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    // A comment reads as a space: it holds no value, and an apostrophe in it must not open a string.
    if (value.startsWith("/*", index)) {
      const close = value.indexOf("*/", index + 2);
      index = close === -1 ? value.length : close + 1;
      bare += " ";
      continue;
    }
    const url = /^url\(/i.test(value.slice(index, index + 4)) && !/[\w-]/.test(value[index - 1] ?? "");
    if (char !== '"' && char !== "'" && !url) {
      bare += char;
      continue;
    }
    // Scan to the closing quote, or to the url's closing parenthesis outside its own quotes; a backslash escapes the
    // next character, a line break included.
    let quote = url ? null : char;
    let end = url ? index + 4 : index + 1;
    for (; end < value.length; end++) {
      const next = value[end];
      if (next === "\\") end++;
      else if (quote && next === quote) {
        if (!url) break;
        quote = null;
      } else if (!quote && (next === '"' || next === "'")) quote = next;
      else if (!quote && next === ")") break;
    }
    bare += url ? "" : '""';
    index = end;
  }
  return bare;
}

/** The value without each call of the named functions (var|clamp), however deeply their arguments nest. */
function withoutCalls(value, names) {
  const start = new RegExp(`\\b(?:${names})\\(`, "gi");
  let rest = "";
  let index = 0;
  for (let match = start.exec(value); match; match = start.exec(value)) {
    rest += value.slice(index, match.index);
    let end = match.index + match[0].length;
    for (let depth = 1; end < value.length && depth > 0; end++) {
      if (value[end] === "(") depth++;
      else if (value[end] === ")") depth--;
    }
    index = end;
    start.lastIndex = end;
  }
  return rest + value.slice(index);
}

/** The font shorthand without its line height: the term after the top-level slash, a calc() in it whole. */
function withoutLineHeight(value) {
  let depth = 0;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (char === "(") depth++;
    else if (char === ")") depth--;
    else if (char === "/" && depth === 0) {
      let end = index + 1;
      while (/\s/.test(value[end] ?? "")) end++;
      for (let inner = 0; end < value.length; end++) {
        if (value[end] === "(") inner++;
        else if (value[end] === ")") inner--;
        else if (inner === 0 && /[\s,]/.test(value[end])) break;
      }
      return `${value.slice(0, index)} ${value.slice(end)}`;
    }
  }
  return value;
}

/** The index of the unescaped quote that closes a quoted run, searching from an index, or -1. */
function closingQuote(text, from, quote) {
  for (let close = from; close < text.length; close++) {
    if (text[close] === "\\") close++;
    else if (text[close] === quote) return close;
  }
  return -1;
}

/**
 * Inside an arbitrary value or variant a quoted string is data (content-['('], [title$=']'], [data-x='a b']): when the
 * character at index opens one, the index of its closing quote, so brackets, spaces and colons in it count for
 * nothing. A quote with no partner in the text is left as it is; a template carries it into the next quasi instead.
 */
function skipQuoted(text, index) {
  const quote = text[index];
  if (quote !== "'" && quote !== '"') return index;
  const close = closingQuote(text, index + 1, quote);
  return close < 0 ? index : close;
}

/** The utility a class names, without its variants (hover:, md:, dark:, group-data-[x]/name:) or the ! marker. */
function split(token) {
  let depth = 0;
  let cut = -1;
  for (let index = 0; index < token.length; index++) {
    const char = token[index];
    if (char === "[" || char === "(") depth++;
    else if (char === "]" || char === ")") depth--;
    else if (char === ":" && depth === 0) cut = index;
    else if (depth > 0) index = skipQuoted(token, index);
  }
  const variants = cut < 0 ? [] : token.slice(0, cut).split(":");
  const utility = token.slice(cut + 1).replace(/^!|!$/g, "");
  return { variants, utility };
}

/** What is wrong with one class, or undefined. */
export function checkClass(token) {
  const { variants, utility } = split(token);
  const isColor = palette.test(utility) || blackWhite.test(utility) || arbitraryColor.test(utility);
  if (variants.includes("dark") && isColor)
    return `"${token}": the theme's colors already change with the theme; use a semantic color without dark:.`;
  if (palette.test(utility))
    return `"${token}": use a semantic color (text-muted-foreground, text-destructive, text-warning, text-success) or a category hue (text-category-blue).`;
  if (arbitraryColor.test(utility)) return `"${token}": use a theme color instead of a literal one.`;
  if (blackWhite.test(utility))
    return `"${token}": use a theme color (bg-overlay for a backdrop, bg-background, text-foreground); a value that must stay white or black says why in an abnormal-allow comment.`;
  if (fontSize.test(utility)) return `"${token}": use the type scale (text-2xs, text-xs … text-display-lg).`;
  const space = utility.match(spacing);
  if (space) {
    const px = Number(space[1]) * (space[2] === "rem" ? 16 : 1);
    if (px >= 3 && Number.isInteger(px))
      return `"${token}": use a spacing step (${token.replace(/\[[^\]]*\](?=!?$)/, String(px / 4))}), so the density reaches it.`;
  }
  const corner = utility.match(radius);
  const cornerPx = corner && Number(corner[2]) * (corner[3] === "rem" ? 16 : 1);
  if (corner && (corner[1] || (cornerPx > 2 && cornerPx < 999)))
    return `"${token}": use rounded-chip, rounded-control, rounded-mark, rounded-panel or rounded-dialog.`;
  if (shadow.test(utility)) return `"${token}": use shadow-control, shadow-panel, shadow-popover or shadow-sheet.`;
  const layer = utility.match(zNumber);
  if (layer && Number(layer[1] ?? layer[2]) >= 10)
    return `"${token}": use the stacking scale (z-raised, z-sticky, z-header, z-chrome, z-overlay, z-floating, z-skip-link).`;
  const named = utility.match(tracking);
  if (named) return `"${token}": use tracking-${trackingName[named[1]]}.`;
  return undefined;
}

/** The lines an `abnormal-allow` comment covers: the lines it spans and the one after it. */
function allowedLines(sourceCode) {
  const comments = typeof sourceCode.getAllComments === "function" ? sourceCode.getAllComments() : sourceCode.comments;
  const lines = new Set();
  for (const comment of comments ?? []) {
    if (!(comment.value ?? sourceCode.getText(comment)).includes("abnormal-allow")) continue;
    for (let line = comment.loc.start.line; line <= comment.loc.end.line + 1; line++) lines.add(line);
  }
  return lines;
}

/** @type {import("eslint").Rule.RuleModule} */
const noHardcodedClasses = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Use the theme's semantic colors, type scale, spacing steps, radii, shadows and layers in classes.",
    },
    schema: [],
  },
  create(context) {
    const allowed = allowedLines(context.sourceCode);
    function checkString(node, value) {
      if (value.length > 4000 || !value.includes("-") || allowed.has(node.loc.start.line)) return;
      for (const token of value.split(/\s+/)) {
        if (!token) continue;
        const problem = checkClass(token);
        if (problem) context.report({ node, message: problem });
      }
    }
    function inStyleAttribute(node) {
      for (const ancestor of context.sourceCode.getAncestors(node).reverse()) {
        if (ancestor.type === "JSXAttribute") return ancestor.name?.name === "style";
        if (ancestor.type === "CallExpression" || ancestor.type.startsWith("Function")) return false;
      }
      return false;
    }
    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        if (node.parent?.type === "Property" && node.parent.value === node && inStyleAttribute(node)) {
          if (literalColor.test(bareValue(node.value)) && !allowed.has(node.loc.start.line))
            context.report({ node, message: `"${node.value}": use var(--token) for a color in a style object.` });
          return;
        }
        if (node.parent?.type === "ImportDeclaration" || node.parent?.type === "ExportNamedDeclaration") return;
        checkString(node, node.value);
      },
      TemplateElement(node) {
        const text = node.value.cooked ?? node.value.raw;
        const literal = node.parent;
        // A backtick string with nothing interpolated is the same value in a style object as a quoted one.
        if (
          literal.type === "TemplateLiteral" &&
          literal.expressions.length === 0 &&
          literal.parent?.type === "Property" &&
          literal.parent.value === literal &&
          inStyleAttribute(literal)
        ) {
          if (literalColor.test(bareValue(text)) && !allowed.has(node.loc.start.line))
            context.report({ node, message: `"${text}": use var(--token) for a color in a style object.` });
          return;
        }
        checkString(node, text);
      },
    };
  },
};

/**
 * Theme colors that are other names for one another in every theme: each stays in abnormal.css for now, so nothing
 * breaks, and no-deprecated-colors moves classes to the name that stays. Names that only match in the light theme
 * (signal, ink) are not on the list: they part in dark.
 */
export const DEPRECATED_COLORS = {
  brand: "primary",
  "brand-foreground": "primary-foreground",
  surface: "muted",
  secondary: "muted",
  "secondary-foreground": "foreground",
  info: "indigo",
};
const deprecatedColor = new RegExp(
  `^(-?)(${COLOR_PROPS})-(${Object.keys(DEPRECATED_COLORS)
    .sort((a, b) => b.length - a.length)
    .join("|")})(${OPACITY})$`,
);

const deprecatedAnywhere = new RegExp(
  `(-?)(${COLOR_PROPS})-(${Object.keys(DEPRECATED_COLORS)
    .sort((a, b) => b.length - a.length)
    .join("|")})(?![\\w-])`,
  "g",
);

/** Text with each deprecated color name, wherever it sits, read as the name that stays (text-secondary excepted). */
function settled(text) {
  return text.replace(deprecatedAnywhere, (match, minus, prop, name) =>
    prop === "text" && name === "secondary" ? match : `${minus}${prop}-${DEPRECATED_COLORS[name]}`,
  );
}

/**
 * How Tailwind orders two utilities for one property: by character code, except that runs of digits compare as
 * numbers (bg-primary/50 before bg-primary/100), a port of the compare() Tailwind 4 sorts candidates with.
 */
function tailwindOrder(one, other) {
  const isDigit = (code) => code >= 48 && code <= 57;
  const length = Math.min(one.length, other.length);
  for (let index = 0; index < length; index++) {
    const a = one.charCodeAt(index);
    const b = other.charCodeAt(index);
    if (isDigit(a) && isDigit(b)) {
      let end = index + 1;
      while (isDigit(one.charCodeAt(end))) end++;
      let otherEnd = index + 1;
      while (isDigit(other.charCodeAt(otherEnd))) otherEnd++;
      const run = one.slice(index, end);
      const otherRun = other.slice(index, otherEnd);
      const difference = Number(run) - Number(otherRun);
      if (difference) return difference;
      if (run !== otherRun) return run < otherRun ? -1 : 1;
      continue;
    }
    if (a !== b) return a - b;
  }
  return one.length - other.length;
}

/**
 * Utilities that share a color utility's prefix but set another property: background size, position, repeat and
 * images; border, ring, outline, divide and stroke widths and styles; the theme's font sizes and text alignment,
 * wrapping and shadows (a font size may carry a line height, text-lg/6); box shadow sizes; gradient stop positions; and arbitrary values that are lengths, images or
 * positions. Anything else under the prefix may name a color (a theme color, any palette, fill-none), so it counts.
 */
const NOT_A_COLOR = new RegExp(
  "^-?(?:" +
    [
      "bg-(?:fixed|local|scroll|clip-[\\w-]+|origin-[\\w-]+|repeat(?:-[\\w-]+)?|no-repeat|auto|cover|contain|size-.+|position-.+|(?:top|bottom|left|right|center)(?:-(?:top|bottom|left|right))?|none|linear-.+|radial(?:-.+)?|conic(?:-.+)?|gradient-.+|blend-.+)",
      "border(?:-[trblxyse])?(?:-\\d+)?",
      "border(?:-[trblxyse])?-(?:solid|dashed|dotted|double|hidden|none)",
      "border-(?:collapse|separate|spacing(?:-.+)?)",
      "text-(?:(?:\\d?xs|sm|md|base|lg|\\d?xl|display(?:-[\\w-]+)?|hero|label|lead|section|subhead)(?:/\\S+)?|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip|shadow(?:-.+)?)",
      "ring(?:-offset)?-\\d+|ring-inset",
      "outline(?:-\\d+|-none|-dashed|-dotted|-double|-solid|-hidden|-offset-.+)?",
      "decoration-(?:solid|double|dotted|dashed|wavy|auto|from-font|clone|slice|\\d+)",
      "divide-(?:[xy](?:-\\d+|-reverse)?|solid|dashed|dotted|double|none)",
      "(?:from|via|to)-\\d+%",
      "shadow-(?:2xs|xs|sm|md|lg|xl|2xl|none|inner|control|panel|popover|sheet)",
      "inset-(?:shadow|ring)(?:-(?:2xs|xs|sm|none|\\d+))?",
      "stroke-\\d+",
      "[\\w-]+-[\\[(](?:\\d|-\\d|\\.\\d|(?:length|url|image|size|position|line-width|number|percentage|family-name|weight):|url\\()",
    ].join("|") +
    ")$",
);

/**
 * The class to use instead of one with a deprecated color, or undefined. "text-secondary" is left alone: it is also the
 * name of the secondary text color's variable (--text-secondary), which code passes around as a string.
 */
export function deprecatedColorClass(token) {
  const { utility } = split(token);
  const match = utility.match(deprecatedColor);
  if (!match) return undefined;
  const [, minus, prop, name, opacity] = match;
  if (prop === "text" && name === "secondary") return undefined;
  const next = `${minus}${prop}-${DEPRECATED_COLORS[name]}${opacity}`;
  const at = token.lastIndexOf(utility);
  return { name, replacement: token.slice(0, at) + next + token.slice(at + utility.length) };
}

/**
 * Each whole class in a string, with its index. Whitespace and quotes split classes only outside brackets and
 * parentheses, so an arbitrary variant such as [&[data-token='bg-brand']]:block stays one class and the quoted value in
 * its selector is never read as a class of its own.
 */
export function* classCandidates(text, depth = 0, separators = /[ \t\n\f\r"'`]/, quote = "") {
  // A string that starts inside an arbitrary variant's brackets (the rest of a selector an interpolation cut) starts
  // mid-class, and inside that selector's quoted value when the cut fell there.
  let start = depth > 0 ? 0 : -1;
  let index = 0;
  if (depth > 0 && quote) {
    const close = closingQuote(text, 0, quote);
    index = close < 0 ? text.length : close + 1;
  }
  for (; index <= text.length; index++) {
    const char = text[index];
    const separates = char === undefined || (depth === 0 && separators.test(char));
    if (separates) {
      if (start >= 0) yield [start, text.slice(start, index)];
      start = -1;
      continue;
    }
    if (start < 0) start = index;
    // An escaped character never opens, closes or splits anything. A class attribute splits at whitespace whatever
    // comes before it, so outside brackets a backslash does not hold whitespace in a class (custom\ bg-info).
    if (char === "\\") {
      if (depth > 0 || !/[ \t\n\f\r]/.test(text[index + 1] ?? "")) index++;
    } else if (char === "[" || char === "(") depth++;
    else if ((char === "]" || char === ")") && depth > 0) depth--;
    else if (depth > 0) index = skipQuoted(text, index);
  }
}

/**
 * A string's source text between its delimiters decoded the way JavaScript reads it, with the source offset of each
 * decoded character (and one past the last), so a class found in the value maps back to the exact text to replace.
 */
export function decodeString(raw) {
  let text = "";
  const at = [];
  let index = 0;
  const hexDigits = (from, to) => {
    const digits = raw.slice(index + from, index + to);
    return digits.length === to - from && /^[\da-f]+$/i.test(digits) ? parseInt(digits, 16) : NaN;
  };
  while (index < raw.length) {
    let length = 1;
    let chars = raw[index];
    if (chars === "\\") {
      const next = raw[index + 1] ?? "";
      const close = next === "u" && raw[index + 2] === "{" ? raw.indexOf("}", index + 3) : -1;
      // Only a tagged template can hold a malformed escape (\u{41 or \u{110000}). The rule skips those, and any that
      // still arrive read as the escaped letter, so the decoder always moves on and never throws.
      length = 2;
      if (next === "\r" && raw[index + 2] === "\n") {
        // A line continuation adds nothing to the value.
        length = 3;
        chars = "";
      } else if (/[\n\r\u2028\u2029]/.test(next)) chars = "";
      else if (next === "x" && hexDigits(2, 4) >= 0) {
        length = 4;
        chars = String.fromCharCode(hexDigits(2, 4));
      } else if (close > 0 && hexDigits(3, close - index) <= 0x10ffff) {
        chars = String.fromCodePoint(hexDigits(3, close - index));
        length = close - index + 1;
      } else if (next === "u" && raw[index + 2] !== "{" && hexDigits(2, 6) >= 0) {
        length = 6;
        chars = String.fromCharCode(hexDigits(2, 6));
      } else if (/[0-7]/.test(next)) {
        const digits = raw.slice(index + 1).match(/^[0-3]?[0-7]{1,2}/)[0];
        length = 1 + digits.length;
        chars = String.fromCharCode(parseInt(digits, 8));
      } else chars = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v" }[next] ?? next;
    }
    // One offset per UTF-16 unit, so indexes into the decoded text line up with it.
    for (let unit = 0; unit < chars.length; unit++) at.push(index);
    text += chars;
    index += length;
  }
  at.push(raw.length);
  return { text, at };
}

const JSX_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };

/**
 * A JSX attribute's quoted text as JSX reads it: character references (&amp; &#32;) are decoded and backslashes stay
 * as written. Offsets work as in decodeString.
 */
export function decodeJsxText(raw) {
  let text = "";
  const at = [];
  let index = 0;
  while (index < raw.length) {
    let length = 1;
    let chars = raw[index];
    const ref = chars === "&" ? raw.slice(index).match(/^&(?:#x([\dA-Fa-f]+)|#(\d+)|([A-Za-z][A-Za-z\d]*));/) : null;
    const point = ref?.[1] ? parseInt(ref[1], 16) : ref?.[2] ? parseInt(ref[2], 10) : NaN;
    // A reference can decode to the character it starts with (&amp;), so whether one was read is tracked, not compared.
    if (point <= 0x10ffff) {
      chars = String.fromCodePoint(point);
      length = ref[0].length;
    } else if (ref?.[3] && Object.hasOwn(JSX_ENTITIES, ref[3])) {
      chars = JSX_ENTITIES[ref[3]];
      length = ref[0].length;
    }
    for (let unit = 0; unit < chars.length; unit++) at.push(index);
    text += chars;
    index += length;
  }
  at.push(raw.length);
  return { text, at };
}

/**
 * Brackets a piece of class text leaves open at its end, brackets it closes without having opened, and the quote of a
 * quoted value inside those brackets that is still open at its end ("" if none).
 */
function bracketBalance(text) {
  let open = 0;
  let stray = 0;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === "\\") index++;
    else if (char === "[" || char === "(") open++;
    else if (char === "]" || char === ")") {
      if (open > 0) open--;
      else stray++;
    } else if (open > 0 && (char === "'" || char === '"')) {
      const close = closingQuote(text, index + 1, char);
      if (close < 0) return { open, stray, quote: char };
      index = close;
    }
  }
  return { open, stray, quote: "" };
}

/**
 * Whether known text ends (or starts) a class: its edge is ASCII whitespace, which is all a class attribute splits at,
 * and it is not inside an arbitrary variant's brackets there.
 */
function endsClass(text, side) {
  if (side === "end") return /[ \t\n\f\r]/.test(text.at(-1) ?? "") && bracketBalance(text).open === 0;
  return /[ \t\n\f\r]/.test(text[0] ?? "") && bracketBalance(text).stray === 0;
}

/** Calls whose string arguments are classes, wherever the call sits. */
const CLASS_HELPERS = /^(?:cn|cx|clsx|classnames|classNames|cva|tv|twMerge|twJoin)$/;

/** JSX attributes whose values are classes: class, className, classNames, contentClassName. Not data-classnames. */
const CLASS_ATTRIBUTE = /^(?:class|className|classNames|[A-Za-z][A-Za-z\d]*ClassNames?)$/;

/** Class helpers whose object arguments map classes (the keys) to whether they apply. cva and tv take variant names. */
const DICTIONARY_HELPERS = /^(?:cn|cx|clsx|classnames|classNames)$/;

/** Helpers that join every class they are given into one list without resolving conflicts: the dictionary helpers and twJoin. */
const LIST_HELPERS = /^(?:cn|cx|clsx|classnames|classNames|twJoin)$/;

/** Array and string methods whose result holds the classes of what they are called on. */
const CLASS_PRESERVING_METHODS = new Set([
  "join",
  "concat",
  "filter",
  "flat",
  "slice",
  "toSorted",
  "toReversed",
  "sort",
  "reverse",
  "trim",
  "trimStart",
  "trimEnd",
  "toString",
  "valueOf",
]);

/** Object keys whose values are classes: class, className, classNames, contentClassName. Not classification. */
const CLASS_KEY = /^class(?:Names?)?$|.ClassNames?$/;

/** TypeScript wrappers that pass their expression's value through unchanged. */
const TS_WRAPPERS = new Set(["TSAsExpression", "TSTypeAssertion", "TSSatisfiesExpression", "TSNonNullExpression"]);

/**
 * The string an expression is when it is written out in full (a string, a template with nothing interpolated, a + of
 * them, through type assertions), or null.
 */
function staticString(node) {
  switch (node?.type) {
    case "Literal":
      return typeof node.value === "string" ? node.value : null;
    case "TemplateLiteral":
      return node.expressions.length === 0 && node.parent?.type !== "TaggedTemplateExpression"
        ? (node.quasis[0].value.cooked ?? null)
        : null;
    case "BinaryExpression": {
      if (node.operator !== "+") return null;
      const left = staticString(node.left);
      const right = left === null ? null : staticString(node.right);
      return right === null ? null : left + right;
    }
    case "CallExpression": {
      // "a".concat("b", "c") and ["a", "b"].join(" ") with every piece known are the text they build.
      const { callee } = node;
      if (callee.type !== "MemberExpression") return null;
      const method = callee.computed ? staticString(callee.property) : callee.property.name;
      if (method === "concat") {
        const pieces = [callee.object, ...node.arguments].map(staticString);
        return pieces.every((piece) => piece !== null) ? pieces.join("") : null;
      }
      const receiver = unwrapped(callee.object);
      if (method !== "join" || receiver.type !== "ArrayExpression" || node.arguments.length > 1) return null;
      const separator = node.arguments.length > 0 ? staticString(node.arguments[0]) : ",";
      const entries = receiver.elements.map((element) =>
        element?.type === "SpreadElement" ? null : staticString(element),
      );
      return separator !== null && entries.every((entry) => entry !== null) ? entries.join(separator) : null;
    }
    default:
      return TS_WRAPPERS.has(node?.type) ? staticString(node.expression) : null;
  }
}

/** A number written out in the source (2, -1), or null. */
function staticNumber(node) {
  const inner = unwrapped(node);
  if (inner?.type === "Literal" && typeof inner.value === "number") return inner.value;
  if (inner?.type === "UnaryExpression" && inner.operator === "-") {
    const value = staticNumber(inner.argument);
    return value === null ? null : -value;
  }
  return null;
}

/** A property's name where it is known: its identifier or string key, or a computed key written out as a string. */
function propertyName(property) {
  const key = property?.key;
  if (!key) return undefined;
  return property.computed ? (staticString(key) ?? undefined) : (key.name ?? key.value);
}

/**
 * The node a value lands in, past what passes it through unchanged: type assertions, either branch of ?:, either side of
 * && and ||, and the last expression of a sequence.
 */
function outside(node) {
  let child = node;
  for (let parent = child.parent; parent; child = parent, parent = parent.parent) {
    const passes =
      TS_WRAPPERS.has(parent.type) ||
      parent.type === "LogicalExpression" ||
      (parent.type === "ConditionalExpression" && parent.test !== child) ||
      (parent.type === "SequenceExpression" && parent.expressions.at(-1) === child);
    if (!passes) return parent;
  }
  return undefined;
}

/** An expression without the type assertions around it. */
function unwrapped(node) {
  return TS_WRAPPERS.has(node?.type) ? unwrapped(node.expression) : node;
}

/**
 * The classes a list of class tokens may hold, for counting rivals: a token joined to run-time text (\u0000) may be
 * whole either side of it ("p-2 " or "" before "bg-x"), so each known piece of it counts too. Counting a class that is
 * not there only withholds a fix.
 */
function possibleClasses(tokens) {
  return tokens.flatMap(([start, token]) => {
    if (!token.includes("\u0000")) return [[start, token]];
    const pieces = [];
    let offset = 0;
    const parts = token.split("\u0000");
    parts.forEach((piece, index) => {
      if (piece) pieces.push([start + offset, piece]);
      // A piece run-time text continues (bg-${tone}) may be any class that starts with it.
      if (piece && index < parts.length - 1) pieces.push([start + offset, `${piece}\u0000`]);
      offset += piece.length + 1;
    });
    return pieces;
  });
}

/**
 * The quoted values of the class attributes in markup text (class="…", className='…'), each running to the quote that
 * opened it, as HTML reads them. Only attribute names inside a start tag count: text in another attribute's value
 * (title="class='x") or outside any tag is not an attribute, so it is skipped rather than matched.
 */
function classAttributeValues(text) {
  const values = [];
  const space = /[\t\n\f\r ]/;
  for (let at = text.indexOf("<"); at >= 0; at = text.indexOf("<", at + 1)) {
    // A tag name is a letter, or run-time text (<${tag} class="…">) that whitespace ends before the attributes.
    if (!/[A-Za-z\u0000]/.test(text[at + 1] ?? "")) continue;
    let index = at + 1;
    while (index < text.length && !space.test(text[index]) && text[index] !== "/" && text[index] !== ">") index++;
    const tagName = text.slice(at + 1, index);
    if (tagName.includes("\u0000") && (!/^\u0000+$/.test(tagName) || !space.test(text[index] ?? ""))) continue;
    while (index < text.length && text[index] !== ">") {
      if (space.test(text[index]) || text[index] === "/") {
        index++;
        continue;
      }
      const nameStart = index;
      while (index < text.length && !/[\t\n\f\r />=]/.test(text[index])) index++;
      const name = text.slice(nameStart, index);
      while (space.test(text[index] ?? "")) index++;
      if (text[index] !== "=") continue;
      index++;
      while (space.test(text[index] ?? "")) index++;
      const quote = text[index];
      if (quote === '"' || quote === "'") {
        const close = text.indexOf(quote, index + 1);
        const end = close < 0 ? text.length : close;
        if (/^class(?:name)?$/i.test(name)) values.push([index + 1, end]);
        index = end + 1;
      } else while (index < text.length && !space.test(text[index]) && text[index] !== ">") index++;
    }
    at = index;
  }
  return values;
}

/**
 * The object (or array) whose entries a literal's entries end up as: its own, or the one it is spread into
 * ({ ...(on ? { a } : {}) }, [...[entry]]), outermost.
 */
function enclosing(container) {
  let outer = container;
  for (let up = outside(outer); up?.type === "SpreadElement" && up.parent?.type === container.type; up = outside(outer))
    outer = up.parent;
  return outer;
}

/** require(), require.resolve() and import.meta.resolve() take a module name first. */
function isModuleCall(callee) {
  if (callee.type === "Identifier") return callee.name === "require";
  if (callee.type !== "MemberExpression") return false;
  // require["resolve"], require[`resolve`] and require["res" + "olve"] are require.resolve written as a computed member.
  const property = callee.computed ? staticString(callee.property) : callee.property.name;
  if (property !== "resolve") return false;
  return callee.object.name === "require" || callee.object.type === "MetaProperty";
}

/** Nodes whose strings name modules or the bindings they export, never classes. */
const MODULE_SOURCES = new Set([
  "ImportDeclaration",
  "ImportSpecifier",
  "ExportSpecifier",
  "ImportAttribute",
  "ExportNamedDeclaration",
  "ExportAllDeclaration",
  "ImportExpression",
  "TSExternalModuleReference",
  "TSImportType",
]);

/** @type {import("eslint").Rule.RuleModule} */
const noDeprecatedColors = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: { description: "Use the theme color that stays rather than a deprecated other name for it." },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode;
    /**
     * Whether renaming a class can change which of two classes for the same property wins. Tailwind orders utilities
     * for one property by name, not by their place in the class list, so with bg-brand bg-destructive the destructive
     * background wins (it sorts later), and after the rename bg-primary would. So a rename is held back when another class
     * with the same variants and the same utility prefix sorts between the old and the new name, or when both would be
     * renamed and their order flips. Classes known to set another property (bg-cover, text-label) do not count.
     */
    function reorders(token, replacement, candidates) {
      const { variants, utility } = split(token);
      const next = split(replacement).utility;
      const prefix = utility.slice(0, utility.match(deprecatedColor).slice(1, 3).join("").length + 1);
      const order = (one, other) => Math.sign(tailwindOrder(one, other));
      return candidates.some(([, other]) => {
        // A class only known to start with some text (bg-${tone}) may be any class of the same utility.
        if (other.includes("\u0000")) {
          const known = split(other.slice(0, other.indexOf("\u0000")));
          return (
            known.variants.join(":") === variants.join(":") &&
            known.utility !== "" &&
            (known.utility.startsWith(prefix) || prefix.startsWith(known.utility))
          );
        }
        const parts = split(other);
        if (other === token || parts.variants.join(":") !== variants.join(":")) return false;
        // Another class that sets the same color (bg-primary beside bg-brand) picks the same value either way.
        if (!parts.utility.startsWith(prefix) || NOT_A_COLOR.test(parts.utility) || parts.utility === next)
          return false;
        const renamed = deprecatedColorClass(other) ? split(deprecatedColorClass(other).replacement).utility : null;
        if (renamed === next) return false;
        return (
          order(utility, parts.utility) !== order(next, parts.utility) ||
          (renamed !== null && order(utility, parts.utility) !== order(next, renamed))
        );
      });
    }
    /**
     * Reports each deprecated class in a string's text. A class that runs into the string's start or end where an
     * interpolation or a + may join it to something else is not whole (bg-secondary${"-foreground"}), so it is left
     * alone; a class whose source spells a character with an escape is reported without a fix. JSX attribute text
     * reads backslashes as written and decodes character references instead.
     */
    function check(
      node,
      raw,
      offset,
      {
        joinedBefore = false,
        joinedAfter = false,
        depth = 0,
        quote = "",
        jsx = false,
        whole = jsx,
        unsure = false,
        collides = () => false,
        around: [textBefore, textAfter] = ["", ""],
        emitted = () => [],
      } = {},
    ) {
      const { text, at } = jsx ? decodeJsxText(raw) : decodeString(raw);
      if (text.length > 4000 || !text.includes("-")) return;
      // A known class value (JSX attribute text, a class attribute's expression, a class helper's argument) splits
      // classes at whitespace only: a quote there (&apos;s, bg-brand'x) is part of the class. Other strings may hold
      // markup, so a quote ends a class there too.
      const separators = whole ? /[ \t\n\f\r]/ : undefined;
      const candidates = [...classCandidates(text, depth, separators, quote)];
      // Classes the + chain or the template around this text puts in the same class list compete for the same
      // property just as this text's own do ("bg-brand " + "bg-destructive"). They are read from the whole text as
      // the chain builds it, so a fragment counts as the class it completes ("bg-no" + "ne" is bg-none), and a class
      // joined to a run-time part is not known, so it does not count. Outside a known class value the text may be
      // markup: a class inside a class attribute's quoted value competes with that value's classes only; anywhere
      // else every class of the text counts.
      const full = textBefore + text + textAfter;
      const shift = textBefore.length;
      const known = possibleClasses([...classCandidates(full, 0, separators)]);
      const values = whole ? [] : classAttributeValues(full);
      const rivalsOf = (index) => {
        const at = shift + index;
        const [from, to] = values.find(([start, end]) => start <= at && at < end) ?? [0, full.length];
        return [
          ...known.filter(([start]) => from <= start && start < to),
          ...candidates.filter(([start]) => from <= shift + start && shift + start < to),
        ];
      };
      let collision;
      for (const [index, token] of candidates) {
        const end = index + token.length;
        // Text that starts inside an arbitrary variant's brackets starts with the rest of that class, never a whole one.
        if (((joinedBefore || depth > 0) && index === 0) || (joinedAfter && end === text.length)) continue;
        const problem = deprecatedColorClass(token);
        if (!problem) continue;
        const range = [offset + at[index], offset + at[end]];
        // Parsers differ on some character references (&#X20;), so in JSX a class beside one is reported, not rewritten.
        const plain = (from) => from === undefined || sourceCode.text[offset + from] !== "&";
        // A dictionary key renamed to another key of its object would let one condition replace the other.
        // The collision check reads every key of the object, so it runs once, and only for a key that has a class to fix.
        collision ??= collides();
        // The other strings of the same class list (the rest of a clsx() call, its other dictionary keys) put their
        // classes beside this one too; past what the rule reads, that list is unknown and the rename is held back.
        const others = emitted(index, end, text.length);
        const exact =
          !unsure &&
          !collision &&
          others !== null &&
          !reorders(token, problem.replacement, [...rivalsOf(index), ...others]) &&
          sourceCode.text.slice(...range) === token &&
          (!jsx || (plain(at[index - 1]) && plain(at[end])));
        context.report({
          node,
          loc: { start: sourceCode.getLocFromIndex(range[0]), end: sourceCode.getLocFromIndex(range[1]) },
          message: `"${token}": ${problem.name} is a deprecated name for ${DEPRECATED_COLORS[problem.name]}; use "${problem.replacement}".`,
          fix: exact ? (fixer) => fixer.replaceTextRange(range, problem.replacement) : null,
        });
      }
    }
    /**
     * The outermost expression whose value carries this one's text: through +, ?:, &&, sequences, assignments, untagged
     * templates and type assertions.
     */
    function valueRoot(node) {
      let child = node;
      for (let parent = node.parent; parent; child = parent, parent = parent.parent) {
        const passes =
          (parent.type === "BinaryExpression" && parent.operator === "+") ||
          (parent.type === "ConditionalExpression" && parent.test !== child) ||
          (parent.type === "SequenceExpression" && parent.expressions.at(-1) === child) ||
          (parent.type === "AssignmentExpression" && parent.right === child) ||
          (parent.type === "TemplateLiteral" && parent.parent?.type !== "TaggedTemplateExpression") ||
          [
            "LogicalExpression",
            "TSAsExpression",
            "TSTypeAssertion",
            "TSSatisfiesExpression",
            "TSNonNullExpression",
          ].includes(parent.type);
        if (!passes) return child;
      }
      return child;
    }
    /**
     * Whether a property picks a variant by name rather than holding classes: every key of cva's and tv's
     * defaultVariants, and every key of a compoundVariants entry but its class and className. A variant may be named
     * like a class key (iconClassName), and its selection must keep matching the variant's own key.
     */
    function variantSelection(property, key) {
      // The selection may sit in an object spread into defaultVariants or an entry ({ ...{ size: "sm" } }), behind ?:,
      // && or an assertion, in an entry spread into compoundVariants, and the holder's name may be computed
      // ([`defaultVariants`]).
      const holder = outside(enclosing(property.parent));
      if (holder?.type === "Property" && propertyName(holder) === "defaultVariants") return true;
      const list = holder?.type === "ArrayExpression" ? outside(enclosing(holder)) : null;
      return list?.type === "Property" && propertyName(list) === "compoundVariants" && !/^class(?:Name)?$/.test(key);
    }
    /** The object property whose key this string is, or builds ({ ["bg-brand " + size]: on }), or null. */
    function keyProperty(node) {
      const root = valueRoot(node);
      return root.parent?.type === "Property" && root.parent.key === root ? root.parent : null;
    }
    /**
     * Where a string's value goes: "class" in a class attribute, a class helper's call (cn, clsx, cva) or under an
     * object key that names classes (toastOptions={{ classNames: … }}); "other" in a JSX attribute that is not a class
     * one (an id or href that happens to read bg-brand); null when unknown. The search stops where the value stops
     * being the attribute's own: inside a function or a child element.
     */
    function destination(node) {
      // A computed member's name (styles["bg-brand"], also built with + or asserted) looks something up; it is not a
      // class.
      const root = valueRoot(node);
      if (root.parent?.type === "MemberExpression" && root.parent.property === root && root.parent.computed)
        return "other";
      // An object key is a class only in a dictionary a class helper reads (clsx({ "bg-brand": on }), also through an
      // array, a spread, && or ?:). Elsewhere it names a slot or a variant (classNames: { root: … }) or is data, and
      // renaming it would break the lookup, so it is left alone wherever its object's place is known.
      const property = keyProperty(node);
      if (property) {
        let child = property.parent;
        let up = child?.parent;
        while (
          up?.type === "ArrayExpression" ||
          up?.type === "SpreadElement" ||
          (up?.type === "ObjectExpression" && child.type === "SpreadElement") ||
          (up?.type === "LogicalExpression" && up.right === child) ||
          (up?.type === "ConditionalExpression" && up.test !== child) ||
          ["TSAsExpression", "TSTypeAssertion", "TSSatisfiesExpression", "TSNonNullExpression"].includes(up?.type)
        ) {
          child = up;
          up = up.parent;
        }
        if (up?.type === "CallExpression" && up.callee.type === "Identifier" && DICTIONARY_HELPERS.test(up.callee.name))
          return "class";
        const outer = destination(property.parent);
        return outer === "class" ? "other" : outer;
      }
      for (const ancestor of sourceCode.getAncestors(node).reverse()) {
        const { type } = ancestor;
        if (type === "JSXAttribute")
          return CLASS_ATTRIBUTE.test(ancestor.name?.name?.name ?? ancestor.name?.name ?? "") ? "class" : "other";
        if (type.includes("Function") || type === "JSXElement" || type === "JSXFragment") return null;
        if (
          type === "CallExpression" &&
          ancestor.callee.type === "Identifier" &&
          CLASS_HELPERS.test(ancestor.callee.name)
        )
          return "class";
        // A computed key ([name]) is a class key only when it is written out ("className"), not when a variable holds it.
        const key = type === "Property" ? propertyName(ancestor) : undefined;
        if (type === "Property" && typeof key === "string" && CLASS_KEY.test(key))
          return variantSelection(ancestor, key) ? "other" : "class";
        // cva's and tv's defaultVariants and compoundVariants name variants, except under their own class keys.
        if (type === "Property" && (key === "defaultVariants" || key === "compoundVariants")) return "other";
      }
      return null;
    }
    /** Whether an expression's value is known to start (or end) with whitespace: true, false, or null when unknown. */
    function spaced(node, side) {
      switch (node?.type) {
        case "Literal": {
          if (typeof node.value !== "string" || node.value === "") return null;
          return endsClass(node.value, side);
        }
        case "TemplateLiteral": {
          const first = side === "start";
          const quasi = node.quasis[first ? 0 : node.quasis.length - 1].value.cooked;
          if (quasi == null || node.parent?.type === "TaggedTemplateExpression") return null;
          if (quasi !== "") return endsClass(quasi, side);
          return node.expressions.length
            ? spaced(node.expressions[first ? 0 : node.expressions.length - 1], side)
            : null;
        }
        case "BinaryExpression":
          return node.operator === "+" ? spaced(side === "start" ? node.left : node.right, side) : null;
        case "ConditionalExpression": {
          const one = spaced(node.consequent, side);
          return one === spaced(node.alternate, side) ? one : null;
        }
        case "SequenceExpression":
          return spaced(node.expressions.at(-1), side);
        case "TSAsExpression":
        case "TSTypeAssertion":
        case "TSSatisfiesExpression":
        case "TSNonNullExpression":
          return spaced(node.expression, side);
        default:
          return null;
      }
    }
    /**
     * Whether whatever the value of this expression lands beside on one side ("before" or "after") may join a class at
     * that edge into a longer one. A + or an interpolation joins unless the neighbouring text is known to be
     * whitespace; a value that only passes through (a ?:, &&, a type assertion) takes its parent's neighbours.
     */
    function joined(node, side) {
      const parent = node.parent;
      const before = side === "before";
      switch (parent?.type) {
        case "BinaryExpression": {
          if (parent.operator !== "+") return false;
          if ((before ? parent.right : parent.left) === node)
            return spaced(before ? parent.left : parent.right, before ? "end" : "start") !== true;
          return joined(parent, side);
        }
        case "TemplateLiteral": {
          if (parent.parent?.type === "TaggedTemplateExpression") return true;
          const slot = parent.expressions.indexOf(node);
          if (slot < 0) return false;
          // A value interpolated inside an arbitrary variant's brackets (or its quoted value) is part of that class on
          // both sides, whatever text follows it.
          if (bracketBalance(quasiText(parent, 0, slot + 1)).open > 0) return true;
          const quasi = parent.quasis[before ? slot : slot + 1].value.cooked ?? "";
          if (quasi !== "")
            return !endsClass(
              quasiText(parent, before ? 0 : slot + 1, before ? slot + 1 : undefined),
              before ? "end" : "start",
            );
          const neighbour = parent.expressions[before ? slot - 1 : slot + 1];
          return neighbour ? spaced(neighbour, before ? "end" : "start") !== true : joined(parent, side);
        }
        case "ConditionalExpression":
          return parent.test !== node && joined(parent, side);
        case "SequenceExpression":
          return parent.expressions.at(-1) === node && joined(parent, side);
        case "AssignmentExpression":
          // An assignment's value is its right side, so that side joins whatever the assignment joins
          // ("custom-" + (name = "bg-brand")); name += "bg-brand" also appends to whatever name holds.
          if (parent.right !== node) return false;
          if (parent.operator === "+=" && before) return spaced(parent.left, "end") !== true;
          return joined(parent, side);
        case "LogicalExpression":
        case "TSAsExpression":
        case "TSTypeAssertion":
        case "TSSatisfiesExpression":
        case "TSNonNullExpression":
          return joined(parent, side);
        default:
          return false;
      }
    }
    /**
     * The quasis of a template from one index to another, with the interpolations between them: a plain string's
     * text where it is written in place (${"[data-x='"}), any other value standing in as one character. With
     * `trailing`, the interpolation after the last quasi is included too.
     */
    function quasiText(literal, from, to = literal.quasis.length, trailing = false) {
      let text = "";
      for (let index = from; index < to; index++) {
        text += literal.quasis[index].value.cooked ?? "";
        if (index < to - 1 || trailing) text += knownText(literal.expressions[index]);
      }
      return text;
    }
    /**
     * The text an expression produces where it is known: a string, a plain template, or a + of them; any value only
     * known at run time stands in as one character.
     */
    function knownText(node) {
      switch (node?.type) {
        case "Literal":
          return typeof node.value === "string" ? node.value : "\u0000";
        case "TemplateLiteral":
          return node.parent?.type === "TaggedTemplateExpression"
            ? "\u0000"
            : node.quasis
                .map(
                  (quasi, index) =>
                    (quasi.value.cooked ?? "\u0000") + (quasi.tail ? "" : knownText(node.expressions[index])),
                )
                .join("");
        case "BinaryExpression":
          return node.operator === "+" ? knownText(node.left) + knownText(node.right) : "\u0000";
        case "CallExpression":
          return staticString(node) ?? "\u0000";
        case "ConditionalExpression": {
          // Which option runs is unknown, but whitespace both options start (or end) with is there either way, so a
          // class beside it (" bg-x" + (on ? " a" : " b")) is known to be whole.
          // Only the very character every option shares counts, and once: a one-character option (" ") is both its
          // first and its last, so it cannot stand for two.
          const options = [knownText(node.consequent), knownText(node.alternate)];
          const shared = (pick) => {
            const one = pick(options[0]);
            return one !== undefined && /[ \t\n\f\r]/.test(one) && options.every((option) => pick(option) === one)
              ? one
              : "";
          };
          const first = shared((option) => option[0]);
          const last = options.some((option) => option.length < 2) && first ? "" : shared((option) => option.at(-1));
          return first + "\u0000" + last;
        }
        case "TSAsExpression":
        case "TSTypeAssertion":
        case "TSSatisfiesExpression":
        case "TSNonNullExpression":
          return knownText(node.expression);
        default:
          return "\u0000";
      }
    }
    /**
     * The text a + chain puts before ("before") or after ("after") an expression's value, as knownText reads it, with a
     * run-time value standing in for whatever else the chain is joined to (an interpolation, +=).
     */
    function chainText(node, side) {
      const before = side === "before";
      let text = "";
      let child = node;
      for (let parent = child.parent; ; child = parent, parent = parent.parent) {
        if (parent?.type === "BinaryExpression" && parent.operator === "+") {
          if (before && parent.right === child) text = knownText(parent.left) + text;
          if (!before && parent.left === child) text += knownText(parent.right);
        } else if (!(
          (parent?.type === "ConditionalExpression" && parent.test !== child) ||
          (parent?.type === "SequenceExpression" && parent.expressions.at(-1) === child) ||
          // (name = "…") is the value it assigns; name += "…" also holds what name held, which joined() counts.
          (parent?.type === "AssignmentExpression" && parent.operator === "=" && parent.right === child) ||
          [
            "LogicalExpression",
            "TSAsExpression",
            "TSTypeAssertion",
            "TSSatisfiesExpression",
            "TSNonNullExpression",
          ].includes(parent?.type)
        ))
          break;
        if (text.length > 4000) return null;
      }
      // A value interpolated into a template sits between the template's text on either side, and whatever the template
      // is itself joined to (`[data-x=${"'bg-brand'"}]`).
      const parent = child.parent;
      if (parent?.type === "TemplateLiteral" && parent.parent?.type !== "TaggedTemplateExpression") {
        const slot = parent.expressions.indexOf(child);
        if (slot >= 0) {
          const outer = chainText(parent, side);
          if (outer === null) return null;
          return before ? outer + quasiText(parent, 0, slot + 1) + text : text + quasiText(parent, slot + 1) + outer;
        }
      }
      if (joined(child, side)) text = before ? "\u0000" + text : text + "\u0000";
      return text;
    }
    /**
     * Whether fixing a dictionary key could give it the name of another key of its object (counting objects spread into
     * it or it into another, spreads whose keys are not written out, and the other keys' own renames), or a sibling can
     * already replace it, so one condition would replace the other. A key with parts only known at run time collides
     * when those parts could make it equal.
     */
    function keyCollides(node) {
      // A part only known at run time (a computed key's interpolation) may be any text. The parts between are matched
      // in order, each at its first fit, which is enough for a pattern whose only wildcard matches anything and keeps
      // the check linear rather than backtracking.
      const fits = (pattern, text) => {
        const parts = pattern.split("\u0000");
        const first = parts[0];
        const last = parts.at(-1);
        if (text.length < first.length + last.length || !text.startsWith(first) || !text.endsWith(last)) return false;
        let at = first.length;
        const end = text.length - last.length;
        for (const part of parts.slice(1, -1)) {
          const found = text.indexOf(part, at);
          if (found < 0 || found + part.length > end) return false;
          at = found + part.length;
        }
        return true;
      };
      const mayEqual = (one, other) => {
        // Two keys with run-time parts can match only if their known starts and ends agree as far as both go.
        if (one.includes("\u0000") && other.includes("\u0000")) {
          const [start, otherStart] = [one, other].map((name) => name.slice(0, name.indexOf("\u0000")));
          const [end, otherEnd] = [one, other].map((name) => name.slice(name.lastIndexOf("\u0000") + 1));
          return (
            (start.startsWith(otherStart) || otherStart.startsWith(start)) &&
            (end.endsWith(otherEnd) || otherEnd.endsWith(end))
          );
        }
        if (one.includes("\u0000")) return fits(one, other);
        if (other.includes("\u0000")) return fits(other, one);
        return one === other;
      };
      const property = keyProperty(node);
      if (!property) return false;
      // A computed key picked by ?: (or ending a sequence) is one of its branches, each read on its own.
      const branches = (key) => {
        if (key.type === "ConditionalExpression") return [...branches(key.consequent), ...branches(key.alternate)];
        if (key.type === "SequenceExpression") return branches(key.expressions.at(-1));
        if (["TSAsExpression", "TSTypeAssertion", "TSSatisfiesExpression", "TSNonNullExpression"].includes(key.type))
          return branches(key.expression);
        return [key];
      };
      // Each key is read three ways: as written, with its whole classes renamed as the fix renames them, and with every
      // deprecated name read as the name that stays wherever it sits (after a variant, an interpolation or a quote).
      // Any pair of readings that can be equal counts, so a sibling that already replaces the key (bg-br${x} beside
      // bg-brand), one the fix would make equal, and any mix of renamed and unrenamed classes on either side all collide.
      const renamed = (text) =>
        text.replace(/[^ \t\n\f\r]+/g, (token) =>
          token.includes("\u0000") ? token : (deprecatedColorClass(token)?.replacement ?? token),
        );
      const names = (key, computed) => {
        const texts = !computed
          ? [key.name ?? (typeof key.value === "string" ? key.value : String(key.value))]
          : branches(key).map(knownText);
        // Past a few branches, the key stands for any text.
        if (texts.length > 16) return ["\u0000"];
        return [...new Set(texts.flatMap((text) => [text, renamed(text), settled(text)]))];
      };
      const own = names(property.key, property.computed);
      // An object spread in whose keys are not written out here (...flags) may hold the new name. One picked by ?: or
      // || is either of its options; && spreads its right side or a falsy value, which has no keys. Where this key sits in
      // one of the options, that option is the one spread whenever the key is, so only it is read.
      const options = (sides) => {
        const mine = sides.find((side) => side.range[0] <= property.range[0] && property.range[1] <= side.range[1]);
        return mine ? [mine] : sides;
      };
      const declared = (identifier) => {
        for (let scope = sourceCode.getScope(identifier); scope; scope = scope.upper)
          if (scope.set.get(identifier.name)?.defs.length) return true;
        return false;
      };
      const spreadCollides = (node) => {
        const value = unwrapped(node);
        switch (value?.type) {
          case "ObjectExpression":
            return collides(value);
          case "ConditionalExpression":
            return options([value.consequent, value.alternate]).some(spreadCollides);
          case "LogicalExpression":
            return options(value.operator === "&&" ? [value.right] : [value.left, value.right]).some(spreadCollides);
          case "SequenceExpression":
            return spreadCollides(value.expressions.at(-1));
          case "Literal":
            return false;
          default:
            // undefined spreads nothing, unless a local binding takes its name.
            return !(value?.type === "Identifier" && value.name === "undefined" && !declared(value));
        }
      };
      const collides = (expression) =>
        expression.properties.some((other) => {
          if (other.type === "SpreadElement") return spreadCollides(other.argument);
          if (other === property) return false;
          return names(other.key, other.computed).some((name) => own.some((mine) => mayEqual(name, mine)));
        });
      return collides(enclosing(property.parent));
    }
    /** Whether text ends in a backslash that escapes whatever follows it. */
    function escapesNext(text) {
      return /(?:^|[^\\])(?:\\\\)*\\$/.test(text);
    }
    /** Whether a piece of class text leaves a bracket or a quote open, or closes one it did not open. */
    function unbalanced({ open, stray, quote }) {
      return open > 0 || stray > 0 || quote !== "";
    }
    /** Whether a string is, or builds, a module name: import's source, or require()'s first argument. */
    function isModuleSource(node) {
      let child = node;
      for (let parent = node.parent; parent; child = parent, parent = parent.parent) {
        if (MODULE_SOURCES.has(parent.type)) return parent.type !== "ImportExpression" || parent.source === child;
        if (parent.type === "CallExpression") return parent.arguments[0] === child && isModuleCall(parent.callee);
        const passes =
          (parent.type === "BinaryExpression" && parent.operator === "+") ||
          (parent.type === "ConditionalExpression" && parent.test !== child) ||
          (parent.type === "SequenceExpression" && parent.expressions.at(-1) === child) ||
          // import(name = "…") imports the value it assigns.
          (parent.type === "AssignmentExpression" && parent.right === child) ||
          (parent.type === "TemplateLiteral" && parent.parent?.type !== "TaggedTemplateExpression") ||
          [
            "LogicalExpression",
            "TSLiteralType",
            "TSAsExpression",
            "TSTypeAssertion",
            "TSSatisfiesExpression",
            "TSNonNullExpression",
          ].includes(parent.type);
        if (!passes) return false;
      }
      return false;
    }
    const emittedLists = new WeakMap();
    /**
     * Each piece of class text a class list can put out, where one string is part of it, with the branches it sits in:
     * the strings of the outermost clsx() call or class attribute around it, read with the + chain or template around
     * each, through arrays, spreads, dictionary keys (not their values), the right of && (not its test), and either
     * option of ?:, || and ?? (not a ?:'s test). cva and tv pick among their variants, so they are not read. Null past
     * what the rule reads.
     */
    function classOutputs(root) {
      const outputs = [];
      // The literals whose text the list puts out, so a string elsewhere under the root (a comparison, a call's
      // argument) is known not to be one.
      const produced = new Set();
      outputs.produced = produced;
      // Inside text whose pieces are joined in ways the rule does not read (["[&[x='", "bg-brand", "']]:a"].join("")),
      // classes still count as rivals, but no literal is taken as a class of its own.
      let opaque = 0;
      const own = (literal) => {
        if (!opaque) produced.add(literal);
      };
      const ownChain = (key) => {
        const inner = unwrapped(key);
        if (inner.type === "BinaryExpression" && inner.operator === "+") {
          ownChain(inner.left);
          ownChain(inner.right);
        } else if (inner.type === "ConditionalExpression") {
          // Either option is the key, and the collision check reads each.
          ownChain(inner.consequent);
          ownChain(inner.alternate);
        } else if (inner.type === "SequenceExpression") ownChain(inner.expressions.at(-1));
        else if (inner.type === "Literal" || inner.type === "TemplateLiteral") own(inner);
      };
      // For a string inside folded text (["bg-x hover:", "underline"].join("")), the classes of the folded text that lie
      // wholly inside it, as "start:end" in its own text: one its neighbour runs into, or one inside a selector the
      // pieces build together (["[&[title='", "a bg-x", "']]:block"].join("")), is not a class it can rename alone.
      const spans = new Map();
      outputs.spans = spans;
      let length = 0;
      const emit = (text, path) => {
        const value = text ?? "\u0000";
        length += value.length;
        outputs.push({
          path,
          tokens: possibleClasses([...classCandidates(value, 0, /[ \t\n\f\r]/)]),
        });
      };
      const around = (node, text) => {
        const before = chainText(node, "before");
        const after = chainText(node, "after");
        return before === null || after === null ? null : before + text + after;
      };
      const branch = (path, node, first) => new Map(path).set(node, first);
      /**
       * Known pieces joined into one text (a string's concat, a join of known entries): the text is one output, and each
       * piece's strings are classes of their own except at an edge joined to its neighbour ("hover:".concat("bg-brand")).
       */
      const fold = (node, operands, pieces, separator, path) => {
        const before = chainText(node, "before");
        const after = chainText(node, "after");
        if (before === null || after === null) return emit(null, path);
        const folded = pieces.join(separator);
        const full = before + folded + after;
        emit(full, path);
        const tokens = [...classCandidates(full, 0, /[ \t\n\f\r]/)];
        // Each string of a piece, found through + chains and the known joins and concats nested in it, sits at a known
        // place in the folded text.
        const place = (part, offset) => {
          const inner = unwrapped(part);
          if (inner.type === "BinaryExpression" && inner.operator === "+") {
            place(inner.left, offset);
            place(inner.right, offset + (staticString(inner.left) ?? "").length);
          } else if (inner.type === "Literal" || inner.type === "TemplateLiteral") {
            if (opaque) return;
            const text = staticString(inner) ?? "";
            own(inner);
            spans.set(
              inner,
              new Set(
                tokens
                  .filter(([start, token]) => start >= offset && start + token.length <= offset + text.length)
                  .map(([start, token]) => `${start - offset}:${start - offset + token.length}`),
              ),
            );
          } else if (inner.type === "CallExpression" && inner.callee.type === "MemberExpression") {
            const method = inner.callee.computed ? staticString(inner.callee.property) : inner.callee.property.name;
            const receiver = unwrapped(inner.callee.object);
            const parts =
              method === "concat"
                ? [receiver, ...inner.arguments]
                : method === "join" && receiver.type === "ArrayExpression"
                  ? receiver.elements
                  : [];
            const between =
              method === "join" ? (inner.arguments.length > 0 ? staticString(inner.arguments[0]) : ",") : "";
            let at = offset;
            for (const nested of parts) {
              place(nested, at);
              at += (staticString(nested) ?? "").length + (between ?? "").length;
            }
          }
        };
        let at = before.length;
        operands.forEach((operand, index) => {
          place(operand, at);
          at += pieces[index].length + separator.length;
        });
      };
      const walk = (node, path) => {
        if (!node || length > 20000) return;
        switch (node.type) {
          case "Literal":
            if (typeof node.value === "string") {
              own(node);
              emit(around(node, node.value), path);
            }
            return;
          case "TemplateLiteral":
            own(node);
            emit(around(node, quasiText(node, 0)), path);
            for (const expression of node.expressions) walk(expression, path);
            return;
          case "BinaryExpression":
            if (node.operator === "+") for (const side of [node.left, node.right]) walk(side, path);
            return;
          case "ConditionalExpression":
            walk(node.consequent, branch(path, node, true));
            walk(node.alternate, branch(path, node, false));
            return;
          case "LogicalExpression":
            if (node.operator === "&&") return walk(node.right, path);
            walk(node.left, branch(path, node, true));
            walk(node.right, branch(path, node, false));
            return;
          case "SequenceExpression":
            return walk(node.expressions.at(-1), path);
          case "AssignmentExpression":
            if (node.operator === "=") walk(node.right, path);
            return;
          case "ArrayExpression":
            for (const element of node.elements) walk(element, path);
            return;
          case "SpreadElement":
          case "JSXSpreadChild":
            return walk(node.argument ?? node.expression, path);
          case "JSXExpressionContainer":
            return walk(node.expression, path);
          case "ObjectExpression":
            for (const property of node.properties) {
              if (property.type === "SpreadElement") walk(property.argument, path);
              else if (property.computed) {
                // A computed key's classes all count as rivals, but only the strings of its + chain are keys the
                // collision check reads; one inside a call (["bg-x".concat(" ")]) is not taken as a class of its own.
                opaque++;
                walk(property.key, path);
                opaque--;
                ownChain(property.key);
              } else {
                own(property.key);
                emit(String(property.key.name ?? property.key.value), path);
              }
            }
            return;
          case "CallExpression": {
            const { callee } = node;
            if (callee.type === "Identifier" && LIST_HELPERS.test(callee.name))
              for (const argument of node.arguments) walk(argument, path);
            // Methods that hand back the classes of the array or string they are called on (["a", "b"].join(" "),
            // clsx(…).trim(), list.concat("c")) put those classes in this list too.
            if (callee.type === "MemberExpression") {
              const method = callee.computed ? staticString(callee.property) : callee.property.name;
              if (CLASS_PRESERVING_METHODS.has(method)) {
                const receiver = unwrapped(callee.object);
                const pieces = [receiver, ...node.arguments].map(staticString);
                const literalArray =
                  receiver.type === "ArrayExpression" &&
                  receiver.elements.every((element) => element && element.type !== "SpreadElement");
                const bounds = node.arguments.map(staticNumber);
                const separator = node.arguments.length > 0 ? pieces[1] : ",";
                // Text a + chain glues to a string result (list.join(" ") + "-x") runs into its first or last class, and
                // an array in a + chain is written out with commas between its entries.
                const before = chainText(node, "before");
                const after = chainText(node, "after");
                const chained = before !== "" || after !== "";
                const glued =
                  before === null || after === null || /[^ \t\n\f\r]$/.test(before) || /^[^ \t\n\f\r]/.test(after);
                const loosely = (read) => {
                  opaque++;
                  read();
                  opaque--;
                };
                // "hover:".concat("bg-x") is one class, hover:bg-x: a string's concat is read as the text it builds.
                if (method === "concat" && pieces.every((piece) => piece !== null))
                  fold(node, [receiver, ...node.arguments], pieces, "", path);
                // Entries joined by whitespace are whole classes; joined by anything else they are read as the text the
                // join builds when every entry is known, and otherwise count only as rivals.
                else if (method === "join") {
                  const entries = literalArray ? receiver.elements.map(staticString) : [];
                  if (literalArray && separator !== null && entries.every((entry) => entry !== null))
                    fold(node, receiver.elements, entries, separator, path);
                  else if (glued || separator === null || !/^[ \t\n\f\r]+$/.test(separator))
                    loosely(() => walk(callee.object, path));
                  else walk(callee.object, path);
                }
                // ["a", "b", "c"].slice(1) puts out only the entries it keeps, when the array and the bounds are known.
                else if (method === "slice" && literalArray && bounds.every((bound) => bound !== null)) {
                  const kept = () => {
                    for (const element of receiver.elements.slice(...bounds)) walk(element, path);
                  };
                  if (chained) loosely(kept);
                  else kept();
                } else {
                  // An array method keeps its entries whole (["bg-x"].concat(more), list.slice(start)) unless the array is
                  // then written out as text; a string's slice, or a concat with an unknown piece, may cut or join its
                  // classes, which then count as rivals only.
                  const read = () => {
                    walk(callee.object, path);
                    if (method === "concat") for (const argument of node.arguments) walk(argument, path);
                  };
                  // An array written out by toString has commas between its entries, and a filter with a test of its own
                  // (name => name !== blocked) may keep the old name and drop the new one.
                  const tests =
                    method === "filter" &&
                    !(
                      node.arguments.length === 1 &&
                      node.arguments[0].type === "Identifier" &&
                      node.arguments[0].name === "Boolean"
                    );
                  const loose =
                    method === "toString" ||
                    tests ||
                    (receiver.type === "ArrayExpression"
                      ? chained
                      : glued || method === "slice" || method === "concat");
                  if (loose) loosely(read);
                  else read();
                }
              }
            }
            return;
          }
          default:
            if (TS_WRAPPERS.has(node.type)) walk(node.expression, path);
        }
      };
      walk(root, new Map());
      return length > 20000 ? null : outputs;
    }
    /**
     * The classes the rest of a string's class list can put beside it: every piece of class text of the class list it
     * is part of, except those on the other side of a ?:, || or ?? it sits on one side of.
     */
    function emittedWith(node, from, to) {
      // The outermost list inside the innermost property value holding the string, and the outermost list around that
      // property.
      let inner = null;
      let outer = null;
      let slot = null;
      let child = node;
      for (const ancestor of sourceCode.getAncestors(node).reverse()) {
        const { type } = ancestor;
        if (!slot && type === "Property" && ancestor.value === child && !ancestor.shorthand) slot = ancestor;
        child = ancestor;
        let list = null;
        if (type === "JSXAttribute") {
          if (CLASS_ATTRIBUTE.test(ancestor.name?.name?.name ?? ancestor.name?.name ?? "")) list = ancestor.value;
          else break;
        }
        if (type.includes("Function") || type === "JSXElement" || type === "JSXFragment") break;
        if (type === "CallExpression" && ancestor.callee.type === "Identifier") {
          if (LIST_HELPERS.test(ancestor.callee.name)) list = ancestor;
          // A clsx() inside cva()'s config is one of cva's pieces, not a list cva puts out whole.
          else if (CLASS_HELPERS.test(ancestor.callee.name)) break;
        }
        if (list && slot) outer = list;
        else if (list) inner = list;
        if (type === "JSXAttribute") break;
      }
      // A property's value is a list of its own, holding any list inside it ([cn("bg-x"), "bg-y"]), where nothing around
      // it reads the object as a dictionary: a slot of a classNames map ({ day: "…" }, also picked by ?:), a cva variant,
      // an object's className. In a cn() dictionary the value is only the key's condition, so the list stays the call,
      // which does not put the value out.
      let root = inner;
      if (slot)
        root =
          outer && !(outer.type === "JSXExpressionContainer" && outside(enclosing(slot.parent)) === outer)
            ? outer
            : slot.value;
      if (!root) return [];
      if (!emittedLists.has(root)) emittedLists.set(root, classOutputs(root));
      const outputs = emittedLists.get(root);
      if (outputs === null) return null;
      // A string under the list that is not one of its outputs (mode === "bg-brand" && "block") is not a class there:
      // renaming it would change what it is compared with, so it is reported without a fix.
      if (!outputs.produced.has(node)) return null;
      const whole = outputs.spans.get(node);
      if (whole && !whole.has(`${from}:${to}`)) return null;
      const mine = new Map();
      child = node;
      for (let parent = node.parent; parent && child !== root; child = parent, parent = parent.parent) {
        if (parent.type === "ConditionalExpression" && parent.test !== child)
          mine.set(parent, parent.consequent === child);
        if (parent.type === "LogicalExpression" && parent.operator !== "&&") mine.set(parent, parent.left === child);
      }
      return outputs
        .filter(({ path }) => [...path].every(([branch, first]) => !mine.has(branch) || mine.get(branch) === first))
        .flatMap(({ tokens }) => tokens);
    }
    const tooLong = new WeakMap();
    /** Whether a template's text is past what the rule reads, measured once per template rather than once per quasi. */
    function templateTooLong(literal) {
      if (!tooLong.has(literal)) tooLong.set(literal, quasiText(literal, 0).length > 4000);
      return tooLong.get(literal);
    }
    return {
      Literal(node) {
        if (typeof node.value !== "string" || isModuleSource(node)) return;
        const goes = destination(node);
        if (goes === "other") return;
        // Drop the literal's own quotes; offsets stay in source coordinates for the fixer.
        const raw = sourceCode.getText(node).slice(1, -1);
        if (node.parent?.type === "JSXAttribute") return check(node, raw, node.range[0] + 1, { jsx: true });
        const before = chainText(node, "before");
        const after = chainText(node, "after");
        if (before === null || after === null) return;
        // Brackets and a quote the text a + puts before this string leaves open put its start inside a selector
        // ("[&[title='" + "x bg-brand']]:block"). When some of that text is only known at run time and the chain's
        // known text does not balance (prefix + "'x']]:block"), where the selector starts is unknown: report, but do not
        // rewrite.
        const { open: depth, quote } = bracketBalance(before);
        check(node, raw, node.range[0] + 1, {
          joinedBefore: joined(node, "before"),
          joinedAfter: joined(node, "after"),
          depth,
          quote,
          whole: goes === "class",
          collides: () => goes === "class" && keyCollides(node),
          around: [before, after],
          emitted: (...edge) => (goes === "class" ? emittedWith(node, ...edge) : []),
          // A backslash the text before ends in escapes this string's first character, which the scan would miss. A key
          // of an object whose use is unknown may be looked up elsewhere by its name (map["bg-brand"]), so it is not
          // renamed.
          unsure:
            (goes === null && keyProperty(node) !== null) ||
            escapesNext(before) ||
            (before.includes("\u0000") && unbalanced(bracketBalance(before + node.value + after))) ||
            (goes !== "class" && before.includes("\u0000") && after.includes("\u0000")),
        });
      },
      TemplateElement(node) {
        const literal = node.parent;
        // A template literal type (type Key = `bg-${Tone}`) names types, not classes. A tag may read the raw text or
        // the cooked one, and the cooked one may not exist (String.raw`\u{41`), so a tagged template's text is not
        // read as classes at all.
        if (literal.type !== "TemplateLiteral" || literal.parent?.type === "TaggedTemplateExpression") return;
        if (node.value.cooked == null) return;
        if (isModuleSource(literal)) return;
        const goes = destination(literal);
        if (goes === "other") return;
        const slot = literal.quasis.indexOf(node);
        // A quasi's source text starts with ` or } and ends with ` or ${.
        const text = sourceCode.getText(node);
        // The text a + chain puts on either side of the template counts as the template's own.
        const before = chainText(literal, "before");
        const after = chainText(literal, "after");
        if (before === null || after === null || templateTooLong(literal)) return;
        // Brackets the earlier quasis leave open put this one inside an arbitrary variant's selector, and a quote they
        // leave open inside it puts this one inside the selector's quoted value.
        const { open: depth, quote } = bracketBalance(before + quasiText(literal, 0, slot, slot > 0));
        // A bracket the text after this one closes without opening it there means this text ends inside a selector;
        // the interpolation right after counts with its own text when it is written in place.
        const next = node.tail ? "" : knownText(literal.expressions[slot]);
        const closesLater = bracketBalance(next + quasiText(literal, slot + 1) + after).stray > 0;
        // A value only known at run time before this text (an interpolation, or whatever the template is joined to) may
        // open a bracket or a quote, and the template shows it did when its known text, with the + chain around it, does
        // not balance (a closer with no opener, a quote or bracket left open): then where this text's selector starts and
        // ends is unknown, so report, but do not rewrite. Known text alone, such as markup's "1)", leaves fixes on.
        // Outside a known class value, run-time text on both sides can supply a selector's opener and closer alike
        // (`${prefix}a bg-brand b${suffix}`), so a class there is reported without a fix too.
        const runTimeBefore = (before + quasiText(literal, 0, slot, slot > 0)).includes("\u0000");
        const runTimeAfter = (next + quasiText(literal, slot + 1) + after).includes("\u0000");
        // A key of an object whose use is unknown may be looked up elsewhere by its name, so it is not renamed.
        const unsure =
          (goes === null && keyProperty(literal) !== null) ||
          escapesNext(before + quasiText(literal, 0, slot, slot > 0)) ||
          (runTimeBefore && unbalanced(bracketBalance(before + quasiText(literal, 0) + after))) ||
          (goes !== "class" && runTimeBefore && runTimeAfter);
        check(node, text.slice(1, node.tail ? -1 : -2), node.range[0] + 1, {
          joinedBefore:
            slot === 0 ? joined(literal, "before") : depth > 0 || spaced(literal.expressions[slot - 1], "end") !== true,
          joinedAfter: node.tail
            ? joined(literal, "after")
            : closesLater || spaced(literal.expressions[slot], "start") !== true,
          depth,
          quote,
          whole: goes === "class",
          collides: () => goes === "class" && keyCollides(literal),
          unsure,
          around: [before + quasiText(literal, 0, slot, slot > 0), next + quasiText(literal, slot + 1) + after],
          emitted: (...edge) => (goes === "class" ? emittedWith(literal, ...edge) : []),
        });
      },
    };
  },
};

const SPACING_CSS =
  /^(?:padding|margin)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?$|^(?:row-|column-)?gap$|^inset(?:-inline|-block)?(?:-start|-end)?$/;

/** @type {import("eslint").Rule.RuleModule} */
const noHardcodedCss = {
  meta: {
    type: "suggestion",
    docs: { description: "Use the theme's colors, type scale, spacing steps, radii and layers in handwritten CSS." },
    schema: [],
  },
  create(context) {
    const allowed = allowedLines(context.sourceCode);
    return {
      Declaration(node) {
        const property = node.property.toLowerCase();
        if (property.startsWith("--") || allowed.has(node.loc.start.line)) return;
        const value = context.sourceCode.getText(node.value);
        const report = (message) => context.report({ node, message: `${property}: ${value.trim()}: ${message}` });
        const bare = bareValue(value);
        if (literalColor.test(bare)) return report("use var(--token) instead of a literal color.");
        // A pixel length that starts a token. CSS reads every non-ASCII character as part of a name, so --gap-8px or
        // --圆角-4px is a custom property, not a length.
        const pixelLength = /(?<![\w.\-\u{80}-\u{10FFFF}])-?(\d*\.?\d+)px\b/giu;
        const length = /(?:^|[\s(,+*/-])\+?\d*\.?\d+(?:px|rem)\b/i;
        const fixedSize =
          property === "font-size"
            ? length.test(bare) && !/var\(|clamp\(/i.test(bare)
            : // In the shorthand the size may come from var() or clamp(); the line height after the slash is not a size.
              property === "font" && length.test(withoutCalls(withoutLineHeight(bare), "var|clamp"));
        if (fixedSize) return report("use var(--text-*) from the type scale.");
        if (SPACING_CSS.test(property)) {
          const large = [...bare.matchAll(pixelLength)].some(([, n]) => Number(n) >= 3);
          if (large)
            return report("use spacing steps (--spacing(n), or calc(var(--spacing) * n) where Tailwind does not run).");
        }
        if (
          property.endsWith("radius") &&
          [...bare.matchAll(pixelLength)].some(([, n]) => Number(n) > 2 && Number(n) < 999)
        )
          return report("use var(--radius-chip), var(--radius-control), var(--radius-mark) or var(--radius-panel).");
        if (property === "z-index" && /^\s*\d+\s*$/.test(bare) && Number(bare) >= 10)
          return report("use var(--z-index-*) from the stacking scale.");
      },
    };
  },
};

/** The name of a JSX element as written: `button`, `Button`, `Tooltip.Trigger`. */
function elementName(name) {
  if (!name) return "";
  if (name.type === "JSXIdentifier") return name.name;
  if (name.type === "JSXMemberExpression") return `${elementName(name.object)}.${elementName(name.property)}`;
  if (name.type === "JSXNamespacedName") return `${name.namespace.name}:${name.name.name}`;
  return "";
}

function jsxAttribute(opening, name) {
  return opening.attributes.find((attribute) => attribute.type === "JSXAttribute" && attribute.name.name === name);
}

/** An attribute's value when the source spells it out (a bare attribute is true), or undefined when it is computed. */
function staticValue(attribute) {
  if (!attribute) return undefined;
  const value = attribute.value;
  if (value === null) return true;
  if (value.type === "Literal") return value.value;
  if (value.type !== "JSXExpressionContainer") return undefined;
  const expression = value.expression;
  if (expression.type === "Literal") return expression.value;
  if (expression.type === "UnaryExpression" && expression.operator === "-" && expression.argument.type === "Literal")
    return -expression.argument.value;
  return undefined;
}

/*
 * Elements whose title attribute is not a hover hint: an iframe's or a frame's title names it for assistive technology,
 * abbr's spells the abbreviation out, and a link's or a style's names an alternate style sheet.
 */
const TITLE_KEPT = new Set(["iframe", "frame", "object", "abbr", "link", "style"]);

/** @type {import("eslint").Rule.RuleModule} */
const noNativeTitle = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Show a hint in the theme's Tooltip instead of the browser's title, which ignores the theme, waits a second and can sit over the very thing it explains.",
    },
    schema: [
      {
        type: "object",
        properties: { components: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const allowed = allowedLines(context.sourceCode);
    // Components that pass title straight to the element they render, so it is the browser's title there too.
    const components = new Set(
      context.options[0]?.components ?? [
        "Button",
        "IconButton",
        "CopyButton",
        "ToolbarButton",
        "Link",
        "Toggle",
        "ToggleGroupItem",
        "ThemePicker",
        "LanguagePicker",
        "Badge",
        "StatusLabel",
        "TableHead",
        "TableCell",
      ],
    );
    return {
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "title") return;
        const opening = node.parent;
        if (opening?.type !== "JSXOpeningElement") return;
        const name = elementName(opening.name);
        const intrinsic = /^[a-z]/.test(name) && !name.includes(".") && !name.includes("-");
        if (intrinsic ? TITLE_KEPT.has(name) : !components.has(name)) return;
        if (allowed.has(node.loc.start.line) || allowed.has(opening.loc.start.line)) return;
        context.report({
          node,
          message: `title on <${name}> is the browser's own hint: use IconButton's label for an icon button, TruncatedText for cut text, or wrap the element in LabelTooltip (the tooltip item, components/ui/tooltip).`,
        });
      },
    };
  },
};

/**
 * Whether an expression in braces can render visible text. Both sides of a condition count, and the right side of
 * `&&`; an element or fragment counts by its own children, except a childless component not named as an icon, which
 * may render text from its props. null, undefined and booleans render nothing. Anything else (a variable, a call) may
 * be text, so it counts.
 */
function expressionRendersText(expression) {
  switch (expression.type) {
    case "JSXEmptyExpression":
      return false;
    case "JSXElement":
    case "JSXFragment":
      return rendersText([expression]);
      return rendersText(expression.children);
    case "ConditionalExpression":
      return expressionRendersText(expression.consequent) || expressionRendersText(expression.alternate);
    case "LogicalExpression":
      return (
        (expression.operator !== "&&" && expressionRendersText(expression.left)) ||
        expressionRendersText(expression.right)
      );
    case "Literal":
      return typeof expression.value === "string"
        ? expression.value.trim() !== ""
        : typeof expression.value === "number";
    case "Identifier":
      return expression.name !== "undefined";
    default:
      return true;
  }
}

/** Whether a JSX child can render visible text: words, an expression that may be words, or an element holding either. */
function rendersText(children) {
  return children.some((child) => {
    if (child.type === "JSXText") return child.value.trim() !== "";
    if (child.type === "JSXExpressionContainer") return expressionRendersText(child.expression);
    if (child.type === "JSXSpreadChild") return true;
    if (child.type === "JSXFragment") return rendersText(child.children);
    if (child.type !== "JSXElement") return false;
    const opening = child.openingElement;
    // Text that only a screen reader reads (sr-only) is a name, not something a sighted person sees; an element hidden
    // from screen readers (aria-hidden, as an icon from any set carries) gives the button no name, whatever it shows.
    const className = jsxAttribute(opening, "className");
    if (className?.value?.type === "Literal" && /(?:^|\s)sr-only(?:\s|$)/.test(String(className.value.value)))
      return false;
    const ariaHidden = staticValue(jsxAttribute(opening, "aria-hidden"));
    if (ariaHidden === true || ariaHidden === "true") return false;
    // A component with no children may still render words from its props (a count, a translated label); only an
    // HTML element, or a component named as an icon, is read through.
    const name = elementName(opening.name);
    if (/^[A-Z]|\./.test(name) && !/Icon$/.test(name) && child.children.length === 0) return true;
    return rendersText(child.children);
  });
}

const TOOLTIP_WRAPPERS = new Set(["TooltipTrigger", "LabelTooltip", "Tooltip.Trigger", "TooltipPrimitive.Trigger"]);

/**
 * The element whose `render` attribute this element is the value of, as in `<Trigger render={<button />}>`, also as one
 * branch of a condition (`render={href ? <a /> : <button />}`).
 */
function renderOwner(node) {
  let value = node;
  while (
    (value.parent?.type === "ConditionalExpression" && value.parent.test !== value) ||
    (value.parent?.type === "LogicalExpression" && value.parent.right === value)
  )
    value = value.parent;
  const container = value.parent;
  const attribute = container?.type === "JSXExpressionContainer" ? container.parent : undefined;
  if (attribute?.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier" || attribute.name.name !== "render")
    return undefined;
  return attribute.parent?.parent?.type === "JSXElement" ? attribute.parent.parent : undefined;
}

/** @type {import("eslint").Rule.RuleModule} */
const iconButtonLabel = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Give every button that shows only an icon a name that also appears as a tooltip: IconButton with a label, or a bare button inside a Tooltip.",
    },
    schema: [],
  },
  create(context) {
    const allowed = allowedLines(context.sourceCode);
    function insideTooltip(node) {
      for (const ancestor of context.sourceCode.getAncestors(node)) {
        if (ancestor.type === "JSXElement" && TOOLTIP_WRAPPERS.has(elementName(ancestor.openingElement.name)))
          return true;
      }
      return false;
    }
    return {
      JSXElement(node) {
        const opening = node.openingElement;
        const name = elementName(opening.name);
        if (allowed.has(opening.loc.start.line)) return;
        const spread = opening.attributes.some((attribute) => attribute.type === "JSXSpreadAttribute");
        if (name === "Button") {
          const size = jsxAttribute(opening, "size")?.value;
          const sizeValue =
            size?.type === "Literal"
              ? size.value
              : size?.type === "JSXExpressionContainer" && size.expression.type === "Literal"
                ? size.expression.value
                : undefined;
          if (typeof sizeValue !== "string" || !sizeValue.startsWith("icon") || insideTooltip(node)) return;
          context.report({
            node: opening,
            message:
              "Use IconButton for a button that shows only an icon: its `label` is the button's name and the tooltip it shows.",
          });
          return;
        }
        // A spread may hold the children or the name; the rule cannot see through it.
        if (name === "button" && spread) return;
        if (name !== "button") return;
        // A button nobody sees or reaches (a form's hidden default submit) needs no hint: one the source hides for
        // certain, or one kept from assistive technology and out of the Tab order. A hidden={false}, or a condition,
        // can leave it in view, so only a value written out counts; hidden="false" is a string, and hides it.
        const hidden = staticValue(jsxAttribute(opening, "hidden"));
        const ariaHidden = staticValue(jsxAttribute(opening, "aria-hidden"));
        const tabIndex = Number(staticValue(jsxAttribute(opening, "tabIndex")));
        if (
          (hidden !== undefined && hidden !== false) ||
          ((ariaHidden === true || ariaHidden === "true") && tabIndex < 0)
        )
          return;
        if (rendersText(node.children) || insideTooltip(node)) return;
        // A childless button passed as another element's `render` shows that element's children, and sits where that
        // element does, so both are read from the owner.
        const owner = renderOwner(node);
        if (owner && node.children.length === 0) {
          if (TOOLTIP_WRAPPERS.has(elementName(owner.openingElement.name))) return;
          if (owner.openingElement.attributes.some((attribute) => attribute.type === "JSXSpreadAttribute")) return;
          if (rendersText(owner.children) || insideTooltip(owner)) return;
        }
        context.report({
          node: opening,
          message:
            "A button that shows only an icon needs its name shown on hover and focus: use IconButton with a label, or wrap the button in LabelTooltip (the tooltip item, components/ui/tooltip).",
        });
      },
    };
  },
};

/** Calls whose first argument is a module path: require() and Vitest's module mocks. */
const MODULE_CALLS = new Set([
  "require",
  "require.resolve",
  "vi.mock",
  "vi.doMock",
  "vi.unmock",
  "vi.doUnmock",
  "vi.importActual",
  "vi.importMock",
]);

function calleeName(callee) {
  if (callee.type === "Identifier") return callee.name;
  if (
    callee.type === "MemberExpression" &&
    !callee.computed &&
    callee.object.type === "Identifier" &&
    callee.property.type === "Identifier"
  )
    return `${callee.object.name}.${callee.property.name}`;
  return undefined;
}

/**
 * A relative path joined to a folder, as path.posix.resolve does. Written out because the registry's site imports this
 * file in the browser, where node:path is not there. An absolute path (`/repo/src`, `C:/repo/src`) is kept as it is.
 */
function resolvePath(folder, relative) {
  const parts = relative.startsWith("/") ? [""] : /^[A-Za-z]:\//.test(relative) ? [] : folder.split("/");
  for (const part of relative.split("/")) {
    if (part === "..") parts.pop();
    else if (part !== "." && part !== "") parts.push(part);
  }
  return parts.join("/");
}

/**
 * The fixed start of a module path: a string, a template's text before its first `${}`, or the leftmost string of a
 * `+` chain. `exact` is false when more follows at run time.
 */
function pathStart(node) {
  if (node.type === "Literal") return typeof node.value === "string" ? { value: node.value, exact: true } : undefined;
  if (node.type === "TemplateLiteral") {
    const value = node.quasis[0]?.value.cooked;
    return typeof value === "string" ? { value, exact: node.expressions.length === 0 } : undefined;
  }
  if (node.type === "BinaryExpression" && node.operator === "+") {
    const left = pathStart(node.left);
    if (!left || !left.exact) return left && { value: left.value, exact: false };
    // Constant pieces are joined ("../" + "server/" + name), so a path reads the same however it is split.
    const right = pathStart(node.right);
    return right ? { value: left.value + right.value, exact: right.exact } : { value: left.value, exact: false };
  }
  return undefined;
}

/** Whether a relative path steps above its folder at any point, even one it comes back into (../components/x). */
function climbs(relative) {
  let depth = 0;
  for (const part of relative.split("/")) {
    if (part === "..") depth -= 1;
    else if (part !== "." && part !== "") depth += 1;
    if (depth < 0) return true;
  }
  return false;
}

/** @type {import("eslint").Rule.RuleModule} */
const noParentImports = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: "Import through the project's ~ alias instead of a path that climbs out of its folder (../).",
    },
    schema: [
      {
        type: "object",
        properties: { aliases: { type: "object", additionalProperties: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const slashes = (file) => file.replaceAll("\\", "/");
    const cwd = slashes(context.cwd);
    const filename = slashes(context.filename);
    const folderOfFile = filename.slice(0, filename.lastIndexOf("/"));
    // The deepest folder wins when one alias sits inside another. A folder is relative to where ESLint runs, or absolute
    // (path.join(import.meta.dirname, "src")) for a config that may run from elsewhere.
    const aliases = Object.entries(context.options[0]?.aliases ?? {})
      .map(([prefix, folder]) => ({ prefix, folder: resolvePath(cwd, slashes(folder)) }))
      .sort((a, b) => b.folder.length - a.folder.length);
    const within = (folder, target) => target.startsWith(folder + "/");
    const aliasFor = (target) => aliases.find(({ folder }) => within(folder, target));
    const check = (node) => {
      if (!node) return;
      if (node.type === "TSLiteralType") return check(node.literal);
      const start = pathStart(node);
      if (!start || !(start.value === ".." || start.value.startsWith("../") || start.value.startsWith("./"))) return;
      // Text that follows at run time names something inside the folder the fixed start reaches, so a stand-in segment
      // takes its place: `../${name}` points into the parent folder, not at it.
      const target = resolvePath(folderOfFile, start.exact ? start.value : start.value + "\u0000");
      // Only finished segments count: in `./..${name}` the last one may still become a file name.
      if (!climbs(start.exact ? start.value : start.value.slice(0, start.value.lastIndexOf("/") + 1))) return;
      // A path that climbs and comes back into its own folder becomes ./; one into an aliased folder takes the alias.
      const local = within(folderOfFile, target);
      const alias = local ? undefined : aliasFor(target);
      // With aliases, a path to a file outside every aliased folder (a config file at the root, a test helper beside
      // the tests) has no alias to take, so it may climb.
      if (aliases.length > 0 && !local && !alias) return;
      const rest = (folder) => target.slice(folder.length + 1) + (/(?:^|\/)\.{0,2}$/.test(start.value) ? "/" : "");
      // A string is rewritten; a template or a joined path is reported and left to a hand edit.
      const replacement =
        start.exact && node.type === "Literal" && (local || alias)
          ? local
            ? "./" + rest(folderOfFile)
            : alias.prefix + rest(alias.folder)
          : undefined;
      context.report({
        node,
        message: replacement
          ? `"${start.value}" climbs out of this folder: import it as "${replacement}".`
          : `"${start.value}" climbs out of this folder: import through the project's ~ alias, or a workspace package's name.`,
        fix: replacement
          ? (fixer) => {
              const quote = context.sourceCode.getText(node)[0];
              const escaped = replacement.replaceAll("\\", "\\\\").replaceAll(quote, "\\" + quote);
              return fixer.replaceText(node, quote + escaped + quote);
            }
          : undefined,
      });
    };
    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      TSImportType: (node) => check(node.argument),
      TSExternalModuleReference: (node) => check(node.expression),
      CallExpression(node) {
        if (MODULE_CALLS.has(calleeName(node.callee))) check(node.arguments[0]);
      },
    };
  },
};

/** @type {import("eslint").ESLint.Plugin} */
const plugin = {
  meta: { name: "eslint-plugin-abnormal" },
  rules: {
    "no-hardcoded-classes": noHardcodedClasses,
    "no-hardcoded-css": noHardcodedCss,
    "no-deprecated-colors": noDeprecatedColors,
    "no-native-title": noNativeTitle,
    "icon-button-label": iconButtonLabel,
    "no-parent-imports": noParentImports,
  },
};

export default plugin;
