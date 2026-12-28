// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DayNight } from "~/components/DayNight";

let root: Root;
let page: HTMLDivElement;
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  page = document.createElement("div");
  document.body.append(page);
  root = createRoot(page);
  Object.defineProperty(document.documentElement, "clientWidth", { value: 1000, configurable: true });
  // The second [data-split] stands for the header's night copy, which lives outside the scene.
  await act(async () =>
    root.render([
      createElement("i", { key: "header", "data-split": "" }),
      createElement(DayNight, { key: "scene", label: "Line", day: "day", night: "night" }),
    ]),
  );
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
});

const splits = () =>
  Array.from(page.querySelectorAll<HTMLElement>("[data-split]"), (element) =>
    element.style.getPropertyValue("--split"),
  );
const range = () => page.querySelector<HTMLInputElement>("input[type=range]")!;

function pointer(type: string, clientX: number) {
  range().parentElement!.lastElementChild!.dispatchEvent(
    new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX }),
  );
}

test("dragging the handle moves the line in the scene and the header together, and the slider with them", () => {
  const handle = range().parentElement!.lastElementChild as HTMLElement;
  let held = false;
  handle.setPointerCapture = () => void (held = true);
  handle.hasPointerCapture = () => held;

  pointer("pointermove", 300);
  expect(splits()).toEqual(["", ""]);

  pointer("pointerdown", 500);
  pointer("pointermove", 300);
  expect(splits()).toEqual(["30%", "30%"]);
  expect(range().valueAsNumber).toBe(30);
});

test("a double press on the handle brings the line back to the middle, and two presses apart do not", () => {
  const handle = range().parentElement!.lastElementChild as HTMLElement;
  // As under a finger, which the browser captures by itself on every press.
  handle.setPointerCapture = () => {};
  handle.hasPointerCapture = () => true;
  const now = vi.spyOn(Event.prototype, "timeStamp", "get");
  const pressAt = (time: number, clientX: number) => {
    now.mockReturnValue(time);
    pointer("pointerdown", clientX);
  };

  pressAt(1000, 500);
  pointer("pointermove", 300);
  // Grabbed again at once where the drag left it, then once more much later.
  pressAt(1200, 300);
  expect(splits()).toEqual(["30%", "30%"]);
  pressAt(3000, 300);
  expect(splits()).toEqual(["30%", "30%"]);

  pressAt(3200, 304);
  pointer("pointermove", 320);
  expect(splits()).toEqual(["50%", "50%"]);
  expect(range().valueAsNumber).toBe(50);
});

test("the line stops before either edge, so the handle stays within reach", () => {
  const handle = range().parentElement!.lastElementChild as HTMLElement;
  handle.setPointerCapture = () => {};
  handle.hasPointerCapture = () => true;
  pointer("pointerdown", 500);
  pointer("pointermove", -50);
  expect(splits()).toEqual(["6%", "6%"]);
  pointer("pointermove", 1200);
  expect(splits()).toEqual(["94%", "94%"]);
});

test("the slider moves the line from the keyboard and has a name", async () => {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  await act(async () => {
    setValue.call(range(), "70");
    range().dispatchEvent(new Event("input", { bubbles: true }));
  });
  expect(splits()).toEqual(["70%", "70%"]);
  expect(range().getAttribute("aria-label")).toBe("Line");
});
