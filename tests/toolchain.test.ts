import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { satisfies } from "semver";
import { test } from "vitest";

const manifest = JSON.parse(readFileSync("package.json", "utf8"));

test("engines.node is a floor every tool this website runs supports", () => {
  // engines is what contributors and tools (pnpm, Dependabot) read as the minimum, so it has to be
  // the highest minimum among the dependencies, not a version where `pnpm install` warns or a commit hook breaks.
  const floor = manifest.engines.node.match(/^>=(\d+\.\d+\.\d+)$/)?.[1];
  assert.ok(floor, `engines.node is a plain >= floor, not ${manifest.engines.node}`);
  const needs: [string, string][] = [
    // The scripts (`pnpm indexnow`, scripts/og-images.ts) run .ts sources on Node: type stripping without a flag.
    ["node on TypeScript scripts", "^22.18.0 || >=23.6.0"],
  ];
  for (const name of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies })) {
    const engines = JSON.parse(readFileSync(join("node_modules", name, "package.json"), "utf8")).engines?.node;
    if (engines) needs.push([name, engines]);
  }
  for (const [name, range] of needs) assert.ok(satisfies(floor, range), `${name} needs Node.js ${range}`);
  const pinned = readFileSync(".node-version", "utf8").trim();
  assert.ok(satisfies(pinned, manifest.engines.node), `.node-version ${pinned} is inside engines.node`);
});

test("tsconfig pins the class-field semantics, so Next compiles fields as tsc and the tests do", () => {
  // Next's SWC reads only an explicit useDefineForClassFields and compiles [[Set]] fields without it, while tsc and Node's
  // type stripping (which keeps fields as they are) use define semantics for an ES2022 target.
  const { compilerOptions } = JSON.parse(readFileSync("tsconfig.json", "utf8"));
  assert.equal(compilerOptions.target, "ES2022");
  assert.equal(compilerOptions.useDefineForClassFields, true);
});
