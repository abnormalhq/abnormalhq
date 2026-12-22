"use client";

import * as React from "react";
import { SearchIcon } from "lucide-react";
import { cn } from "~/lib/utils";
import * as CommandPrimitive from "@ui-sdk/react/command";

type CommandFilter = (item: { value: string; keywords: string[] }, search: string) => boolean;

const CommandContext = React.createContext<{
  controller: ReturnType<typeof CommandPrimitive.createCommandController>;
  search: string;
} | null>(null);

function useCommand(part: string) {
  const context = React.useContext(CommandContext);
  if (!context) throw new Error(`${part} must be used inside Command`);
  return context;
}

// Every word typed has to appear in the item's value or keywords, in any order and whatever the case.
const containsEveryWord: CommandFilter = ({ value, keywords }, search) => {
  const haystack = [value, ...keywords].join(" ").toLocaleLowerCase();
  return search
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
};

/**
 * A search field over a list of options, driven from the keyboard: a command palette in a dialog, the list of a
 * Combobox in a popover, or a filterable list set into a page.
 * UI SDK's Command owns the pattern. Focus stays in the field. Down and Up move the highlighted option and wrap at
 * the ends, Enter runs it, and typing filters the list and puts the highlight back on the first match. The field is a
 * combobox that controls a listbox: aria-activedescendant names the highlighted option, so a screen reader follows
 * the highlight without focus leaving the field, and aria-selected is on the highlighted option, as in the WAI-ARIA
 * combobox pattern.
 * Filtering matches every typed word against an item's `value` and `keywords`, without case. Pass `filter` for
 * another rule, or shouldFilter={false} when the page filters (a search on the server) and renders only the results.
 * `search` and `onSearchChange` hand the page what was typed. CommandEmpty shows whatever it is given while there is
 * no option, so the same place can say that a search is still running.
 * UI SDK's own announcement of the number of results is English, so it is off; a page that wants one passes
 * `announcement` with its own words.
 */
function Command({
  className,
  search: searchProp,
  defaultSearch = "",
  onSearchChange,
  shouldFilter = true,
  filter = containsEveryWord,
  ...props
}: Omit<
  React.ComponentProps<typeof CommandPrimitive.Command>,
  "query" | "defaultQuery" | "onQueryChange" | "filter" | "controller" | "autoHighlight" | "loop"
> & {
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (search: string) => void;
  /** False when the page filters and renders only what matches. */
  shouldFilter?: boolean;
  /** Whether an item matches what was typed. */
  filter?: CommandFilter;
}) {
  const [controller] = React.useState(CommandPrimitive.createCommandController);
  const [inner, setInner] = React.useState(defaultSearch);
  const search = searchProp ?? inner;
  const context = React.useMemo(() => ({ controller, search }), [controller, search]);
  return (
    <CommandContext.Provider value={context}>
      <CommandPrimitive.Command
        controller={controller}
        query={search}
        onQueryChange={(next) => {
          if (searchProp === undefined) setInner(next);
          onSearchChange?.(next);
        }}
        filter={
          shouldFilter
            ? (item, query) => {
                const trimmed = query.trim();
                // UI SDK's value is the option's own id (see CommandItem); the text it matches is its label.
                return trimmed === "" || filter({ value: item.label, keywords: item.keywords ?? [] }, trimmed);
              }
            : false
        }
        announcement={() => null}
        autoHighlight
        loop
        className={cn("flex min-h-0 w-full flex-col overflow-hidden text-foreground", className)}
        {...props}
      />
    </CommandContext.Provider>
  );
}

/**
 * The search field. `label` is its accessible name ("Search commands"); the placeholder is not one.
 * Home and End stay with the text, as in any field.
 */
