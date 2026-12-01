import * as React from "react";
import { cn } from "~/lib/utils";

/**
 * Says which value a setting has until someone changes it, so changing it never feels like a step into the unknown.
 * It is a quiet chip in the page's words, tinted like a segmented control's track and with no border, so it never reads
 * as a button or a field. It goes where the choice is named: after the default option of a Select (SelectItem's
 * `mark`, so the list shows it and the trigger does not) or of a language menu (LanguageOption's `mark`), after the
 * label of the default radio, or in a field's hint for a switch, a number or a segmented control ("Default: on",
 * "Default: 30 days"; FieldHint's and SwitchField's `defaultMark`). A native `<option>` cannot hold it: write the word
 * into the option's text instead. Read the default from the constant the save path uses, never from a copy of it.
 */
function DefaultMark({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="default-mark"
      className={cn(
        "inline-flex h-4.5 shrink-0 items-center rounded-chip bg-control px-1.5 align-[0.0625em] text-2xs leading-none font-normal whitespace-nowrap text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { DefaultMark };
