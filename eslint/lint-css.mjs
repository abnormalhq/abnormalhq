#!/usr/bin/env node
/*
 * Runs the plugin's CSS rule, abnormal/no-hardcoded-css, for projects whose linter reads no CSS (Oxlint lints only
 * JavaScript and TypeScript). It parses each file the way ESLint's CSS language does (@eslint/css, with Tailwind's syntax
 * from tailwind-csstree), so a file passes or fails here exactly as it would under ESLint:
 *
 *   node eslint/lint-css.mjs --ignore "src/styles/abnormal*.css"            every CSS file git knows of
 *   node eslint/lint-css.mjs --ignore "src/styles/abnormal*.css" a.css b.css  only these (lint-staged passes them)
 *   node eslint/lint-css.mjs "apps/*\/src/**\/*.css"                         only CSS files under these globs
 *
 * --ignore takes a glob relative to the working folder and may repeat; leave out the theme (abnormal.css), where the
 * literal values live. Without file names it checks the tracked and untracked CSS files git does not ignore, so build
 * output and node_modules stay out. An argument with a glob character (* ? [ {) narrows the files, named or found, to
 * those it matches, unless a file has that very name (src/app/[slug]/page.css). --tolerant lets the parser skip what Tailwind's syntax cannot read yet (a @keyframes
 * inside @theme), at the cost of also letting other syntax errors (a missing brace) through. A value that has to stay
 * takes an `abnormal-allow:` comment, as in scripts, and ESLint's disable comments in CSS (`eslint-disable-next-line
 * abnormal/no-hardcoded-css -- reason`) work as they did under ESLint. Exits with 1 when anything is reported.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { matchesGlob, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { CSSLanguage } from "@eslint/css";
import { tailwind4 } from "tailwind-csstree";
import abnormal from "./eslint-plugin-abnormal.mjs";

const RULES = ["no-hardcoded-css"];

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { ignore: { type: "string", multiple: true, default: [] }, tolerant: { type: "boolean", default: false } },
});

const cwd = process.cwd();
const isGlob = (arg) => /[*?[{]/.test(arg) && !existsSync(resolve(cwd, arg));
const globs = positionals.filter(isGlob);
const named = positionals.filter((arg) => !isGlob(arg));
const listed =
  named.length > 0
    ? named
    : execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", "*.css"], {
        encoding: "utf8",
      })
        .split("\0")
        // A tracked file deleted but not yet staged is still listed: there is nothing left to check in it.
        .filter((file) => file && existsSync(resolve(cwd, file)));
const files = listed
  .map((file) => relative(cwd, resolve(cwd, file)).replaceAll("\\", "/"))
  .filter(
    (file) =>
      file.endsWith(".css") &&
      (globs.length === 0 || globs.some((glob) => matchesGlob(file, glob))) &&
      !values.ignore.some((glob) => matchesGlob(file, glob)),
  );

const language = new CSSLanguage();
const languageOptions = language.normalizeLanguageOptions({ customSyntax: tailwind4, tolerant: values.tolerant });

/** Every node of the tree, parents before children, in source order. */
function* walk(node) {
  yield node;
  for (const key of language.visitorKeys[node.type] ?? []) {
    const child = node[key];
    for (const item of Array.isArray(child) ? child : child ? [child] : []) if (item?.type) yield* walk(item);
  }
}

/**
 * Whether one of ESLint's disable comments covers a report of `ruleId` at `loc`, as ESLint would apply them: the
 * comment's line (disable-line), the line after it (disable-next-line), or everything after a disable until an enable.
 */
function disabled(directives, ruleId, loc) {
  const before = (a, b) => a.line < b.line || (a.line === b.line && a.column <= b.column);
  let off = false;
  for (const { type, value, node } of directives) {
    const rules = value
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);
    if (rules.length > 0 && !rules.includes(ruleId)) continue;
    if (type === "disable-line" && node.loc.start.line === loc.line) return true;
    if (type === "disable-next-line" && node.loc.end.line + 1 === loc.line) return true;
    if ((type === "disable" || type === "enable") && before(node.loc.end, loc)) off = type === "disable";
  }
  return off;
}

let problems = 0;
const print = (file, loc, message, rule) => {
  problems++;
  console.log(`${file}:${loc.line}:${loc.column}: ${message}${rule ? `  abnormal/${rule}` : ""}`);
};

for (const file of files) {
  const body = readFileSync(file, "utf8").replace(/^﻿/, "");
  const parsed = language.parse({ body, path: file, physicalPath: file }, { languageOptions });
  if (!parsed.ok) {
    for (const error of parsed.errors)
      print(file, { line: error.line ?? 1, column: error.column ?? 1 }, `Parse error: ${error.message}`);
    continue;
  }
  const sourceCode = language.createSourceCode({ body, path: file }, parsed);
  const { directives } = sourceCode.getDisableDirectives();
  const listeners = RULES.map((rule) => {
    const context = {
      id: `abnormal/${rule}`,
      filename: file,
      physicalFilename: file,
      cwd,
      options: [],
      sourceCode,
      report: ({ node, loc, message }) => {
        const start = (loc ?? node.loc).start;
        if (!disabled(directives, `abnormal/${rule}`, start)) print(file, start, message, rule);
      },
    };
    return abnormal.rules[rule].create(context);
  });
  for (const node of walk(sourceCode.ast)) for (const listener of listeners) listener[node.type]?.(node);
}

if (problems > 0) {
  console.log(`\n${problems} problem${problems === 1 ? "" : "s"}`);
  process.exitCode = 1;
}
