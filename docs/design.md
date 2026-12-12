# Design and styling

## Visual design

The home page opens on a pixel-art coastline. The red mailbox, lighthouse and clouds belong to the [day and night backgrounds](coast-art.md) in `public/coast/`. The flying envelope (`FlyingLetter` from `@abnormal/coast-art`), heading, links and navigation sit above that artwork. Keep the center of the sky clear for both languages.

On the rest of the site, navy text sits on warm white paper with pale blue sections. Yellow highlights the main action. Inner pages use `PageHeader` for the title, lead, optional breadcrumb and controls. The storefront uses `ShopHero`. Both can include a decorative `PostageStamp` with a letter, coin, lighthouse, lock, desktop or terminal. These small SVG drawings keep their own colors in both themes.

- The brand mark is the registry's BrandMark: nine ink squares on a yellow square, three by three, with the top right one stepped out of line; its colors are fixed and do not follow the theme. `src/app/icon.svg` is the same drawing on a round tile, redrawn on a 32px grid so it lands on whole pixels in a tab, and the 16 and 32px frames of `favicon.ico` are snapped to whole pixels the same way.
- Manrope carries body text, Bricolage Grotesque the display headings and wordmark, and IBM Plex Mono the code. The Latin subsets (OFL) are served from `public/fonts/`. `SiteLayout` preloads Manrope and Bricolage Grotesque. Chinese text uses PingFang SC where available and the self-hosted Noto Sans SC, split by Unicode range.

## Appearance themes

The navigation bar offers "System", "Light" and "Dark", with System marked 「默认」/"Default". A first visit follows the system appearance (`<ThemeScript />` in `SiteLayout`, whose default is the system); a manual Light or Dark choice is saved in the current browser's `localStorage` (`abnormal-theme`), and choosing System, the default, clears that preference. The choice syncs across tabs automatically, and switching still works temporarily when the browser blocks storage.

`ThemeScript` runs in the head before hydration. It sets the effective theme on `<html data-theme>`, the color scheme and the browser's theme color. The CSS also follows the system when no explicit preference is present. `--coast-image` and `--coast-portrait` switch together with the palette. Use the theme menu to check both scenes and the readability of text over them.

## Components and styling

`src/styles/global.css` loads the registry theme, fonts and site styles. It also defines the Tailwind breakpoints in rem, the base rules and storefront animations. Keep breakpoints in the same unit so Tailwind can sort them.

| File in `src/styles/` | Responsibility                                                                       |
| --------------------- | ------------------------------------------------------------------------------------ |
| `coast.css`           | Landscape, display face, content width, shared buttons and links, header and footer  |
| `home.css`            | Coast layout, product tour, feature sections, plans and FAQ                          |
| `pages.css`           | Inner pages, article navigation, help search, price calculator and comparison tables |
| `storefront.css`      | Shop, account, order, renewal, redemption and guide layouts                          |

Use the shared `@abnormal/theme` tokens such as `--text`, `--bg`, `--card`, `--sky-soft` and `--highlight` in CSS and their mapped Tailwind utilities in components. `--masthead-height` keeps content and anchor targets clear of the fixed header. `--gutter` controls the margins of `.coast-wrap`.

`pnpm lint` checks classes and inline styles with `abnormal/no-hardcoded-classes` and CSS declarations with `abnormal/no-hardcoded-css` from `eslint/eslint-plugin-abnormal.mjs`. For a required fixed value, such as the white background of a QR code, document the reason in an `abnormal-allow:` comment on that line or the preceding one.

The files in `src/components/ui/`, `src/styles/abnormal.css`, `src/styles/abnormal-fonts.css` and `src/lib/utils.ts` are installed from the registry. **Do not edit them directly.** Change the [ui repository](https://github.com/abnormalhq/ui), publish and reinstall. The registry address lives in `components.json`. To update the button, run

```sh
pnpm dlx shadcn@latest add @abnormal/button --overwrite
```

## Accessibility

Keep the skip link to `#main`, visible keyboard focus, descriptive image alternatives and the active link's `aria-current` state. Feature lists and compact tables of contents use native `<details>`. Test menus and dialogs with the keyboard, including Escape and focus restoration. Check both languages with reduced motion and at narrow widths.
