# Deployment

The site is deployed through OpenNext as a Cloudflare Worker (`wrangler.jsonc`, Worker name `abnormalhq`, entry `worker.ts`, which wraps the generated `.open-next/worker.js`). All pages are prerendered, with the prerendered output in read-only static assets (`open-next.config.ts`), so no R2 or queue is needed; static files such as fonts are served directly by the static asset service. Production releases come from GitHub Actions, as in mail: every push to `main` runs CI (`.github/workflows/ci.yml`: the checks, the OpenNext build and a `wrangler deploy --dry-run`), and once CI passes `.github/workflows/deploy.yml` (which calls the shared `deploy-worker` workflow of [abnormalhq/.github](https://github.com/abnormalhq/.github)) builds `main`'s latest commit again and runs `pnpm cf:deploy` (deploys, then submits every page to IndexNow; see [Entry points for agents](agents-and-seo.md#entry-points-for-agents). A refused submission is reported in the log and never fails the deploy). If any step before the upload fails nothing is deployed and the last successful version stays live. After the upload the workflow asks `https://abnormalhq.com/` for up to two minutes; a 5xx or no answer for that long fails the run, and the new version is already serving, so fix forward or roll back. Only `main`'s latest commit deploys, one deployment at a time, so re-running an older commit's CI cannot roll the site back. CI itself has no Cloudflare credentials. As in mail, Actions are pinned to major version tags only (such as `actions/checkout@v7`), and major upgrades arrive as Dependabot PRs.

A manual run (**Actions → Deploy → Run workflow** on `main`) redeploys `main`'s latest commit once CI has passed for it. Only CI for a push counts, since only it compares the storefront contract with the commit before: when a push's CI failed or was cancelled, re-run that CI run rather than starting CI by hand. To stop deployments for a while, disable the workflow under **Actions → Deploy → ⋯ → Disable workflow**.

## Cloudflare token

The deploy uses the `abnormalhq` organization secret `CLOUDFLARE_API_TOKEN`, the account API token mail deploys with (mail's `docs/deployment.md`); the account ID is not secret and is in the workflow. The secret's repository access must include this repository. Besides **Account → Workers Scripts → Edit**, the token needs **Zone → Workers Routes → Edit** on `abnormalhq.com`, the zone of every custom domain below, which mail's deployment already uses.

## Rolling back

Every deployment is a Worker version. To go back to an earlier one, use **Workers & Pages → abnormalhq → Deployments → Rollback** in
the Cloudflare dashboard (or `pnpm exec wrangler rollback <version-id>`, with the ID of the last good version from `pnpm exec wrangler deployments list`), then fix `main`: the next successful deployment replaces the rollback. Before rolling back, disable the Deploy workflow (**Actions → Deploy → ⋯ → Disable workflow**), cancel any queued Deploy run and let a running one finish: otherwise a deployment, including one that CI still running starts, replaces the rollback. Enable it again once `main` is fixed and CI has passed for the fix, then start Deploy by hand (**Actions → Deploy → Run workflow**): a CI run that finished while Deploy was disabled does not start one.
The Worker is not connected to Cloudflare Workers Builds, and must not be, or every push deploys twice.

The Node.js version is set by `.node-version`, and the pnpm version by `packageManager` in `package.json`, which `pnpm/action-setup` reads.

## Domains

The web domains are listed in `routes` in `wrangler.jsonc` and created by the deploy. Deploys do not use `--strict`.

- `abnormalhq.com`: custom domain of the Worker `abnormalhq`, backed in DNS by a Cloudflare-managed `AAAA 100::` record. Before rebinding, make sure the hostname has no other A, AAAA or CNAME records.
- `www.abnormalhq.com`: custom domain of the same Worker, with its DNS record likewise created by the deploy. Inside the Worker, the `redirects` in `next.config.ts` 301 it to `https://abnormalhq.com`, keeping path and query string; the static asset service responds before the Worker, so fonts and files under `/_next/` do not redirect on this host. `wrangler dev` rewrites Host to the first route, so locally the redirect can only be tested with `--local-upstream www.abnormalhq.com`.
- `abnormal.bid`, `www.abnormal.bid` and `onboard.abnormal.bid`: the old web addresses, retired on 2026-11-24 and no longer bound to this Worker. The apex and `onboard.abnormal.bid` have no web DNS records and serve nothing. `www.abnormal.bid`, `webmail.abnormal.bid` and `mailhq.abnormal.bid` keep proxied `AAAA 100::` records only for Single Redirects in the `abnormal.bid` zone (not this repository), which 301 them, path kept, to `abnormalhq.com`, `webmail.abnormalhq.com` and `console.abnormalhq.com`.
- The MX and TXT records on the `abnormal.bid` apex belong to the mail service (`@abnormal.bid` mailboxes); do not touch them when changing DNS.

GitHub Pages is no longer used: the deploy workflow has been removed and production is served by the Worker above. GitHub does not allow disabling Pages for this repository (the API returns 422). The repository is now called `abnormalhq/abnormalhq`, which does not match `<organization>.github.io`, so it is a project site: `abnormal-bid.github.io` returns 404, and `abnormalhq.github.io/abnormalhq/` still 301s to `abnormal.bid`, which serves nothing since its web addresses were retired (the apex has no web DNS record). Do not clear the custom domain in the Pages settings, or that address would serve the old site from the last deploy directly.

## Deploying from a local machine

Run `pnpm exec wrangler login` first, then:

```sh
pnpm cf:build
pnpm cf:deploy
```
