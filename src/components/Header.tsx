"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { BrandArrow } from "~/components/ui/brand-mark";
import { Button } from "~/components/ui/button";
import { Container } from "~/components/ui/container";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { linksFor, type Lang } from "~/data/site";
import { isCurrentSection, localePath, publicPath, switchHref } from "~/i18n/paths";
import type { Copy } from "~/i18n/types";
import { cn } from "~/lib/utils";
import { Icon } from "./Icon";
import { ThemePicker } from "./ThemePicker";
import { LabelTooltip } from "~/components/ui/tooltip";
import { IconButton } from "~/components/ui/icon-button";

/** Each language's own name in the bar's toggle, the same on every page. */
const langNames: Record<Lang, string> = { en: "EN", zh: "中" };

/** The query string of the current address; history changes outside Next.js's router (back / forward) re-render the header. */
function readSearch(): string {
  return window.location.search;
}

function subscribeToHistory(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

export function Header({
  lang,
  brand,
  copy,
  themeCopy,
  langToggle,
  mega,
  megaCard,
}: {
  lang: Lang;
  /** Brand is a server component passed in from the layout, so both languages' copy stays out of the browser bundle. */
  brand: ReactNode;
  copy: Copy["header"];
  themeCopy: Copy["theme"];
  langToggle: Copy["langToggle"];
  /**
   * The columns of links in the "Mail" word's panel, five links at most to a column; `note` says in a few words what a
   * link is for where two look alike (the buyer account beside Abnormal Mail).
   */
  mega: { columns: readonly { title: string; links: readonly { href: string; label: string; note?: string }[] }[] };
  /** The picture card at the end of the panel, rendered on the server (a screenshot of WebMail). */
  megaCard: ReactNode;
}) {
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // The same on the server and in the browser, whether Next.js reports the English page's /en/ route or its address.
  const pathname = publicPath(usePathname());
  // Open only for the current path: Header stays mounted across client navigations (brand Link), so a boolean would leave
  // inert and the scroll lock on the next page after the menu was open.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  const links = linksFor(lang);
  // An entry is a section of the home page (anchor) or a page of its own (path), such as the pricing page.
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  // Only the entries that are pages of their own can be current: the home page's sections are anchors on one long page.
  // Read before the nav's own `mega` flag shadows the prop below.
  const megaColumns = mega.columns;
  const nav = copy.nav.map(({ anchor, path, label, mega }) => {
    const href = localePath(lang, path ?? `/#${anchor}`);
    return { href, label, mega, current: path !== undefined && isCurrentSection(normalizedPath, href) };
  });
  // "My account" is a link of its own rather than a nav entry, and is marked the same way on the account page.
  const onAccount = isCurrentSection(normalizedPath, localePath(lang, "/shop/account/"));
  const other = lang === "zh" ? "en" : "zh";
  const otherHtmlLang = other === "en" ? "en" : "zh-CN";
  // With ?lang=: the Worker stores the choice in the cookie shared by the three sites, so shared links open in this language from then on (src/lib/lang.ts).
  // The storefront's order, renewal and account pages carry their query string (order number, tokens) across; see switchHref.
  // Prerendering has no query string; after hydration the link carries it, so opening it in a new tab keeps it too.
  const search = useSyncExternalStore(subscribeToHistory, readSearch, () => "");
  const otherPath = switchHref(normalizedPath, other, search);
  // Client-side changes of the query string on the same page do not re-render the header; read it afresh right before the link is used.
  const refreshOtherPath = (event: SyntheticEvent<HTMLAnchorElement>) => {
    event.currentTarget.href = switchHref(normalizedPath, other, window.location.search);
  };

  // Escape closes the open menu and gives the focus back to its button, wherever the focus is.
  useHotkey(
    "Escape",
    () => {
      setMenuPath(null);
      toggle.current?.focus();
    },
    { enabled: menuOpen, ignoreInputs: false, preventDefault: false, stopPropagation: false },
  );

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuPath(null);
    };
    // Account and Log in leave the bar below the nav breakpoint; the menu stays until then.
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWideChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuPath(null);
    };
    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("click", onClick);
    wide.addEventListener("change", onWideChange);
    return () => {
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("click", onClick);
      wide.removeEventListener("change", onWideChange);
    };
  }, [menuOpen]);

  // The mega panel of the one word that has it ("Mail"): it opens 150ms after the pointer rests on the word, so a pointer
  // crossing the bar does not flash it, and closes 120ms after the pointer leaves the word and the panel. From the keyboard
  // the word is a disclosure button: Tab passes it by, Enter or Space opens the panel, and the panel's links follow it in
  // the Tab order. Focus leaving the item, a click outside it or Escape closes it.
  const [megaOpen, setMegaOpen] = useState(false);
  const megaTimer = useRef<number | undefined>(undefined);
  const openMegaSoon = () => {
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMegaOpen(true), 150);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(megaTimer.current);
    megaTimer.current = window.setTimeout(() => setMegaOpen(false), 120);
  };
  useEffect(() => () => window.clearTimeout(megaTimer.current), []);
  // Escape closes the panel too, giving the focus back to "Mail" when it was inside.
  const megaItem = useRef<HTMLDivElement>(null);
  const megaTrigger = useRef<HTMLButtonElement>(null);
  useHotkey(
    "Escape",
    () => {
      window.clearTimeout(megaTimer.current);
      setMegaOpen(false);
      if (megaItem.current?.contains(document.activeElement)) megaTrigger.current?.focus();
    },
    { enabled: megaOpen, ignoreInputs: false, preventDefault: false, stopPropagation: false },
  );
  useEffect(() => {
    if (!megaOpen) return;
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !megaItem.current?.contains(event.target)) setMegaOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [megaOpen]);
  // A new page closes the panel: compared during render, the React way to reset state when a value changes.
  const [megaPath, setMegaPath] = useState(pathname);
  if (megaPath !== pathname) {
    setMegaPath(pathname);
    setMegaOpen(false);
  }

  // The bar's words: 13px, with a hairline that draws itself under the hovered or current one (editorial.css).
  const navLinkClassName = "j-nav-link";

  return (
    // One fixed, opaque bar with a hairline under it, the same at every scroll depth: no blur, no transparency, no shrink.
    <header className="j-nav fixed inset-x-0 top-0 z-header" ref={header}>
      <div className="j-col j-nav-inner max-phone:gap-1 max-md:gap-3">
        <div className="j-nav-left">
          {brand}
          <nav className="j-nav-links max-nav:hidden" aria-label={copy.navLabel}>
            {nav.map(({ href, label, mega, current }) =>
              mega ? (
                <div
                  ref={megaItem}
                  className="static"
                  key={href}
                  onPointerEnter={(event) => event.pointerType === "mouse" && openMegaSoon()}
                  onPointerLeave={(event) => event.pointerType === "mouse" && closeMegaSoon()}
                  // Tab into the open panel cancels a close the pointer leaving scheduled, without opening a closed one.
                  onFocus={() => window.clearTimeout(megaTimer.current)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setMegaOpen(false);
                  }}
                >
                  {/* Without script the disclosure cannot open: the plain link to the Mail section takes its place. */}
                  <noscript>
                    <a href={href} className={navLinkClassName}>
                      {label}
                    </a>
                  </noscript>
                  <button
                    ref={megaTrigger}
                    type="button"
                    className={cn(navLinkClassName, "[@media(scripting:none)]:hidden")}
                    aria-expanded={megaOpen}
                    aria-controls="nav-mega"
                    onClick={(event) => {
                      window.clearTimeout(megaTimer.current);
                      // A mouse has usually opened it already by resting on it, so its click keeps it open; a key or a
                      // tap toggles it.
                      const mouse = (event.nativeEvent as PointerEvent).pointerType === "mouse";
                      setMegaOpen((open) => mouse || !open);
                    }}
                  >
                    {label}
                    <ChevronDownIcon
                      className={cn(
                        "size-3 text-muted-foreground transition-transform duration-200",
                        megaOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {/* The panel: one flat surface under the bar, its columns on the page's lines, and one picture card. */}
                  <div
                    id="nav-mega"
                    className={cn(
                      "absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain border-b border-border bg-background shadow-sheet transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                      megaOpen
                        ? "visible translate-y-0 opacity-100"
                        : "invisible -translate-y-1.5 opacity-0 duration-[120ms]",
                    )}
                  >
                    <div className="j-col grid grid-cols-12 gap-6 py-10">
                      {megaColumns.map((column) => (
                        <div className="col-span-2" key={column.title}>
                          <p className="text-label font-medium text-muted-foreground">{column.title}</p>
                          <ul className="mt-4 grid gap-1">
                            {column.links.map((link) => (
                              <li key={link.label}>
                                <a
                                  className="link-draw inline-block bg-none py-1.5 text-md text-foreground/85 hover:text-foreground"
                                  href={link.href}
                                  onClick={() => setMegaOpen(false)}
                                >
                                  {link.label}
                                </a>
                                {link.note && <p className="pb-1.5 text-sm text-muted-foreground">{link.note}</p>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {megaCard}
                    </div>
                  </div>
                </div>
              ) : (
                <Link className={navLinkClassName} href={href} aria-current={current ? "page" : undefined} key={href}>
                  {label}
                </Link>
              ),
            )}
          </nav>
        </div>
        <div className="j-nav-right max-phone:-mr-2 max-phone:gap-1 max-md:gap-2">
          {/* Phones show only the other language. Each language has its own root layout,
              so switching is a full page load anyway, and it has to pass through the Worker to write the cookie; no need
              for next/link. */}
          <span className="j-lang-toggle">
            {(["en", "zh"] as const).map((code, index) => (
              <Fragment key={code}>
                {index > 0 && (
                  <span className="max-phone:hidden" aria-hidden="true">
                    /
                  </span>
                )}
                {code === lang ? (
                  <span className="j-lang-opt j-active max-phone:hidden" lang={code === "zh" ? "zh-CN" : "en"}>
                    {langNames[code]}
                  </span>
                ) : (
                  <LabelTooltip label={langToggle.aria} describe={false}>
                    <a
                      className="j-lang-opt max-phone:grid max-phone:size-11 max-phone:place-items-center"
                      href={otherPath}
                      onPointerDown={refreshOtherPath}
                      onClick={refreshOtherPath}
                      onContextMenu={refreshOtherPath}
                      onFocus={refreshOtherPath}
                      hrefLang={otherHtmlLang}
                      lang={otherHtmlLang}
                      aria-label={langToggle.aria}
                    >
                      {langToggle.label}
                    </a>
                  </LabelTooltip>
                )}
              </Fragment>
            ))}
          </span>
          <ThemePicker copy={themeCopy} onOpen={closeMenu} className="pointer-coarse:size-11" />
          {/* Account, WebMail and redeem share one plain word: the second action an app with accounts has. */}
          <DropdownMenu onOpenChange={(open) => open && closeMenu()}>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={cn(navLinkClassName, "max-nav:hidden")}
                  aria-current={onAccount ? "page" : undefined}
                />
              }
            >
              {copy.login}
              <ChevronDownIcon className="size-3 text-muted-foreground" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuItem render={<a href={links.account} className="justify-between" />}>
                {copy.account}
                <Icon name="arrow" className="size-3.5 text-muted-foreground" />
              </DropdownMenuItem>
              <DropdownMenuItem render={<a href={links.webmail} className="justify-between" />}>
                {copy.loginWebmail}
                <BrandArrow className="size-3 text-muted-foreground" />
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<a href={links.redeem} className="justify-between" />}>
                {copy.haveCode}
                <Icon name="arrow" className="size-3.5 text-muted-foreground" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {/* The one filled button of the bar: the registry's ink primary. The highlighter is kept for the hero's own action, so a
              first screen never shows two yellow buttons. */}
          <Button size="lg" className="max-sm:hidden" render={<a href={links.shop} />}>
            {copy.buy}
          </Button>
          <IconButton
            variant="ghost"
            className="hidden size-11 max-nav:inline-flex"
            type="button"
            ref={toggle}
            label={menuOpen ? copy.closeMenu : copy.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuPath((path) => (path === pathname ? null : pathname))}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </IconButton>
        </div>
      </div>
      {/* Below the desktop bar the menu is a full screen under the header: 56px rows, closed by any tap on a row. */}
      <nav
        className="fixed inset-x-0 top-14 bottom-0 overflow-y-auto overscroll-contain bg-background sm:top-19.75 nav:hidden"
        id="mobile-nav"
        aria-label={copy.mobileNavLabel}
        hidden={!menuOpen}
      >
        <Container className="flex flex-col pt-4 pb-[calc(--spacing(8)+env(safe-area-inset-bottom))]">
          {nav.map(({ href, label, current }) => (
            <Link
              className="flex min-h-14 items-center border-b border-border text-lead font-medium aria-[current=page]:underline aria-[current=page]:underline-offset-8"
              href={href}
              key={href}
              onClick={closeMenu}
              aria-current={current ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
          <a
            className="flex min-h-14 items-center border-b border-border text-lead font-medium"
            href={links.account}
            onClick={closeMenu}
            aria-current={onAccount ? "page" : undefined}
          >
            {copy.account}
          </a>
          <a
            className="flex min-h-14 items-center justify-between border-b border-border text-lead font-medium"
            href={links.webmail}
            onClick={closeMenu}
          >
            {copy.loginWebmail} <BrandArrow className="size-3.5 text-muted-foreground" />
          </a>
          <a
            className="flex min-h-14 items-center border-b border-border text-lead font-medium"
            href={links.redeem}
            onClick={closeMenu}
          >
            {copy.haveCode}
          </a>
          <Button size="cta" className="mt-8 w-full" render={<a href={links.shop} onClick={closeMenu} />}>
            {copy.buy}
          </Button>
        </Container>
      </nav>
    </header>
  );
}
