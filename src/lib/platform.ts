/**
 * Which download fits the visitor (the download page's "For this computer" badge and the note for other devices, DownloadHint).
 * Read in the browser only: the page is rendered on the Worker for every visitor alike, so it must not depend on who asked.
 *
 * The desktop app is made for the Mac only, so every other computer (Windows, Linux, ChromeOS) is "computer": the page points it
 * at WebMail and mail apps, as it does a phone.
 */
export type DesktopPlatform = "macos";
export type VisitorDevice = DesktopPlatform | "computer" | "phone";

export interface DeviceSignals {
  userAgent: string;
  /** navigator.userAgentData, where the browser has it (Chromium): platform name and whether it is a phone or tablet. */
  userAgentData?: { platform?: string; mobile?: boolean };
  /** iPadOS asks for desktop sites and reports a Mac user agent; touch points tell the two apart. */
  maxTouchPoints?: number;
}

/** null when the system is unknown: then the page simply recommends nothing. */
export function detectDevice({ userAgent, userAgentData, maxTouchPoints = 0 }: DeviceSignals): VisitorDevice | null {
  if (userAgentData?.mobile) return "phone";
  if (/iPhone|iPad|iPod|Android/i.test(userAgent)) return "phone";
  const platform = userAgentData?.platform?.toLowerCase() ?? "";
  if (platform === "macos" || /Macintosh|Mac OS X/.test(userAgent)) return maxTouchPoints > 1 ? "phone" : "macos";
  if (["windows", "linux", "chrome os", "chromeos"].includes(platform) || /Windows|CrOS|Linux|X11/.test(userAgent)) {
    return "computer";
  }
  return null;
}
