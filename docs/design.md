# Design and styling

## Visual design

The visuals are unified with [mailhq](https://github.com/abnormalhq/mail), using the abnormal brand (direction A): ink on warm gray paper, with the dark theme being the ink itself; the primary color is the ink, and highlight yellow is the only chromatic brand color. Body text and headings are Manrope (the editorial look the registry took from this site), the wordmark Bricolage Grotesque, code IBM Plex Mono, laid over a Resend-style structure: 1px hairline dividers, unfilled panels, no shadows.

- Tokens (colors, radii, focus color) live in the registry's `@abnormal/theme`, installed into `src/styles/abnormal.css`; to change colors, change the ui repository. Tailwind utilities use the mapped names `text-foreground`, `text-muted-foreground`, `text-brand` and so on. `eslint/eslint-plugin-abnormal.mjs` (the registry's `@abnormal/eslint-plugin`) rejects hand-picked values in classes, JSX style objects and CSS: palette and literal colors, arbitrary font sizes, whole-pixel spacing, Tailwind's own radii and shadows, numeric layers and named letter spacing; each message names the theme token to use. A value that has to stay (a QR code's white, the film's paper backdrop, a drawing's glyphs) takes a comment containing `abnormal-allow:` that says why.
- The brand color is the ink and is used only on primary buttons: `#141412` with white text in light mode (18.4:1), `#f0f0ea` with ink text in dark mode (16.1:1). Check icons and link hovers use ink or gray.
- The site follows the system theme by default; its design leads with the dark theme (direction B, "ink stage"): the product leads on the ink, and the one action a screen leads with (buy a mailbox, in the header, the hero and the closing) is the registry Button's `highlight` variant, yellow with ink text in both themes. Everything else keeps the tokens above, so the light theme is the same page on paper.
- Highlight yellow `--highlight` (`#ffe14d`) is the only chromatic color and marks "current, selected, new, showcase": the brand mark, selected text, the step numbers in the activation process (a band of yellow as if drawn with a marker), the yellow card in the hero illustration, the icon tiles of the recommended entry and featured plan, and the inquiry dialog's title icon. Text on yellow is always ink; yellow text never appears on a light background.
- `--highlight-muted` (light `#fff4bf`, dark `#34311b`) is the soft pale yellow surface, reserved for selected or current rows and hint blocks; body text on it is 16.6:1 / 11.5:1, secondary text 6.1:1 / 5.3:1.
- `--signal` (ink in light mode, highlight yellow in dark mode) is for small indicators: the full stop at the end of headings, the period in the `abnormal.` wordmark, unread dots and the section numbers on legal pages. Yellow is too faint on a light background, so these small marks are ink in light mode.
- Radii are tightened to echo the square logo: badges 4px, buttons and controls 6px, small panels 8px, cards and dialogs 12px. Buttons scale to 0.98 when pressed; hover only changes the fill or outline, with no lift and no shadow.
- Controls follow mailhq: a translucent `control` fill and a thin `input` outline; the outline darkens on hover and focus, and keyboard focus is a 2px gray outline. Only floating layers (theme menu, inquiry dialog) use `--popover-bg` and the popover shadow.
- The brand mark is the registry's BrandMark: nine ink squares on a highlight-yellow square, three by three, with the top right one stepped out of line; its colors are fixed and do not follow the theme. `src/app/icon.svg` is the same drawing on a round tile, redrawn on a 32px grid so it lands on whole pixels in a tab, and the 16 and 32px frames of `favicon.ico` are snapped to whole pixels the same way.
- Manrope (text), Bricolage Grotesque (wordmark) and IBM Plex Mono (code) (Latin subsets, OFL) are self-hosted in `public/fonts/`, the same files as mailhq, and the page head preloads Manrope and Bricolage Grotesque; Chinese glyphs fall back to system fonts such as PingFang and Microsoft YaHei, without contacting Google Fonts.

## Appearance themes

The navigation bar offers "System", "Light" and "Dark", with System marked 「默认」/"Default". A first visit follows the system appearance (`<ThemeScript />` in `SiteLayout`, whose default is the system); a manual Light or Dark choice is saved in the current browser's `localStorage` (`abnormal-theme`), and choosing System, the default, clears that preference. The choice syncs across tabs automatically, and switching still works temporarily when the browser blocks storage.

The theme initialization script runs synchronously in the page head and sets the actual theme early, so a refresh does not flash the wrong colors. Global colors are maintained in `src/styles/global.css`, one set of tokens each for light and dark, hung on `<html data-theme>`; when the script has not run, colors follow the system preference. `<meta name="theme-color">` switches with the effective theme (`#f7f7f4` / `#141412`).

## Components and styling

The site writes no CSS Modules; all styling is in `className`. The boundary between the two kinds of files:

- `src/components/ui/`, `src/styles/abnormal.css`, `src/styles/abnormal-fonts.css`, `src/lib/utils.ts`: copies installed from the registry, **do not edit directly**. To change them, change the [ui repository](https://github.com/abnormalhq/ui), publish, and reinstall, so all three sites stay consistent.
- `src/components/*.tsx`: the site's own page sections, which compose registry components and copy. Every inner page (pricing, help, download, security, the Claude connector, the help articles and legal pages) opens with `PageHeader`: the h1 on the registry's `PageTitle` scale (no label above it; the home page's sections open the same way, through `SectionIntro`), the `PageLead` and what sits right under it, on a band ruled off from the content; the storefront's headers use the same title and lead. The help center's index lists its topics as a bento wall, a topic with more than three articles spanning two columns.
- `src/styles/global.css`: only the site's own breakpoints and global rules. Breakpoints are all in rem, because Tailwind can only sort breakpoints that share a unit.

The registry address is in `components.json`. To add or update a component:

```sh
pnpm dlx shadcn@latest add @abnormal/button --overwrite
```
