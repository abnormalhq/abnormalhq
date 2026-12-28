# Home page

## Page structure

`src/components/Home.tsx` assembles the English and Chinese home pages. The page introduces Mail and Doppel together. Mail handles the addresses people use in different roles. Doppel can reuse a separate browser profile for each identity on the user's device. Temporary sessions start fresh. Both products can be used independently.

- `Hero` (`#products`) is one [coast](coast-art.md) by day and by night, with a line between them that visitors move ([below](#day-and-night)). The day side shows the studio's mailbox and the night side the personal identity's browser. Both are drawings with sample content from `products.scene` and `products.examples`: they use no personal data and never submit a task. Links to the shop and the sample mailbox on WebMail follow. `HeroTrial` adds the trial terms and a registration link when the catalog offers a trial.
- `MailIntro` (`#mail`) links to the Mail page, `ProductTour` in `Features.tsx` presents WebMail, and `MailHighlights` names three features.
- `DoppelIntro` (`#doppel`) links to the Doppel page, on the coast by night.
- `PricingSection` (`#pricing`) shows the [address check and live plan cards](pricing.md). Older links to `#start`, `#how-it-works` and `#services` still reach this section.
- `Faq` (`#faq`) links to the help center and opens the inquiry dialog.

Mail has a page of its own at `/mail/` (`src/components/Mail.tsx`): `MailHeader` on the coast by day, the same `ProductTour`, then `Features` with expandable feature descriptions and a comparison link (`#features`, `#more`), security highlights (`#privacy`) and app setup links beside the phone screenshot (`#apps`). These sections were on the home page before.

Navigation entries and tabs open pages or switch a view in place. They never jump to a section. `MovedSections` sends saved links to a section that became a page on to that page: `/#mail`, `/#features`, `/#more`, `/#privacy` and `/#apps` to `/mail/`, and `/doppel/#plans` and `/doppel/#downloads` to [Doppel's pages](content-pages.md#doppel).

## Day and night

`DayNight.tsx` lays the night side over the day side and clips it at `--split`, a registered custom property in `global.css`. Both sides hold the same title at the same size, so the line cuts through single letters. Only the day side is in the accessibility tree; the night side is `inert`, and the label on the day side describes both sample windows.

- The handle follows a mouse or a finger. A double click or double tap on it brings the line back to the middle. A visually hidden range input does the same from the keyboard. The line stops at 6% and 94%, which keeps the handle on the screen.
- `Header.tsx` has no background at the top of the home, Mail and Doppel pages. On the home page it draws the bar twice, in the day and night colors, and clips the second one at the same `--split`. `moveTo` therefore writes the value on every `[data-split]` element. Once the page scrolls or the menu opens, the header gets its usual background.
- The line opens from the right edge once on load. Visitors who prefer reduced motion get it in the middle. Without JavaScript the scene stays split in the middle and the handle is hidden. The header then scrolls away with the coast, since nothing would give it a background.
- `.daylight` in `src/styles/daylight.css` keeps the day side light in the dark theme, as the registry's `.ink` keeps the night side dark in the light one. It repeats the light value of every token the dark theme changes. After a theme update, `tests/daylight.test.ts` names the ones to add or change.

`tests/day-night.test.ts` covers dragging, the double click, the limits and the slider.

## Product tour and interactive demo

`Demo.tsx` shows one view at a time. Its tabs are buttons that switch the view in place, leaving the address and the scroll position alone. The inbox is the initial view. A link ending in `#calendar`, `#demo` or `#video` still opens the calendar, interactive WebMail or promo film directly. The film appears only when configured for the language. Only the selected view mounts, so visitors can see the inbox without loading WebMail and leaving the film stops playback. Without JavaScript the inbox and direct links to WebMail and the film remain available.

`WebmailDemo.tsx` frames `https://webmail.abnormalhq.com/demo?lang=<page language>&theme=<light|dark>` (see `docs/webmail-demo.md` in [mail](https://github.com/abnormalhq/mail)). WebMail answers API calls inside the demo using a sample mailbox. Visitors can read, search, archive, reply and use the calendar without signing in. Nothing is sent or stored on a server. The demo updates with WebMail releases.

The frame loads lazily once the browser knows the effective theme. Changing the theme reloads it. The tour includes a link to open WebMail in a separate tab, and the loading message offers it too after ten seconds in view. Only WebMail's `/demo` allows framing, and only by `https://abnormalhq.com`, `https://www.abnormalhq.com` and the local development site at `http://localhost:4320`. `tests/demo.test.ts` covers the demo integration.

## Promo video

The film view (`#video`) uses `src/components/PromoVideo.tsx` and `VideoPlayer.tsx`. The player loads metadata, shows the poster and waits for the visitor to start playback. Its controls include play and replay, a seek slider with buffered progress, volume on larger screens, mute and fullscreen. On iOS the native video can take over fullscreen. The controls fade when idle and return on pointer movement, tap or focus. Space or K toggles playback, the horizontal arrows seek five seconds, M toggles mute and F toggles fullscreen. Sliders also support Page Up, Page Down, Home and End. The player uses native controls until ready and shows the localized fallback if loading fails. A download link and expandable transcript sit below it.

Browsers request byte ranges for playback and seeking. The static asset service returns the full file for a `Range` request, which can break playback in Safari and Chrome. `run_worker_first` in `wrangler.jsonc` routes `/video/*.mp4` through the Worker. `src/lib/range.ts` streams the requested bytes as a `206` response. The asset service serves the posters directly.

The [Remotion](https://www.remotion.dev/) project in `video/` renders a 35-second film at 1920×1080 and 30 fps for both languages and both themes. The six scenes open on the [day or night coast](coast-art.md). The Abnormal wordmark gives way to the headline and an example address check, followed by an inbox tour, four setup steps and a privacy scene explaining optional OpenPGP encryption. The closing line, links and brand return to the coast.

The film has its own theme in `video/src/theme.ts` and copy in `video/src/copy.ts`. Keep its headline, description and buttons aligned with `hero.mail` in both languages. The film offers a naming tip where the live site can show changing trial terms. Update each language's `video.transcript` with the on-screen text and run `pnpm exec vitest run tests/video.test.ts` to check it.

The background music is generated as well: `video/scripts/music.ts` writes a C major, 96 BPM loop with [Tone.js](https://tonejs.github.io/) (a pad of three detuned sawtooth voices, FM-synthesized electric piano chords, a bass with a filter envelope, an arpeggio through a ping-pong delay, a membrane-synth kick and noise-synthesized snare and hi-hat, entering in layers and resolving at the end), run through convolution reverb, compression and limiting, and rendered offline to `video/assets/music.wav` (not committed; `pnpm music` regenerates it in about 25 seconds). Tone.js is a browser library, so the script provides a Web Audio implementation with node-web-audio-api and fills in the globals it needs; the noise sources use a seeded random generator, so every run gives the same result. Remotion mixes it in with `<Audio>`; the finished film is about -17 LUFS. No third-party audio material is involved, so there are no copyright questions.

`video/` is a separate pnpm project (with its own lockfile) that is not part of the site's install: Remotion brings browser and encoder binaries that neither the site's CI nor the Cloudflare build needs, and the root `tsconfig.json` and Oxlint do not include it either; Oxfmt formats it as usual.

```sh
cd video
pnpm install
pnpm studio      # preview and debug in the browser, http://localhost:3000
pnpm music       # synthesize the background music into assets/music.wav (studio and render run it first automatically)
pnpm render      # render the MP4 (with music) and the poster for both languages and both themes into ../public/video/
pnpm typecheck
```

Commit the light films (`public/video/abnormal-{en,zh}.mp4`), dark films (`abnormal-{en,zh}-dark.mp4`) and matching `.jpg` posters. `pnpm render:posters` in `video/` regenerates just the four posters from `video/src/Poster.tsx`. The films and posters are served on the site's origin. Update `promoVideos` in `src/data/site.ts` after rendering, including `uploadDate` and the `dark` variant. The player follows the theme and keeps the playback position when it changes. The download link, Markdown and structured data use the light film.

Leaving a language's `src` empty removes its film view, Markdown entry and schema.org `VideoObject`. When configured, the structured data uses the localized name and description and the configured poster and date. The Markdown includes a link and transcript. `tests/video.test.ts` checks metadata, local files, playback defaults and transcript coverage.

When the machine has no Chrome, Remotion downloads a Chrome Headless Shell of its own; to use an installed browser, set `REMOTION_BROWSER_EXECUTABLE=/path/to/chromium` (a full Chromium rather than a headless shell also needs `--chrome-mode=chrome-for-testing` on `remotion render` and `remotion still`).

## Screenshots

The product tour shows the real WebMail inbox and calendar. On narrow screens the inbox uses its phone layout. The calendar opens at midweek and visitors can scroll horizontally to read the rest of the week. Wider screens show this phone screenshot beside the app links. The help center reuses these images through `helpScreenshot` in `src/content/help/illustrations.ts` and `DocFigure`. The `screens` copy supplies localized alternative text. `ThemedImage` loads visible screenshots lazily and gives the first preview high fetch priority. It uses `<img>` elements with `srcset` and explicit dimensions, since the Worker has no image service for `next/image`. The dark variant switches the visible picture with the theme. A frame around a scaled-down desktop screenshot takes 1.5% of its width as its corner radius, up to `--radius-panel`: WebMail draws text close to its corners, and a fixed radius would cut into it on narrow pages.

The files are `public/screens/{lang}-{inbox,calendar,phone}-{width}.webp` in the light theme and `{lang}-{inbox,calendar,phone}-dark-{width}.webp` in the dark one, each at its viewport width and twice that (1440 and 2880 for the two desktop pictures, 390 and 780 for the phone), listed once in `src/lib/screens.ts`. `tests/screens.test.ts` requires every file the page uses to exist with the width and aspect ratio its name and the layout say, and no other file to be in the folder.

They are taken from the real WebMail and kept in step with it by the [mail](https://github.com/abnormalhq/mail) repository: after every deployment that ships WebMail, its `site-screens.yml` workflow takes them from the deployed commit with `apps/webmail/e2e/site-screens.ts` (WebMail under `next dev` against its browser tests' stand-in mail server, filled with the sample mail, labels and events written there for each language, the clock held at one fixed morning) and, when any picture differs from the ones here, opens a pull request from the `mail-screens` branch with auto-merge on. The pictures come out byte for byte the same while WebMail looks the same, so only a visible change to WebMail proposes new ones. The inbox and the calendar are taken at 1440×900 at twice the density, the phone at 390×844 at three times; the stack's test domain is shown as `abnormalhq.com`.

Do not edit them here: change the sample content or the views in mail's `site-screens.ts`. To take them by hand, at the root of a checkout of mail beside this one, with Postgres up and Chinese fonts installed (mail's `docs/development.md`, "Browser tests"); the directory is absolute because the tests run in mail's `apps/webmail/e2e`:

```sh
E2E_SITE_SCREENS="$PWD/../abnormalhq/public/screens" pnpm --filter @mailhq/webmail-e2e e2e:site-screens
```
