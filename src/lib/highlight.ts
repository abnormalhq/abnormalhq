/**
 * Syntax colors for the shell commands in the documentation, worked out on the server: a page carries colored spans and no script.
 * The colors are the --color-code-* tokens in src/styles/global.css, so one output serves the light and the dark theme.
 */
import bash from "@shikijs/langs/bash";
import { createCssVariablesTheme, createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

/** A run of code in one color; without a class it has the block's own. */
export interface CodeToken {
  text: string;
  className?: string;
}

const theme = createCssVariablesTheme({ name: "abnormal", fontStyle: false });

// The class of each color the theme gives. The names are written out for Tailwind to find them.
const classes: Partial<Record<string, string>> = {
  "var(--shiki-token-comment)": "text-muted-foreground",
  "var(--shiki-token-punctuation)": "text-muted-foreground",
  "var(--shiki-token-keyword)": "text-code-keyword",
  "var(--shiki-token-function)": "text-code-function",
  "var(--shiki-token-constant)": "text-code-constant",
  "var(--shiki-token-string)": "text-code-string",
  "var(--shiki-token-string-expression)": "text-code-string",
  "var(--shiki-token-link)": "text-code-string",
};

// Made when first used: the pages without code never pay for it. This grammar and no WebAssembly, to keep the Worker small.
let highlighter: ReturnType<typeof createHighlighterCoreSync> | undefined;

/** The command's tokens, line breaks included; joined, their text is the command. */
export function highlightShell(code: string): CodeToken[] {
  highlighter ??= createHighlighterCoreSync({
    themes: [theme],
    langs: [bash],
    engine: createJavaScriptRegexEngine(),
  });
  const tokens: CodeToken[] = [];
  for (const [index, line] of highlighter.codeToTokensBase(code, { lang: "bash", theme: "abnormal" }).entries()) {
    if (index) tokens.push({ text: "\n" });
    for (const { content, color } of line) tokens.push({ text: content, className: classes[color ?? ""] });
  }
  return tokens;
}
