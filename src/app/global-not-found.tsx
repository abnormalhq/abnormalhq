import type { Metadata } from "next";
import { ThemeScript } from "~/components/ui/theme-script";
import { NotFoundContent } from "~/components/NotFoundContent";

import "~/styles/global.css";

export const metadata: Metadata = {
  title: "Page not found · 页面不存在 — Abnormal",
  robots: { index: false },
};

/** The 404 of an address no route takes: static hosting has a single 404.html, so it has no language of its own. */
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <meta name="text-scale" content="scale" />
      </head>
      <body>
        <NotFoundContent className="min-h-svh" />
      </body>
    </html>
  );
}
