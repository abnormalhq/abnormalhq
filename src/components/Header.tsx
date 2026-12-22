"use client";

import { columnClass } from "./site-classes";
import { Button } from "~/components/ui/button";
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
import { doppelConsole, linksFor, type Lang } from "~/data/site";
import { isCurrentEntry, isCurrentSection, localePath, publicPath, switchHref } from "~/i18n/paths";
import type { Copy } from "~/i18n/types";
import { Icon } from "./Icon";
import { ThemePicker } from "./ThemePicker";
import { IconButton } from "~/components/ui/icon-button";

const navLinkClass =
  "flex min-h-11 items-center gap-1.5 whitespace-nowrap decoration-[1.5px] underline-offset-[0.3em] hover:underline aria-[current=page]:underline";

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
  const onDoppel = isCurrentSection(normalizedPath, links.doppel);
  const primary = onDoppel ? { href: doppelConsole, label: copy.console } : { href: links.shop, label: copy.buy };
  const redeem = onDoppel ? doppelConsole : links.redeem;
  // Only the entries that are pages of their own can be current: the home page's sections are anchors on one long page.
  const nav = copy.nav.map(({ anchor, path, label }) => {
    if (onDoppel && (path === "/pricing/" || path === "/download/")) {
      return { NavLink: "a" as const, href: path === "/pricing/" ? "#plans" : "#downloads", label, current: false };
    }
    const href = localePath(lang, path ?? `/#${anchor}`);
    // Native section links fire hashchange, which also unmounts the player when leaving the video.
    return {
      NavLink: path ? Link : ("a" as const),
      href,
      label,
      current: path !== undefined && isCurrentEntry(normalizedPath, href, lang),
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

  return (
    <header
      className="fixed inset-x-0 top-0 z-header border-b border-border bg-background text-foreground"
      ref={header}
    >
      <div
        className={`${columnClass} flex h-[calc(var(--masthead-height)-1px)] items-center justify-between gap-4 text-sm/body font-[550] tracking-[-0.015em] max-sm:w-[calc(100%-1.625rem)] max-sm:gap-[0.3rem]`}
      >
        {brand}
        <nav
          className="flex items-center gap-[clamp(1rem,2vw,2rem)] whitespace-nowrap max-nav:hidden"
          aria-label={copy.navLabel}
        >
          {nav.map(({ NavLink, href, label, current }) => (
            <NavLink className={navLinkClass} href={href} aria-current={current ? "page" : undefined} key={href}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 whitespace-nowrap max-sm:gap-0">
          <a
            className={`${navLinkClass} text-sm/body max-sm:min-w-10 max-sm:justify-center`}
            href={otherPath}
            onPointerDown={refreshOtherPath}
            onClick={refreshOtherPath}
            onContextMenu={refreshOtherPath}
            onFocus={refreshOtherPath}
            hrefLang={otherHtmlLang}
            lang={otherHtmlLang}
            aria-label={langToggle.aria}
          >
            <GlobeIcon className="size-4 max-sm:hidden" aria-hidden="true" />
            {langToggle.label}
          </a>
          <ThemePicker copy={themeCopy} onOpen={closeMenu} />
          <DropdownMenu onOpenChange={(open) => open && closeMenu()}>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={`${navLinkClass} ms-[0.55rem] me-3.5 max-nav:hidden`}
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
              <DropdownMenuItem render={<a href={redeem} />} className="p-3">
                <TicketIcon />
                {copy.haveCode}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="lg" className="max-sm:hidden" render={<a href={primary.href} />}>
            {primary.label}
            <ArrowRightIcon className="size-4" aria-hidden="true" />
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
        className="fixed inset-x-0 top-(--masthead-height) bottom-0 overflow-y-auto overscroll-contain bg-background nav:hidden"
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
          <a className="flex min-h-14 items-center border-b border-border text-lead font-medium" href={redeem}>
            {copy.haveCode}
          </a>
          <Button size="lg" className="mt-8 w-full" render={<a href={primary.href} />}>
            {primary.label}
          </Button>
        </Container>
      </nav>
    </header>
  );
}
