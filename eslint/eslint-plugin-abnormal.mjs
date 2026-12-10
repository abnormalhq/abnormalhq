/*
 * An ESLint plugin that keeps hand-picked values out of a product's UI, so a change to the theme reaches every screen.
 * It runs under Oxlint as a JS plugin and under ESLint. Install it with `shadcn add @abnormal/eslint-plugin`, then in
 * oxlint.config.ts:
 *
 *   { files: ["**\/*.{ts,tsx}"], jsPlugins: ["./eslint/eslint-plugin-abnormal.mjs"],
 *     rules: { "abnormal/no-hardcoded-classes": "error" } },
 *
 * and run the CSS rule with eslint/lint-css.mjs, which ships beside it, since Oxlint reads no CSS:
 *
 *   node eslint/lint-css.mjs --ignore "src/styles/abnormal*.css"
 *
 * Under ESLint, in eslint.config.mjs:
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
 * a parse error, so nothing passes unchecked; add `tolerant: true` (lint-css.mjs: --tolerant) only if your CSS holds
 * one, knowing it also lets other syntax errors (a missing brace) through. Blocks of your config
 * that set rules without `files` (eslint-config-next's, for one) also run on CSS, whose syntax their rules cannot read:
 * give them `files: ["**\/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"]`.
 *
 * A value that has to stay takes a comment on its line or the line above that contains `abnormal-allow` and says why
 * (`// abnormal-allow: a QR code is black on white in every theme`). It is a plain comment, so code that carries one
 * lints the same where the plugin is not installed; the registry's components use it for that reason. An
 * `oxlint-disable-next-line abnormal/no-hardcoded-classes -- reason` comment (eslint-disable-next-line under ESLint)
 * works too, where the plugin is loaded. In a project with existing values under ESLint, `eslint --suppress-rule abnormal/no-hardcoded-classes` records them in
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
 * bg-primary, bg-surface and bg-secondary are bg-muted, info is indigo) and names the class to write instead. It has no
 * autofix: a class can be built from pieces, and only a person can tell whether renaming one piece keeps the color
 * meant. The old names still work; turn it on as "warn" while a project moves off them, then as "error":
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

/** The utility a class names, without its variants (hover:, md:, dark:, group-data-[x]/name:) or the ! marker. */
function split(token) {
  let depth = 0;
  let quote = "";
  let cut = -1;
  for (let index = 0; index < token.length; index++) {
    const char = token[index];
    // As in classCandidates, an escaped character and anything quoted inside brackets is content.
    if (char === "\\") index++;
    else if (quote) quote = char === quote ? "" : quote;
    else if (depth > 0 && (char === "'" || char === '"')) quote = char;
    else if (char === "[" || char === "(") depth++;
    else if (char === "]" || char === ")") depth--;
    else if (char === ":" && depth === 0) cut = index;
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
 * breaks, and no-deprecated-colors points classes to the name that stays. Names that only match in the light theme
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
 * its selector is never read as a class of its own. Inside brackets a quoted value is content, so the ( in
 * content-['('] neither opens nor closes anything.
 */
export function* classCandidates(text) {
  let depth = 0;
  let quote = "";
  let start = -1;
  for (let index = 0; index <= text.length; index++) {
    const char = text[index];
    const separates = char === undefined || (depth === 0 && /[\s"'`]/.test(char));
    if (separates) {
      if (start >= 0) yield [start, text.slice(start, index)];
      start = -1;
      continue;
    }
    if (start < 0) start = index;
    // An escaped character never opens, closes or splits anything. Whitespace is never escaped: a class list splits on
    // it whatever comes before, so a backslash before a space ends the class there.
    if (char === "\\") {
      if (!/\s/.test(text[index + 1] ?? "")) index++;
    } else if (quote) quote = char === quote ? "" : quote;
    else if (char === "'" || char === '"') quote = char;
    else if (char === "[" || char === "(") depth++;
    else if ((char === "]" || char === ")") && depth > 0) depth--;
  }
}

const SIMPLE_ESCAPES = { b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v" };

/**
 * The value a string literal's or template part's source text stands for, with, for each of its characters, the index
 * in the source text it came from (and one more entry for the end). The rule reads the value, since `\n` between two
 * classes separates them, and reports at the source index. Returns undefined for a source it can't read, such as a
 * legacy octal escape; the caller then reports on the whole node.
 */
function decodeSource(source, template) {
  let text = "";
  const at = [];
  const push = (value, index) => {
    text += value;
    for (let unit = 0; unit < value.length; unit++) at.push(index);
  };
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (template && char === "\r") {
      // A template's line break is always \n, whatever the file uses.
      push("\n", index);
      if (source[index + 1] === "\n") index++;
      continue;
    }
    if (char !== "\\") {
      push(char, index);
      continue;
    }
    const next = source[index + 1];
    if (next === undefined) return undefined;
    // A backslash before a line break continues the string on the next line and stands for nothing.
    if (next === "\r" || next === "\n" || next === "\u2028" || next === "\u2029") {
      index += next === "\r" && source[index + 2] === "\n" ? 2 : 1;
      continue;
    }
    const hex =
      next === "x"
        ? source.slice(index + 2, index + 4).match(/^[\da-f]{2}/i)?.[0]
        : next === "u"
          ? (source.slice(index + 2).match(/^\{[\da-f]+\}/i)?.[0] ??
            source.slice(index + 2, index + 6).match(/^[\da-f]{4}/i)?.[0])
          : undefined;
    if (hex) {
      const point = Number.parseInt(hex.replace(/[{}]/g, ""), 16);
      if (point > 0x10ffff) return undefined;
      push(String.fromCodePoint(point), index);
      index += 1 + hex.length;
    } else if (next === "x" || next === "u") return undefined;
    else if (/[0-9]/.test(next)) {
      if (next !== "0" || /[0-9]/.test(source[index + 2] ?? "")) return undefined;
      push("\0", index);
      index++;
    } else {
      push(SIMPLE_ESCAPES[next] ?? next, index);
      index++;
    }
  }
  at.push(source.length);
  return { text, at };
}

/** Strings that name a module, not classes: import and export sources, import(), require() and require.resolve(). */
function namesModule(node) {
  const parent = node.parent;
  if (!parent) return false;
  if (parent.source === node) return true;
  if (parent.type !== "CallExpression" || parent.arguments[0] !== node) return false;
  const callee = parent.callee;
  if (callee.type === "Identifier") return callee.name === "require";
  return (
    callee.type === "MemberExpression" &&
    callee.object.type === "Identifier" &&
    callee.object.name === "require" &&
    callee.property.type === "Identifier" &&
    callee.property.name === "resolve"
  );
}

/** @type {import("eslint").Rule.RuleModule} */
const noDeprecatedColors = {
  meta: {
    type: "suggestion",
    docs: { description: "Use the theme color that stays rather than a deprecated other name for it." },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode;
    /**
     * Reports each whole class with a deprecated color; offset is where the text starts in the source. joinedStart
     * and joinedEnd say that run-time text (a `+` or an interpolation) touches that edge of the text: a class there may
     * be only part of one (`bg-secondary${suffix}`), so it is left alone.
     */
    function check(node, text, offset, joinedStart, joinedEnd, at) {
      if (text.length > 4000 || !text.includes("-")) return;
      for (const [index, token] of classCandidates(text)) {
        if ((joinedStart && index === 0) || (joinedEnd && index + token.length === text.length)) continue;
        const problem = deprecatedColorClass(token);
        if (!problem) continue;
        const message = `"${token}": ${problem.name} is a deprecated name for ${DEPRECATED_COLORS[problem.name]}; use "${problem.replacement}".`;
        if (at === null) {
          context.report({ node, message });
          continue;
        }
        const start = offset + (at ? at[index] : index);
        const end = offset + (at ? at[index + token.length] : index + token.length);
        context.report({
          node,
          loc: { start: sourceCode.getLocFromIndex(start), end: sourceCode.getLocFromIndex(end) },
          message,
        });
      }
    }
    /**
     * Checks the value a string stands for. at maps it back to the source; when the source can't be read (or reads to
     * something else than the parser's value) the report covers the whole node.
     */
    function checkValue(node, source, value, offset, joinedStart, joinedEnd, template) {
      // The same guards as check's, before decoding, so a long string with an escape is not decoded only to be skipped.
      if (typeof value !== "string" || value.length > 4000 || !value.includes("-")) return;
      if (source === value) return check(node, value, offset, joinedStart, joinedEnd);
      const decoded = decodeSource(source, template);
      const at = decoded?.text === value ? decoded.at : null;
      check(node, value, offset, joinedStart, joinedEnd, at);
    }
    /** Whether a `+` joins more text to the node's start or end. */
    function joins(node) {
      const parent = node.parent;
      if (parent?.type !== "BinaryExpression" || parent.operator !== "+") return [false, false];
      return [parent.right === node, parent.left === node];
    }
    return {
      Literal(node) {
        if (typeof node.value !== "string" || namesModule(node)) return;
        // A JSX attribute's string has no escapes: its source is its value.
        const source = sourceCode.getText(node).slice(1, -1);
        const value = node.parent?.type === "JSXAttribute" ? source : node.value;
        checkValue(node, source, value, node.range[0] + 1, ...joins(node), false);
      },
      TemplateLiteral(node) {
        // A tagged template (String.raw`…`, css`…`) is the tag's input, not a class list.
        if (node.parent?.type === "TaggedTemplateExpression" || namesModule(node)) return;
        const [joinedStart, joinedEnd] = joins(node);
        node.quasis.forEach((quasi, index) => {
          // A quasi's source text starts with ` or } and ends with ` or ${.
          const text = sourceCode.getText(quasi);
          checkValue(
            quasi,
            text.slice(1, quasi.tail ? -1 : -2),
            quasi.value.cooked,
            quasi.range[0] + 1,
            index > 0 || joinedStart,
            !quasi.tail || joinedEnd,
            true,
          );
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
      // Oxlint's tree names the module `source`, typescript-eslint's `argument`.
      TSImportType: (node) => check(node.source ?? node.argument),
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
