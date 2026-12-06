/**
 * The marketing messages the browser needs: the ICU templates that client components format with useTranslations("marketing").
 * SiteLayout hands only these to NextIntlClientProvider, so a page does not carry the whole copy of its language; any other copy
 * reaches a client component through its props.
 */
import type { Lang } from "~/data/site.ts";
import { messagesFor } from "./messages.ts";

export function clientMessages(lang: Lang) {
  const { theme, video, pricing, help, serviceStatus, inquiry } = messagesFor(lang).marketing;
  return {
    marketing: {
      theme: { ariaTemplate: theme.ariaTemplate, titleTemplate: theme.titleTemplate },
      video: { seekTemplate: video.seekTemplate },
      // The home page's plan cards, free trial strip, price calculator and address check render in the browser.
      pricing: { plan: pricing.plan, trial: pricing.trial, calculator: pricing.calculator, check: pricing.check },
      help: { search: { results: help.search.results } },
      serviceStatus: { uptime: serviceStatus.uptime },
      inquiry: { legal: inquiry.legal },
    },
  };
}
