import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

/**
 * A phone around a screenshot (editorial.css, `.j-phone`): a dark body with the screen inset by its bezel, the screen's
 * corners concentric to the body's, a status bar above the screenshot and a home indicator below it, so the frame's
 * rounded corners never reach the app's own controls. `yellow` gives the status bar the brand's yellow, as the editorial
 * design drew it; `darkShot` sets the screen's ground to the dark screenshot's for a frame that always shows that one.
 * Purely decorative: callers hide it from assistive technology.
 */
export function PhoneShell({
  className,
  yellow = false,
  darkShot = false,
  children,
}: {
  className?: string;
  yellow?: boolean;
  darkShot?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("j-phone", className)}>
      <div className={cn("j-phone-screen", darkShot && "j-phone-dark-shot")}>
        <div className={cn("j-phone-status", yellow && "j-phone-status-yellow")}>
          <span>9:41</span>
          <span className="j-phone-island" />
          <span>5G · 100%</span>
        </div>
        {children}
        <div className="j-phone-home" />
      </div>
    </div>
  );
}
