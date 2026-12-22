# Working with the other sites

| Entry                                    | Destination                                 | Maintained in                              |
| ---------------------------------------- | ------------------------------------------- | ------------------------------------------ |
| Buy a mailbox, redeem, my account, guide | This site (see [Storefront](storefront.md)) | This repository                            |
| WebMail                                  | `https://webmail.abnormalhq.com/`           | [mail](https://github.com/abnormalhq/mail) |
| Service status                           | `https://status.abnormalhq.com`             | abnormalhq/status with data from mail      |
| Developer documentation                  | `https://developers.abnormalhq.com`         | mail (`apps/developers`)                   |

`linksFor(lang)` in `src/data/site.ts` supplies the destinations. The Website links on the WebMail sign-in page and status page point back to `https://abnormalhq.com/`.

## Navigation

The fixed header links to Mail ([its own page](home-page.md) at `/mail/`), Doppel, Pricing, Security, Download and Docs. Every entry is a page. On the Doppel pages, Pricing and Download open `/doppel/pricing/` and `/doppel/download/`, and activation and the console button lead to Doppel's console. Elsewhere the shop links lead to Mail. It includes the language switch, theme picker and a shop link. The login menu offers WebMail, the buyer account and code redemption. Below the `nav` breakpoint, a mobile menu groups the links. Escape closes the menu and restores focus to its button.

The footer groups Products, Support and Legal links. It also shows the support email when configured, the copyright year and the live service status when available. Its up arrow returns to the top of the current page at `#main`.

## Desktop downloads

`/download/` and `/zh/download/` offer the macOS `.dmg` and a Homebrew command. The desktop client lives in `desktop/` in mail. Releases through 0.14.0 also had Windows and Linux installers. The page now lists only Mac builds.

The release flow in mail uploads installers to the public R2 bucket `downloads.abnormalhq.com`. The download button uses a fixed path under `desktop/latest/` from `desktopDownloads` in `src/data/site.ts`. `desktop/latest.json` lists the current version and SHA-256. The release flow builds `desktop/releases.json` from each `desktop/<version>/latest.json`, newest first, with `latest` naming the current version.

The Worker renders both languages and their Markdown versions (`/md/download/` and `/md/zh/download/`) per request. `src/lib/releases.ts` requests both manifests in parallel with a three-second timeout and 60 seconds of edge caching. New releases appear without redeploying the site. If the history fails, the page can still show the current version. If both requests fail, the download button still works. The history shows the three most recent previous releases, with dates, file sizes and checksum links. A native `<details>` reveals the rest.

After hydration, `detectDevice` in `src/lib/platform.ts` uses the user agent and available client hints. `DownloadHint` adds a “For this computer” badge on a Mac. On phones, tablets (including iPads that report a Mac) and other computers, `OtherDeviceNote` offers WebMail and the help center under the download button. The initial HTML is identical across devices.
