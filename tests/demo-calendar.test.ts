// @vitest-environment happy-dom
import type { Window } from "happy-dom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { Demo } from "~/components/Demo";

declare const happyDOM: Window["happyDOM"];

test("the calendar centers when it becomes scrollable and preserves a reader's pan within the narrow layout", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  // happy-dom evaluates media queries but does not lay out the screenshot.
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => window.innerWidth);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(1440);
  const resize = (width: number) => happyDOM.setViewport({ width });

  resize(1440);
  const container = document.createElement("div");
  const root = createRoot(container);
  const calendar = createElement(Demo, {
    title: "Mail",
    views: [{ id: "calendar", label: "Calendar", description: "Week", content: null }],
    fallback: null,
  });
  act(() => root.render(calendar));
  const frame = container.querySelector<HTMLElement>('[data-view="calendar"]')!;
  expect(frame.scrollLeft).toBe(0);
  resize(390);
  expect(frame.scrollLeft + frame.clientWidth / 2).toBeCloseTo(frame.scrollWidth * 0.71);
  frame.scrollLeft = 240;
  resize(320);
  expect(frame.scrollLeft).toBe(240);

  act(() => root.unmount());
  resize(1440);
  resize(390);
  expect(frame.scrollLeft).toBe(240);
});
