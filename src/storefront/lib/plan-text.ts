/**
 * A plan's name as a heading shows it. Names are often "family · variant" ("Team · per mailbox"): the space before the dot does
 * not break, so a name that wraps starts its next line with a word instead of a lone separator.
 */
export function planName(name: string): string {
  return name.replace(/ ([·|/–—-]) /g, " $1 ");
}

/**
 * A mailbox size in MB as every page writes it: whole gigabytes from 1024 MB up (1 GB, 2.5 GB), megabytes below. The shop, the
 * pricing page and the account all go through here, so one plan never reads "1024 MB" in one place and "1 GB" in another.
 */
export function sizeLabel(quotaMb: number): string {
  return quotaMb >= 1024 ? `${Number((quotaMb / 1024).toFixed(2))} GB` : `${Math.round(quotaMb)} MB`;
}
