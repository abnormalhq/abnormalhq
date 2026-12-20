import { cn } from "~/lib/utils";
import Link from "next/link";
import { Icon } from "./Icon";

type Entries = readonly { href: string; title: string; summary: string }[];

/** Every article link has the same generous target, on the help index and under related pages. */
export function HelpEntries({
  entries,
  columns,
  directory,
}: {
  entries: Entries;
  columns?: boolean;
  directory?: boolean;
}) {
  return (
    <ul className={cn((columns || directory) && "lg:grid lg:grid-cols-2 lg:gap-x-11")}>
      {entries.map((entry) => (
        <li
          className={cn(
            "border-t border-border",
            directory && "first:border-0 lg:nth-2:border-0 lg:only:col-span-full lg:only:max-w-168",
          )}
          key={entry.href}
        >
          <Link
            className={cn(
              "group/entry flex h-full items-start gap-4 py-5",
              directory && "[li:first-child>&]:pt-1 lg:[li:nth-child(2)>&]:pt-1 lg:[li:last-child>&]:pb-0",
            )}
            href={entry.href}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-md/normal font-bold group-hover/entry:underline group-hover/entry:underline-offset-4">
                {entry.title}
              </span>
              <span className="mt-1.5 block text-sm/prose text-muted-foreground">{entry.summary}</span>
            </span>
            <Icon name="arrow" className="mt-1 size-4 text-muted-foreground group-hover/entry:text-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Related articles at the end of a help article or the pricing page. */
export function HelpLinks({
  id,
  title,
  entries,
  columns,
  className,
  children,
}: {
  id: string;
  title: string;
  entries: Entries;
  columns?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <nav className={className} aria-labelledby={id}>
      <h2 className="page-heading mb-5" id={id}>
        {title}
      </h2>
      <HelpEntries entries={entries} columns={columns} />
      {children}
    </nav>
  );
}
