import * as React from "react";
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cn } from "~/lib/utils";

/**
 * The page column: at most 1280px, with an 80px gutter on wide screens, 48px on tablets and 24px on phones. Every block
 * of a landing page starts on its left edge and ends on its right one, the header and the footer included, so the page
 * keeps one pair of edges all the way down.
 */
function Container({ className, render, ...props }: React.ComponentProps<"div"> & { render?: RenderProp }) {
  return renderElement(
    "div",
    {
      "data-slot": "container",
      className: cn(
        "mx-auto w-[min(1280px,calc(100%-160px))] max-lg:w-[calc(100%-96px)] max-sm:w-[calc(100%-48px)]",
        className,
      ),
      ...props,
    },
    render,
  );
}

export { Container };
