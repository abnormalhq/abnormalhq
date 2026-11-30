<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Imports

Code imports `src/` through the `~` alias (`~/lib/pricing`), tests and scripts included; a path into the same folder (`./`) is
fine, one that climbs into `src/` (`../`) is not. `abnormal/no-parent-imports` (eslint/eslint-plugin-abnormal.mjs) enforces it
and `eslint --fix` rewrites such a path. Node has no alias setting, so whatever it runs directly takes
`--import ./scripts/alias.ts` (`pnpm test` and the scripts' commands already do). `components.json` uses the same aliases, so
registry items install with `~/` imports. The promo video (`video/`) has its own `~` for `video/src/`. The files next.config.ts loads keep relative paths: Next's config
transpiler cannot follow `~/` from a nested file (eslint.config.mjs lists them).
