import { useSyncExternalStore } from "react";
import { detectPlatform, useDefaultHotkeysOptions } from "@tanstack/react-hotkeys";

/*
 * The hook of Kbd. It lives in its own file without "use client", so kbd.tsx stays a file a Server Component can render, and the hook is
 * called from the Client Component that shows the shortcut. ModifierKeyProvider (modifier-key-provider.tsx) tells it the platform from the
 * request, for the server's render, through the platform of TanStack Hotkeys' HotkeysProvider.
 */

type ModifierKey = "meta" | "control";

const subscribe = () => () => {};

// ⌘ on a Mac, an iPhone or an iPad, Ctrl elsewhere: TanStack Hotkeys' platform, which is also what "Mod" means in a hotkey.
const modifierOf = (userAgent: string): ModifierKey => (detectPlatform(userAgent) === "mac" ? "meta" : "control");

/**
 * Which modifier the platform's shortcuts use: `"meta"` (⌘) on a Mac, an iPhone or an iPad, `"control"` elsewhere. On the server and
 * during hydration it is what ModifierKeyProvider told from the request, or `null` without one, when the platform is not known yet: the
 * page then picks a stand-in for `null` so the first paint has a key. The page turns it into the printed name in its own language
 * (⌘, Ctrl, Strg).
 */
function useModifierKey(): ModifierKey | null {
  const fromRequest = useDefaultHotkeysOptions().platform;
  return useSyncExternalStore(
    subscribe,
    () => (detectPlatform() === "mac" ? "meta" : "control"),
    () => (fromRequest ? (fromRequest === "mac" ? "meta" : "control") : null),
  );
}

export { modifierOf, useModifierKey };
export type { ModifierKey };
