"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { publicPath } from "~/i18n/paths";
import type { DocsNav, DocsNavLink } from "~/lib/docs-nav";
import { cn } from "~/lib/utils";
import { Icon } from "./Icon";

const linkClass =
  "flex min-h-9 items-center gap-2.5 rounded-control px-3 py-1.5 text-sm/[1.45] text-foreground hover:bg-control aria-[current=page]:bg-control aria-[current=page]:font-bold max-lg:min-h-11";

function NavLink({ link, current, children }: { link: DocsNavLink; current: boolean; children?: ReactNode }) {
  if (link.external) {
    return (
      <a className={linkClass} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label}
        <Icon name="up-right" className="size-3.5 text-muted-foreground" />
      </a>
    );
  }
  return (
    <Link className={linkClass} href={link.href} aria-current={current ? "page" : undefined}>
      {children}
      {link.label}
    </Link>
  );
}

function NavList({
  nav,
  label,
  pathname,
  className,
}: {
  nav: DocsNav;
  label: string;
  pathname: string;
  className?: string;
}) {
  return (
    <nav className={cn("pb-4", className)} aria-label={label}>
      <ul className="grid gap-0.5 border-b border-border pb-5">
        {nav.top.map((link) => (
          <li key={link.href}>
            <NavLink link={link} current={link.href === pathname}>
              <Icon name={link.icon} className="size-4.5" />
            </NavLink>
          </li>
        ))}
      </ul>
      {nav.groups.map((group) => (
        <section className="mt-6" key={group.id}>
          <h2 className="px-3 text-xs font-semibold text-muted-foreground">{group.title}</h2>
          <ul className="mt-1.5 grid gap-0.5">
            {group.links.map((link) => (
              <li key={link.href}>
                <NavLink link={link} current={link.href === pathname} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

/**
 * The documentation's navigation: a column of its own beside the page, or, on narrow screens, a disclosure above it. `children` is the
 * search, which stays in one place in the document at every width.
 */
export function DocsSidebar({
  nav,
  label,
  menu,
  children,
}: {
  nav: DocsNav;
  label: string;
  menu: string;
  children: ReactNode;
}) {
  const pathname = publicPath(usePathname());
  const column = useRef<HTMLDivElement>(null);
  // A page opened by its address may be far down the list: bring its entry into view, moving the column and not the page.
  useEffect(() => {
    const box = column.current;
    const link = box?.querySelector<HTMLElement>("nav.docs-column [aria-current=page]");
    if (!box || !link) return;
    const from = box.getBoundingClientRect();
    const at = link.getBoundingClientRect();
    if (at.top < from.top || at.bottom > from.bottom) box.scrollTop += at.top - from.top - from.height / 2;
  }, [pathname]);

  return (
    <div
      ref={column}
      className="py-6 lg:sticky lg:top-(--masthead-height) lg:h-[calc(100svh-var(--masthead-height))] lg:overflow-y-auto lg:overscroll-contain max-lg:pb-0"
    >
      {children}
      <NavList nav={nav} label={label} pathname={pathname} className="docs-column mt-4 max-lg:hidden" />
      {/* The key closes the list again once a page has been chosen. */}
      <details className="group/docs mt-2 rounded-panel border border-border bg-card lg:hidden" key={pathname}>
        <summary className="flex min-h-11 list-none items-center justify-between gap-3 px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          {menu}
          <Icon name="plus" className="size-4 group-open/docs:rotate-45" />
        </summary>
        <NavList nav={nav} label={label} pathname={pathname} className="px-2 pt-1" />
      </details>
    </div>
  );
}
