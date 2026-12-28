import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (name: string) => readFileSync(`src/styles/${name}.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** The custom properties declared by the top-level rules with exactly this selector. */
function tokens(css: string, selector: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const [, head, body] of css.matchAll(/^([^\s@}][^{}]*) \{\n([\s\S]*?)\n\}/gm)) {
    if (head !== selector) continue;
    for (const [, name, value] of body!.matchAll(/(--[\w-]+):\s*((?:url\("[^"]*"\)|[^;])*);/g))
      found.set(name!, value!.replace(/\s+/g, " "));
  }
  return found;
}

test("inside .daylight every color the dark theme changes has its light value, so no component mixes the two themes", () => {
  const theme = read("abnormal");
  const light = new Map([...tokens(theme, ":root"), ...tokens(theme, ":root,\n.ink")]);
  const changed = new Set(tokens(theme, ':root[data-theme="dark"]').keys());
  expect(changed.size).toBeGreaterThan(50);
  // A name that refers to a changed one, such as --popover, keeps the page's value unless it is declared again.
  for (let size = 0; size !== changed.size;) {
    size = changed.size;
    for (const [name, value] of light)
      if ([...value.matchAll(/var\((--[\w-]+)/g)].some(([, used]) => changed.has(used!))) changed.add(name);
  }
  const expected = Object.fromEntries([...light].filter(([name]) => changed.has(name)));
  expect(Object.fromEntries(tokens(read("daylight"), ".daylight"))).toEqual(expected);
});
