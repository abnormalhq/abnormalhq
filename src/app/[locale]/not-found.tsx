import type { Metadata } from "next";
import { NotFoundContent } from "~/components/NotFoundContent";

export const metadata: Metadata = {
  title: "Page not found · 页面不存在 — Abnormal",
  robots: { index: false },
};

/**
 * A page rendered on each request (/pricing/) under a first segment that is no language (/fr/pricing/) answers 404 from inside the
 * layout: the same page as the site's own 404, in both languages.
 */
export default function LocaleNotFound() {
  return <NotFoundContent inLayout />;
}
