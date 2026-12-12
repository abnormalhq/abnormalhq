import Link from "next/link";
import { Icon } from "./Icon";

type Entries = readonly { href: string; title: string; summary: string }[];

/** Every article link has the same generous target, on the help index and under related pages. */
export function HelpEntries({ entries }: { entries: Entries }) {
  return (
    <ul className="help-entries">
      {entries.map((entry) => (
        <li key={entry.href}>
          <Link className="group/entry flex h-full items-start gap-4 py-5" href={entry.href}>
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
  className,
  children,
}: {
  id: string;
  title: string;
  entries: Entries;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <nav className={className} aria-labelledby={id}>
      <h2 className="page-heading mb-5" id={id}>
        {title}
      </h2>
      <HelpEntries entries={entries} />
      {children}
    </nav>
  );
}
