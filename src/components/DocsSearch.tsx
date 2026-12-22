"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "~/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import { Kbd, KbdCombo } from "~/components/ui/kbd";
import { useModifierKey } from "~/components/ui/use-modifier-key";
import type { Copy } from "~/i18n/types";
import { searchDocs, type DocsSearchEntry } from "~/lib/docs-search";

async function readIndex(path: string): Promise<DocsSearchEntry[]> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`The search index answered ${response.status}`);
  return (await response.json()) as DocsSearchEntry[];
}

/**
 * The documentation's search: a button in the sidebar that opens a dialog, also opened with ⌘K (Ctrl K) or /. The index is a static
 * file, fetched when the dialog first opens; matching runs in the browser and nothing typed is sent anywhere.
 */
export function DocsSearch({ copy, indexPath }: { copy: Copy["docs"]["search"]; indexPath: string }) {
  const router = useRouter();
  const modifier = useModifierKey();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data: index, isError } = useQuery({
    queryKey: [indexPath],
    queryFn: () => readIndex(indexPath),
    enabled: open,
    staleTime: Infinity,
  });
  const results = useMemo(() => (index ? searchDocs(index, query) : []), [index, query]);

  useHotkey("Mod+K", () => setOpen(true));
  useHotkey("/", () => setOpen(true));

  const go = (href: string) => {
    setOpen(false);
    if (href.startsWith("/")) router.push(href);
    else window.location.assign(href);
  };
  const status = isError ? copy.error : !index ? copy.loading : query.trim() ? copy.empty : copy.start;

  return (
    <>
      <button
        type="button"
        className="flex h-11 w-full items-center gap-2.5 rounded-button border border-input bg-card px-4 text-sm text-muted-foreground hover:border-input-hover hover:text-foreground"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <SearchIcon className="size-4 shrink-0" aria-hidden="true" />
        {copy.open}
        <KbdCombo className="ms-auto max-lg:hidden" aria-hidden="true">
          <Kbd>{modifier === "control" ? "Ctrl" : "⌘"}</Kbd>
          <Kbd>K</Kbd>
        </KbdCombo>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          closeLabel={copy.close}
          className="top-[min(12vh,7rem)] flex max-h-[min(36rem,80dvh)] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        >
          <DialogTitle className="sr-only">{copy.title}</DialogTitle>
          <Command
            shouldFilter={false}
            search={query}
            onSearchChange={setQuery}
            className="[&_[data-slot=command-input-wrapper]]:h-14 [&_[data-slot=command-input-wrapper]]:ps-5 [&_[data-slot=command-input-wrapper]]:pe-14"
          >
            <CommandInput label={copy.title} placeholder={copy.placeholder} className="text-md" autoFocus />
            <CommandList className="max-h-none flex-1 p-2" aria-label={copy.title}>
              {results.map((entry) => (
                <CommandItem
                  key={entry.href}
                  value={entry.href}
                  onSelect={go}
                  className="flex-col items-start gap-0.5 rounded-control px-3 py-2.5"
                >
                  <span className="font-semibold">{entry.title}</span>
                  <span className="line-clamp-1 text-muted-foreground">{entry.detail}</span>
                </CommandItem>
              ))}
            </CommandList>
            <CommandEmpty className="py-10">{status}</CommandEmpty>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
