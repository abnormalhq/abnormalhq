import { locale as localeParam } from "next/root-params";
import { getRequestConfig } from "next-intl/server";
import { toLang } from "./paths.ts";
import { messagesFor } from "./messages.ts";

export default getRequestConfig(async () => {
  const locale = toLang(await localeParam());

  return {
    locale,
    messages: messagesFor(locale),
  };
});
