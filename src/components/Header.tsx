"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type SyntheticEvent } from "react";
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
import { isCurrentSection, localePath, switchHref } from "~/i18n/paths";
import type { Copy } from "~/i18n/types";
import { cn } from "~/lib/utils";
import { Icon } from "./Icon";
import { ThemePicker } from "./ThemePicker";
import { LabelTooltip } from "~/components/ui/tooltip";
import { IconButton } from "~/components/ui/icon-button";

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
  const pathname = usePathname();
  // Open only for the current path: Header stays mounted across client navigations (brand Link), so a boolean would leave
  // inert and the scroll lock on the next page after the menu was open.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);

  const links = linksFor(lang);
  // An entry is a section of the home page (anchor) or a page of its own (path), such as the pricing page.
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  // Only the entries that are pages of their own can be current: the home page's sections are anchors on one long page.
  const nav = copy.nav.map(({ anchor, path, label, wide }) => {
    const href = localePath(lang, path ?? `/#${anchor}`);
    return { href, label, wide, current: path !== undefined && isCurrentSection(normalizedPath, href) };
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

  return (
    // Translucent over the page as it scrolls under the bar; the mobile menu below keeps the solid page color.
    <header className="sticky top-0 z-header border-b border-border bg-background/85 backdrop-blur-md" ref={header}>
      <Container className="flex min-h-16 items-center justify-between gap-6 max-md:gap-3">
        {brand}
        <nav className="mr-auto ml-6 flex items-center gap-1 max-nav:ml-2 max-md:hidden" aria-label={copy.navLabel}>
          {nav.map(({ href, label, wide, current }) => (
            <Button
              asChild
              variant="ghost"
              className={cn(
                // The page being viewed keeps the fill a ghost button shows on hover, so the bar says where the visitor is.
                "border-0 px-2.5 font-normal max-nav:px-2 aria-[current=page]:bg-control aria-[current=page]:text-foreground",
                wide === "card" && "max-card:hidden",
                wide === "bar" && "max-bar:hidden",
              )}
              key={href}
            >
              <Link href={href} aria-current={current ? "page" : undefined}>
                {label}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {/* Each language has its own root layout, so switching is a full page load anyway, and it has to pass through the Worker to write the cookie; no need for next/link. */}
          <LabelTooltip label={langToggle.aria} describe={false}>
            <Button asChild variant="ghost" className="min-w-8 border-0 px-1.5 text-sm">
              <a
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
            </Button>
          </LabelTooltip>
          <ThemePicker copy={themeCopy} onOpen={closeMenu} />
          <span className="mx-2 h-4 w-px bg-border max-md:hidden" aria-hidden="true"></span>
          {/* Account, WebMail and redeem share one quiet menu on desktop so the bar keeps magazine breathing room. */}
          <DropdownMenu onOpenChange={(open) => open && closeMenu()}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="mr-1 border-0 px-2.5 font-normal max-nav:hidden aria-[current=page]:bg-control aria-[current=page]:text-foreground"
                aria-current={onAccount ? "page" : undefined}
              >
                {copy.login}
                <ChevronDownIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuItem asChild>
                <a href={links.account} className="justify-between">
                  {copy.account}
                  <Icon name="arrow" className="size-3.5 text-muted-foreground" />
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href={links.webmail} className="justify-between">
                  {copy.loginWebmail}
                  <BrandArrow className="size-3 text-muted-foreground" />
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <a href={links.redeem} className="justify-between">
                  {copy.haveCode}
                  <Icon name="arrow" className="size-3.5 text-muted-foreground" />
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {/* Ink on paper (or paper on ink in dark mode); internal storefront flow uses a plain arrow rather than external up-right. */}
          <Button asChild className="max-md:hidden">
            <a href={links.shop}>
              {copy.buy} <Icon name="arrow" className="size-3.5" />
            </a>
          </Button>
          <IconButton
            variant="ghost"
            size="icon"
            className="hidden max-nav:inline-flex"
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
      </Container>
      <nav
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem-1px)] overflow-y-auto overscroll-contain border-b border-border bg-background nav:hidden"
        id="mobile-nav"
        aria-label={copy.mobileNavLabel}
        hidden={!menuOpen}
      >
        <Container className="flex flex-col pt-2 pb-5">
          {nav.map(({ href, label, current }, index) => (
            <Link
              className="flex min-h-13 items-center gap-3.5 border-b border-border text-md/body aria-[current=page]:font-semibold"
              href={href}
              key={href}
              onClick={closeMenu}
              aria-current={current ? "page" : undefined}
            >
              <span className="text-xs/body text-muted-foreground">0{index + 1}</span>
              {label}
              {/* The current page is told by its weight; dots are kept for unread and for trouble. */}
              {!current && <Icon name="up-right" className="ml-auto size-4 text-muted-foreground" />}
            </Link>
          ))}
          <div className="mt-4 grid gap-2">
            <Button asChild size="lg">
              <a href={links.shop} onClick={closeMenu}>
                {copy.buy} <Icon name="arrow" className="size-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={links.account} onClick={closeMenu} aria-current={onAccount ? "page" : undefined}>
                {copy.account} <Icon name="arrow" className="size-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={links.webmail} onClick={closeMenu}>
                {copy.loginWebmail} <BrandArrow className="size-3.5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={links.redeem} onClick={closeMenu}>
                {copy.haveCode} <Icon name="arrow" className="size-4" />
              </a>
            </Button>
          </div>
        </Container>
      </nav>
    </header>
  );
}
