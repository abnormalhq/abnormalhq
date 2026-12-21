/** Storefront contact details, default domain and webmail. */
import { absoluteUrl, site } from "~/data/site.ts";
import { localePath } from "~/i18n/paths.ts";

export const homepage = { zh: absoluteUrl(localePath("zh", "/")), en: absoluteUrl(localePath("en", "/")) };
export const supportEmail = site.contact.email;

/** Shown after the username until the redeem code check completes; afterwards the redeem code's allowed domains win. */
export const defaultDomain = "abnormalhq.com";

/**
 * The MailHQ webmail entry used by the guide and demo data.
 * Real activation results use only the webmail returned by the backend; this constant is not a fallback when none is configured.
 */
export const webmailUrl = "https://webmail.abnormalhq.com";
