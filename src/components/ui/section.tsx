import * as React from "react";
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cn } from "~/lib/utils";

/**
 * A section of a landing page, measured in screens: one or two, never in between, so a visitor scrolling a screen at a
 * time sees one section at a time, its title at the top. The title sits 120px under the section's top (96px on a
 * phone), which leaves room for a fixed 72px header; the bottom keeps 72px (48px). The section grows past its screens
 * rather than letting its content overlap the next one, so plan what goes in to fit: about 700px of content for one
 * screen at 1440x900, 1,300 to 1,600px for two. On a phone the section is at least its screens and grows with what it
 * holds. Give it one Container as its only child and its h2 first.
 * `tone="ink"` puts the section on the ink ground in both themes (one such band a page, in its second half);
 * `tone="surface"` on the page's second ground. Sections are told apart by their ground or by space, never by a rule.
 */
function Section({
  className,
  screens = 1,
  tone = "page",
  render,
  style,
  ...props
}: React.ComponentProps<"section"> & {
  /** How many screens tall the section is at least: 1 or 2. */
  screens?: 1 | 2;
  /** The ground: the page, its second ground (surface) or the ink band. */
  tone?: "page" | "surface" | "ink";
  render?: RenderProp;
}) {
  return renderElement(
    "section",
    {
      "data-slot": "section",
      "data-screens": screens,
      "data-tone": tone,
      className: cn(
        "relative flex min-h-[calc(var(--screens)*100svh)] flex-col pt-24 pb-12 sm:pt-30 sm:pb-18 max-sm:min-h-[calc(var(--screens)*100lvh)]",
        tone === "surface" && "bg-surface",
        tone === "ink" && "ink bg-background text-foreground",
        className,
      ),
      style: { "--screens": screens, ...style } as React.CSSProperties,
      ...props,
    },
    render,
  );
}

export { Section };
