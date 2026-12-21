import type { Lang } from "~/data/site.ts";
import type { ReviewedContent } from "~/content/help/types.ts";
import { securityEn } from "./en.ts";
import { securityZh } from "./zh.ts";

export const securityContent: Record<Lang, ReviewedContent> = { en: securityEn, zh: securityZh };
