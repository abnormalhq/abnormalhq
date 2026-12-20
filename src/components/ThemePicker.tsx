"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "~/components/ui/dropdown-menu";
import { ThemeOptions } from "~/components/ui/theme-picker";
import { useThemePreference } from "~/components/ui/use-theme-preference";
import type { Copy } from "~/i18n/types";

/** Show the light over the bay even when the preference follows the system. */
export function ThemePicker({ copy, onOpen }: { copy: Copy["theme"]; onOpen: () => void }) {
  const intl = useTranslations("marketing");
  const [preference, setPreference] = useThemePreference();
  const label = copy.options[preference ?? "system"];

  return (
    <DropdownMenu modal={false} onOpenChange={(open) => open && onOpen()}>
      <DropdownMenuTrigger
        className="grid size-10 place-items-center rounded-control text-inherit hover:bg-control"
        title={intl("theme.titleTemplate", { label })}
        aria-label={intl("theme.ariaTemplate", { label })}
      >
        <SunIcon className="size-4.5 dark:hidden" aria-hidden="true" />
        <MoonIcon className="hidden size-4.5 dark:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40 p-2 [&_[role=menuitemradio]]:min-h-10">
        <ThemeOptions
          value={preference}
          onValueChange={setPreference}
          labels={copy.options}
          defaultMark={copy.defaultMark}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
