import Link from "next/link";
import { PostageStamp } from "~/components/ui/coast-art";
import { Icon } from "~/components/Icon";
import { Button } from "~/components/ui/button";
import { TextLink } from "~/components/ui/text-link";
import {
  NotFound,
  NotFoundActions,
  NotFoundAside,
  NotFoundCode,
  NotFoundDescription,
  NotFoundTitle,
} from "~/components/ui/not-found";

/** Where a lost visitor most likely meant to go, English first then Chinese, like the rest of this page. */
const notFoundLinks = [
  { href: "/help/", label: "Help center", lang: "en" },
  { href: "/zh/help/", label: "帮助中心", lang: "zh" },
  { href: "/pricing/", label: "Plans and prices", lang: "en" },
  { href: "/zh/pricing/", label: "套餐与价格", lang: "zh" },
] as const;

/**
 * The 404, written in both languages at once with the default language (English) first: the site's own 404 (src/app/global-not-found.tsx)
 * has no language to go by, and neither does an address whose first segment is no language (src/app/[locale]/not-found.tsx).
 * inLayout: inside the site layout, which already has the page's `main`.
 */
export function NotFoundContent({ className, inLayout = false }: { className?: string; inLayout?: boolean }) {
  return (
    <NotFound mark={false} className={className} render={inLayout ? <div /> : undefined}>
      <PostageStamp motif="letter" className="mb-6 w-40" />
      <NotFoundCode lang="en">404 · Page not found</NotFoundCode>
      <NotFoundTitle className="page-heading mt-4">This page doesn&apos;t exist.</NotFoundTitle>
      <NotFoundDescription>The link may be old, or the address mistyped.</NotFoundDescription>
      <NotFoundActions>
        <Button size="lg" render={<Link href="/" />}>
          Back to home <Icon name="arrow" className="size-4" />
        </Button>
      </NotFoundActions>
      <NotFoundAside lang="zh-CN">
        <h2 className="font-medium text-foreground">这个页面不存在。</h2>
        <p className="mt-1">链接可能已经过期，或者地址输错了。</p>
        <p className="mt-3">
          <TextLink render={<Link href="/zh/" hrefLang="zh-CN" />}>
            返回首页 <Icon name="arrow" className="size-3.5" />
          </TextLink>
        </p>
      </NotFoundAside>
      {/* A mistyped or outdated link often meant a help article or the plans: offer both, in both languages. */}
      <nav className="mt-6 text-sm/body" aria-label="Popular pages · 常用页面">
        <ul className="grid gap-x-8 gap-y-3 sm:max-w-md sm:grid-cols-2">
          {notFoundLinks.map(({ href, label, lang }) => (
            <li key={href}>
              <TextLink
                render={
                  <Link
                    href={href}
                    lang={lang === "zh" ? "zh-CN" : undefined}
                    hrefLang={lang === "zh" ? "zh-CN" : undefined}
                  />
                }
              >
                {label} <Icon name="arrow" className="size-3.5" />
              </TextLink>
            </li>
          ))}
        </ul>
      </nav>
    </NotFound>
  );
}
