"use client";

import { useTranslations } from "next-intl";
import { ThemePicker as BaseThemePicker } from "~/components/ui/theme-picker";
import { useThemePreference } from "~/components/ui/use-theme-preference";
import type { Copy } from "~/i18n/types";

/** The theme button in the header: the registry's ThemePicker over the preference the registry's ThemeScript keeps in the head. */
export function ThemePicker({
  copy,
  onOpen,
  className,
}: {
  copy: Copy["theme"];
  onOpen?: () => void;
  className?: string;
}) {
  const intl = useTranslations("marketing");
  const [preference, setPreference] = useThemePreference();
  const current = copy.options[preference ?? "system"];

  return (
    <BaseThemePicker
      className={className}
      value={preference}
      onValueChange={setPreference}
      labels={copy.options}
      defaultMark={copy.defaultMark}
      label={intl("theme.ariaTemplate", { label: current })}
      tooltip={intl("theme.titleTemplate", { label: current })}
      onOpenChange={(open) => {
        if (open) onOpen?.();
      }}
    />
  );
}
