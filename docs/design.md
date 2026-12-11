# Design and styling

## Visual design

The visuals are unified with [mailhq](https://github.com/abnormalhq/mail), using the abnormal brand: ink `#111111` on warm paper `#f9f8f5`, with the dark theme being the ink itself (`#141412`, text `#f0f0ea`); the primary color is the ink, and highlighter yellow is the only loud color. Text is Manrope (Chinese falls back to PingFang and the self-hosted Noto Sans SC), display lines are set in the same sans, the wordmark is Bricolage Grotesque and code IBM Plex Mono, laid over a Resend-style structure: 1px hairline dividers, flat panels and no decorative shadows.

- Tokens (colors, radii, focus color, type scale) live in the registry's `@abnormal/theme`, installed into `src/styles/abnormal.css`; to change colors, change the ui repository. Tailwind utilities use the mapped names `text-foreground`, `text-muted-foreground`, `bg-highlight` and so on. `eslint/eslint-plugin-abnormal.mjs` (the registry's `@abnormal/eslint-plugin`) rejects hand-picked values in classes, JSX style objects and CSS: palette and literal colors, arbitrary font sizes, whole-pixel spacing, Tailwind's own radii and shadows, numeric layers and named letter spacing; each message names the theme token to use. A value that has to stay (a QR code's white, the film's paper backdrop, a drawing's glyphs) takes a comment containing `abnormal-allow:` that says why.
- The home page, the header and the footer are drawn by `src/styles/editorial.css` (classes starting `j-`). Its `--j-*` color names point at the theme's tokens (`--j-paper` is `--bg`, `--j-ink` is `--text`, `--j-muted` and `--j-label` are `--text-secondary`, `--j-yellow` is `--highlight`, `--j-free` and `--j-taken` are `--success` and `--destructive`), so those pages are the same paper, ink and yellow as the rest of the site in both themes. The only values it keeps are the ink chapters' text (the `.ink` shell's, fixed because a chapter is ink in both themes) and the drawn devices (phone body, window chrome). Readable text there is at least the theme's 14px step, meta text its 12px step, and secondary text is the theme's gray (5.4:1 on the paper, 7.5:1 on the dark page).
- The brand color is the ink and is the primary button: `#111111` with white text in light mode (18.9:1), `#f0f0ea` with ink text in dark mode (16.1:1). The header's "Buy a mailbox" is this primary button.
- Buttons are the registry Button. The hero's actions use its landing-page size (`cta`: 44px, a 16px label): "Buy a mailbox" in the `highlight` variant (yellow with ink text in both themes) and "Try the demo" in `outline`. The few buttons editorial.css draws itself (`j-pill`: the home plans, the address check's "Get this address", notices) copy the same size, radius and three fills.
- Highlight yellow `--highlight` (`#ffe14d`) marks "current, selected, new, showcase", and one screen has one yellow button: the hero's buy action, and on the home plans only the featured (first) plan's button; the other plans choose with the outline button. Yellow also marks the step numbers in the activation process (a band as if drawn with a marker), the icon tiles of the recommended entry and featured plan, and the inquiry dialog's title icon. Text on yellow is always ink; yellow text never appears on a light background. The brand mark is the same yellow (`#ffe14d`, fixed in the registry's BrandMark so it stays put whatever the theme does).
- `--highlight-muted` (light `#fbf0c0`, dark `#34311b`) is the soft pale yellow surface, reserved for selected or current rows and hint blocks.
- `--signal` (ink in light mode, highlight yellow in dark mode) is for small indicators: the full stop at the end of headings, the period in the `abnormal.` wordmark, unread dots and the section numbers on legal pages. Yellow is too faint on a light background, so these small marks are ink in light mode.
- Radii follow the theme: badges 4px, controls 8px, buttons a full pill, panels and dialogs 12px, tiles 20px. Buttons sink a pixel and scale to 0.985 when pressed; hover only changes the fill or outline, with no shadow.
- Controls follow mailhq: a translucent `control` fill and a thin `input` outline; the outline darkens on hover. Keyboard focus is the theme's 2px indigo outline (`--focus`, 7.1:1 on the paper), the home page's address field included. A placeholder is an example, not a value: it is the secondary gray and starts with "e.g." / 「例如」, while the fixed `@domain` beside it stays ink. Only floating layers (theme menu, inquiry dialog) use `--popover-bg` and the popover shadow.
- Arrows: → is a link within the site, ↗ a link that leaves it (WebMail, the downloads host, a mail app through `mailto:`, a new tab), and a file the site serves downloads under the download icon. A button that opens a dialog on the page carries no arrow.
- Touch: where the pointer is coarse, the header's language link and theme button take a 44px hit area (the language link keeps its look and takes a 44px square centered on the word). The registry Button's own minimum on touch screens belongs to the ui repository.
- The brand mark is the registry's BrandMark: nine ink squares on a yellow square, three by three, with the top right one stepped out of line; its colors are fixed and do not follow the theme. `src/app/icon.svg` is the same drawing on a round tile, redrawn on a 32px grid so it lands on whole pixels in a tab, and the 16 and 32px frames of `favicon.ico` are snapped to whole pixels the same way.
- Manrope (text), Bricolage Grotesque (wordmark) and IBM Plex Mono (code) (Latin subsets, OFL) are self-hosted in `public/fonts/`, the same files as mailhq, and the page head preloads Manrope and Bricolage Grotesque; Chinese glyphs fall back to system fonts such as PingFang and Microsoft YaHei, then the self-hosted Noto Sans SC, without contacting Google Fonts.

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

## Accessibility

The site uses native `<dialog>` and `<details>`, with keyboard operation, Esc to close, focus restoration and the reduced motion preference.