function CommandInput({
  className,
  label,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.CommandInput>, "aria-label"> & { label: string }) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="group/search flex h-10 shrink-0 items-center gap-2 border-b border-border px-3 transition-colors duration-150 ease-settle focus-within:border-input-hover"
    >
      <SearchIcon
        className="size-4 shrink-0 text-muted-foreground transition-colors duration-150 ease-settle group-focus-within/search:text-foreground"
        aria-hidden="true"
      />
      <CommandPrimitive.CommandInput
        aria-label={label}
        // 16px on phones, as the theme does for Input, so iOS does not zoom the page on focus.
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-base text-foreground caret-ring outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 max-sm:text-lg",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** The listbox. It scrolls on its own, so the field stays in view, and takes no room while nothing matches. */
function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.CommandList>) {
  return (
    <CommandPrimitive.CommandList
      className={cn(
        "max-h-72 min-h-0 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain p-1 not-has-[[role=option]:not([hidden])]:hidden",
        className,
      )}
      {...props}
    />
  );
}

/**
 * What to say when nothing matches, in the page's words. Put it after CommandList, not inside: a listbox may only
 * hold options. It is a status region that is always there, so the message is announced when it arrives.
 */
function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.CommandEmpty>) {
  return (
    <CommandPrimitive.CommandEmpty
      className={cn("px-3 py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

/** Options under a heading, which names the group. A group with no match is hidden with its heading. */
function CommandGroup({
  className,
  heading,
  children,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.CommandGroup>, "children"> & {
  heading?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <CommandPrimitive.CommandGroup className={cn("not-has-[[role=option]:not([hidden])]:hidden", className)} {...props}>
      {heading !== undefined && (
        <CommandPrimitive.CommandGroupLabel className="px-2 pt-1.5 pb-1 text-2xs font-medium text-muted-foreground">
          {heading}
        </CommandPrimitive.CommandGroupLabel>
      )}
      {children}
    </CommandPrimitive.CommandGroup>
  );
}

/**
 * One option. `value` is what the search matches and what `onSelect` receives; give `keywords` for other words that
 * should find it. `selected` marks the option that is the current choice of a select-like list; the highlight starts
 * on it.
 * An option that does not match stays in the list, hidden, so it comes back without a new render.
 * Two options may have the same `value`, such as two people of one name: each keeps its own identity in UI SDK, so a
 * press runs the `onSelect` of the option pressed.
 */
function CommandItem({
  className,
  value,
  keywords,
  disabled = false,
  selected,
  onSelect,
  ...props
}: Omit<React.ComponentProps<typeof CommandPrimitive.CommandItem>, "value" | "onSelect"> & {
  value: string;
  keywords?: string[];
  disabled?: boolean;
  selected?: boolean;
  onSelect?: (value: string) => void;
}) {
  const { controller } = useCommand("CommandItem");
  // UI SDK knows an option by its value, and two with one value would be one option to it, so it gets an id of the
  // option's own; the value is what the search matches.
  const id = React.useId();
  // A list that opens on a choice starts with the highlight there, and with that option in view. After the commit,
  // once UI SDK has registered the option.
  React.useEffect(() => {
    if (selected && !disabled) controller.setValue(id);
    // Only when the option mounts: afterwards the highlight is the user's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <CommandPrimitive.CommandItem
      value={id}
      label={value}
      keywords={keywords}
      disabled={disabled}
      onSelect={() => onSelect?.(value)}
      className={cn(
        "relative flex cursor-default items-center gap-2 min-h-7 rounded-chip px-2 py-1 text-sm select-none active:bg-selected data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:active:bg-selected pointer-coarse:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

/** A hairline between groups. It is decoration, and goes away while a search is filtering the groups around it. */
function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.CommandSeparator>) {
  const { search } = useCommand("CommandSeparator");
  if (search.trim() !== "") return null;
  return <CommandPrimitive.CommandSeparator className={cn("-mx-1.5 my-1.5 h-px bg-border", className)} {...props} />;
}

/** A key hint at the end of an option, hidden from assistive technology: it is a reminder, not part of the name. */
function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      aria-hidden="true"
      className={cn("ml-auto font-mono text-2xs tracking-wide text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
};
