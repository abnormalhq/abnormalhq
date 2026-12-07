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
 * those it matches. --tolerant lets the parser skip what Tailwind's syntax cannot read yet (a @keyframes
 * inside @theme), at the cost of also letting other syntax errors (a missing brace) through. A value that has to stay
 * takes an `abnormal-allow:` comment, as in scripts. Exits with 1 when anything is reported.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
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
const isGlob = (arg) => /[*?[{]/.test(arg);
const globs = positionals.filter(isGlob);
const named = positionals.filter((arg) => !isGlob(arg));
const listed =
  named.length > 0
    ? named
    : execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", "*.css"], {
        encoding: "utf8",
      })
        .split("\0")
        .filter(Boolean);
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
  const listeners = RULES.map((rule) => {
    const context = {
      id: `abnormal/${rule}`,
      filename: file,
      physicalFilename: file,
      cwd,
      options: [],
      sourceCode,
      report: ({ node, loc, message }) => print(file, (loc ?? node.loc).start, message, rule),
    };
    return abnormal.rules[rule].create(context);
  });
  for (const node of walk(sourceCode.ast)) for (const listener of listeners) listener[node.type]?.(node);
}

if (problems > 0) {
  console.log(`\n${problems} problem${problems === 1 ? "" : "s"}`);
  process.exitCode = 1;
}
