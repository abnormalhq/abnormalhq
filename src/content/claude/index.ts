import type { Lang } from "~/data/site.ts";
import type { ReviewedContent } from "~/content/help/types.ts";
import { claudeEn } from "./en.ts";
import { claudeZh } from "./zh.ts";

export { claudeCodeAdd, claudeCodeRemove, connectorUrl } from "./commands.ts";
export const claudeContent: Record<Lang, ReviewedContent> = { en: claudeEn, zh: claudeZh };
