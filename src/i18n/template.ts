declare const slotNames: unique symbol;

/**
 * A marketing message with ICU {name} arguments, such as "Showing {count} results.", formatted with next-intl's translator. Slot
 * names the arguments it takes, so the i18n tests can check that each language's string uses exactly those. The slot list
 * exists only in the type; at run time it is a plain string.
 */
export type Template<Slot extends string> = string & { readonly [slotNames]?: Slot };

/** The slot names a Template type declares. */
export type TemplateSlot<T> = T extends Template<infer Slot> ? Slot : never;
