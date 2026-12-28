# Design and styling

## Visual design

The home page opens on a pixel-art coast split between day and night: the studio's mailbox by day, the personal browser by night, with a line that visitors move ([Day and night](home-page.md#day-and-night)). The Mail page opens on the same coast by day and the Doppel page by night, and it closes every page above the footer. Below the first screen the pages stay quiet: large titles, product pictures and plain backgrounds. The Mail section includes a preview of the inbox. Its toolbar switches between the inbox, calendar, live demo and film. Narrower screens show the mobile inbox. The Mail page adds the features, privacy and app links, which larger screens pair with the phone screenshot.

The site uses the same ink actions, indigo links, quiet surfaces and thin dividers as the other Abnormal products. The yellow mark identifies the brand in either theme. Use `PageHeader` for page titles, optional breadcrumbs and actions, and `ShopHero` in the storefront. Keep forms and controls in place during hover, submission and completion.

- The brand mark is the registry's BrandMark: nine ink squares on a yellow square, three by three, with the top right one stepped out of line; its colors are fixed and do not follow the theme. `src/app/icon.svg` is the same drawing on a round tile, redrawn on a 32px grid so it lands on whole pixels in a tab, and the 16 and 32px frames of `favicon.ico` are snapped to whole pixels the same way.
- Use Manrope for body text and page titles, Bricolage Grotesque for the wordmark and prices, and IBM Plex Mono for code. The Latin subsets (OFL) are served from `public/fonts/`. `SiteLayout` preloads Manrope and Bricolage Grotesque. Chinese text uses PingFang SC where available and the self-hosted Noto Sans SC, split by Unicode range.

## Appearance themes

The navigation bar offers "System", "Light" and "Dark", with System marked 「默认」/"Default". A first visit follows the system appearance (`<ThemeScript />` in `SiteLayout`, whose default is the system); a manual Light or Dark choice is saved in the current browser's `localStorage` (`abnormal-theme`), and choosing System, the default, clears that preference. The choice syncs across tabs automatically, and switching still works temporarily when the browser blocks storage.

`ThemeScript` runs in the head before hydration. It sets the effective theme on `<html data-theme>`, the color scheme and the browser's theme color. The CSS also follows the system when no explicit preference is present. Use the theme menu to check the inbox, calendar and phone screenshots against both palettes.

## Components and styling

Use Tailwind utilities in each component. `src/components/site-classes.ts` shares layout and typography across the home page and navigation. Storefront components share their classes in `src/storefront/components/ShopParts.tsx`.

`src/styles/global.css` loads Tailwind, the registry theme and the fonts. It applies shared styles to page headings, rendered prose and registry slots with `@apply`. Keep breakpoints in rem so Tailwind can sort them. `--masthead-height` keeps content and anchor targets clear of the fixed header. `--gutter` aligns the navigation, page content and footer.

Use the registry's semantic colors. In a `bg-card` table, give sticky row labels `bg-table-surface` so horizontal scrolling hides the cells underneath and the pinned column matches the card in both themes.

`pnpm lint` checks classes and inline styles with `abnormal/no-hardcoded-classes` and CSS declarations with `abnormal/no-hardcoded-css` from `eslint/eslint-plugin-abnormal.mjs`. For a required fixed value, such as the white background of a QR code, document the reason in an `abnormal-allow:` comment on that line or the preceding one.

The files in `src/components/ui/`, `src/styles/abnormal.css`, `src/styles/abnormal-fonts.css` and `src/lib/utils.ts` are installed from the registry. **Do not edit them directly.** Change the [ui repository](https://github.com/abnormalhq/ui), publish and reinstall. The registry address lives in `components.json`. To update the button, run

```sh
pnpm dlx shadcn@latest add @abnormal/button --overwrite
```

## Accessibility

Keep the skip link to `#main`, visible keyboard focus, descriptive image alternatives and the active link's `aria-current` state. Feature lists and compact tables of contents use native `<details>`. Test menus and dialogs with the keyboard, including Escape and focus restoration. Check both languages with reduced motion and at narrow widths.
