import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Every test runs on Vitest: the site's (tests/*.test.ts), the storefront's (tests/storefront/, carried over from the retired
 * onboard repository) and those of modules that import what only the bundler can load (tests/bundled/, such as the legal sources
 * inlined as text modules).
 */
export default defineConfig({
  resolve: {
    alias: {
      "~": path.resolve(import.meta.dirname, "src"),
      // CI tests run before OpenNext generates this file; never resolve a local build artifact.
      "./.open-next/worker.js": path.resolve(import.meta.dirname, "tests/support/open-next-worker.ts"),
    },
  },
  test: {
    // Payment interaction tests opt in to happy-dom. Pure logic and Worker tests use Node.
    environment: "node",
    include: ["tests/*.test.ts", "tests/storefront/**/*.test.ts", "tests/bundled/**/*.test.ts"],
    // After each test undo the fetch swapped in by vi.stubGlobal and the console.error from vi.spyOn, so tests do not affect each other.
    unstubGlobals: true,
    restoreMocks: true,
  },
});
