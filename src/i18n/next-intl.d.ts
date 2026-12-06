/** next-intl's types for this site: keys passed to its translators are checked against the English messages. */
import type { Lang } from "~/data/site.ts";
import type { messages } from "./messages.ts";

declare module "next-intl" {
  interface AppConfig {
    Locale: Lang;
    Messages: (typeof messages)["en"];
  }
}
