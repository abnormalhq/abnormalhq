import { test } from "vitest";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CommandLine } from "~/components/CommandLine.tsx";
import { docsContent, docSlugs } from "~/content/docs/index.ts";
import { langs } from "~/i18n/index.ts";
import { highlightShell } from "~/lib/highlight.ts";

test("every command of the documentation is colored without changing a character of it", () => {
  for (const lang of langs) {
    const blocks = docSlugs.flatMap((slug) =>
      docsContent[lang].pages[slug].sections.flatMap((section) => section.blocks.filter((block) => "code" in block)),
    );
    const commands = [
      ...blocks.filter((block) => block.language !== "text"),
      ...docsContent[lang].home.setup.tabs.filter((tab) => tab.id !== "prompt"),
    ];
    assert.ok(commands.length > 10);
    for (const { code } of commands) {
      const tokens = highlightShell(code);
      assert.equal(tokens.map((token) => token.text).join(""), code);
      assert.ok(
        tokens.some((token) => token.className),
        code,
      );
    }
  }
});

test("a command block names its language and escapes the code; a prompt stays plain", () => {
  const render = (code: string, wrap?: boolean) =>
    renderToStaticMarkup(
      createElement(CommandLine, { label: "Terminal", code, copy: "Copy", copied: "Copied", failed: "Failed", wrap }),
    );
  const command = render("echo '<b>' # done");
  assert.match(command, /data-language="sh"/);
  assert.match(command, /<span class="text-code-string">&#x27;&lt;b&gt;&#x27;<\/span>/);
  assert.match(command, /<span class="text-muted-foreground"># done<\/span>/);
  assert.match(render("Read <this> page", true), /data-language="text"[^>]*><code>Read &lt;this&gt; page<\/code>/);
});
