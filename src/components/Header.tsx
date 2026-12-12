"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { ArrowRightIcon, ChevronDownIcon, GlobeIcon, MailIcon, TicketIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from "react";
import { BrandArrow } from "~/components/ui/brand-mark";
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
import { Icon } from "./Icon";
import { ThemePicker } from "./ThemePicker";
import { IconButton } from "~/components/ui/icon-button";

/** The query string of the current address; history changes outside Next.js's router (back / forward) re-render the header. */
function readSearch(): string {
  return window.location.search;
}

function subscribeToHistory(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function readAtTop() {
  return window.scrollY <= 12;
}

export function Header({
  lang,
  brand,
  copy,
  themeCopy,
  langToggle,
}: {
  lang: Lang;
  /** Brand is a server component passed in from the layout, so both languages' copy stays out of the browser bundle. */
  brand: ReactNode;
  copy: Copy["header"];
  themeCopy: Copy["theme"];
  langToggle: Copy["langToggle"];
}) {
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // The same on the server and in the browser, whether Next.js reports the English page's /en/ route or its address.
  const pathname = publicPath(usePathname());
  // Open only for the current path: Header stays mounted across client navigations, so a boolean would leave
  // inert and the scroll lock on the next page after the menu was open.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  const links = linksFor(lang);
  // An entry is a section of the home page (anchor) or a page of its own (path), such as the pricing page.
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  // Only the entries that are pages of their own can be current: the home page's sections are anchors on one long page.
  const nav = copy.nav.map(({ anchor, path, label }) => {
    const href = localePath(lang, path ?? `/#${anchor}`);
    // Native section links fire hashchange, which also unmounts the player when leaving the video.
    return {
      NavLink: path ? Link : ("a" as const),
      href,
      label,
      current: path !== undefined && isCurrentSection(normalizedPath, href),
    };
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
      if (event.target instanceof Element && (!header.current?.contains(event.target) || event.target.closest("a")))
        setMenuPath(null);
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

  // Let the landscape reach the top of the home page, then give the bar a solid reading surface.
  const atTop = useSyncExternalStore(subscribeToScroll, readAtTop, () => true);
  const overSky = atTop && !menuOpen && normalizedPath === localePath(lang, "/");

  return (
    <header className="masthead fixed inset-x-0 top-0 z-header" data-sky={overSky || undefined} ref={header}>
      <div className="masthead-row">
        {brand}
        <nav className="masthead-links max-nav:hidden" aria-label={copy.navLabel}>
          {nav.map(({ NavLink, href, label, current }) => (
            <NavLink className="masthead-link" href={href} aria-current={current ? "page" : undefined} key={href}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="masthead-tools">
          <a
            className="language-switch"
            href={otherPath}
            onPointerDown={refreshOtherPath}
            onClick={refreshOtherPath}
            onContextMenu={refreshOtherPath}
            onFocus={refreshOtherPath}
            hrefLang={otherHtmlLang}
            lang={otherHtmlLang}
            aria-label={langToggle.aria}
          >
            <GlobeIcon className="size-4" aria-hidden="true" />
            {langToggle.label}
          </a>
          <ThemePicker copy={themeCopy} onOpen={closeMenu} />
          <DropdownMenu onOpenChange={(open) => open && closeMenu()}>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="masthead-link login-menu max-nav:hidden"
                  aria-current={onAccount ? "page" : undefined}
                />
              }
            >
              {copy.login}
              <ChevronDownIcon className="size-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-72 p-2">
              <DropdownMenuItem render={<a href={links.webmail} />} className="p-3">
                <MailIcon />
                <span>
                  <strong>{copy.loginWebmail}</strong>
                  <span className="block text-muted-foreground">{copy.webmailNote}</span>
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem render={<a href={links.account} />} className="p-3">
                <UserIcon />
                <span>
                  <strong>{copy.account}</strong>
                  <span className="block text-muted-foreground">{copy.accountNote}</span>
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<a href={links.redeem} />} className="p-3">
                <TicketIcon />
                {copy.haveCode}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <a className="masthead-action max-sm:hidden" href={links.shop}>
            {copy.buy}
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </a>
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
          {nav.map(({ NavLink, href, label, current }) => (
            <NavLink
              className="flex min-h-14 items-center border-b border-border text-lead font-medium aria-[current=page]:underline aria-[current=page]:underline-offset-8"
              href={href}
              key={href}
              aria-current={current ? "page" : undefined}
            >
              {label}
            </NavLink>
          ))}
          <a
            className="flex min-h-14 items-center border-b border-border text-lead font-medium"
            href={links.account}
            aria-current={onAccount ? "page" : undefined}
          >
            {copy.account}
          </a>
          <a
            className="flex min-h-14 items-center justify-between border-b border-border text-lead font-medium"
            href={links.webmail}
          >
            {copy.loginWebmail} <BrandArrow className="size-3.5 text-muted-foreground" />
          </a>
          <a className="flex min-h-14 items-center border-b border-border text-lead font-medium" href={links.redeem}>
            {copy.haveCode}
          </a>
          <a href={links.shop} className="post-button mt-8 w-full">
            {copy.buy}
          </a>
        </Container>
      </nav>
    </header>
  );
}
