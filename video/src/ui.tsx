import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { color, font, radius, weight } from "./theme";

/** Enter from frame `delay`: start transparent and shifted down, then spring into place. Returns values that can be spread onto style. */
export function useEnter(delay: number, { distance = 28, durationInFrames = 26 } = {}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ frame: frame - delay, fps, durationInFrames, config: { damping: 200 } });
  return {
    opacity: interpolate(frame - delay, [0, durationInFrames * 0.6], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `translateY(${(1 - progress) * distance}px)`,
  } satisfies CSSProperties;
}

/** A spring-shaped 0 to 1, for scale, rotation and the like. */
export function useSpringAt(delay: number, durationInFrames = 30, damping = 200) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, durationInFrames, config: { damping } });
}

/** The page: the theme's paper, with no frame or rule, as the site's sections have none. */
export function Paper({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <AbsoluteFill style={{ backgroundColor: color.paper, color: color.ink, fontFamily: font.sans, ...style }}>
      {children}
    </AbsoluteFill>
  );
}

/**
 * The site's lit ground (bg-lit in the theme): a soft mesh of sage tones mixed from the page color, so it follows the
 * theme. A piece of the product stands on it as on a picture.
 */
export const lit: CSSProperties = {
  backgroundColor: `color-mix(in oklab, ${color.sage} 26%, ${color.paper})`,
  backgroundImage: [
    `radial-gradient(70% 90% at 12% 0%, color-mix(in oklab, color-mix(in oklab, ${color.sage} 12%, ${color.paper}) 92%, white), transparent 70%)`,
    `radial-gradient(60% 80% at 100% 100%, color-mix(in oklab, ${color.sage} 34%, color-mix(in oklab, ${color.sage} 26%, ${color.paper})), transparent 72%)`,
    `radial-gradient(50% 60% at 85% 10%, color-mix(in oklab, color-mix(in oklab, ${color.sage} 12%, ${color.paper}) 60%, transparent), transparent 70%)`,
  ].join(", "),
};

/** The site's buttons at the film's scale: the primary one in the brand ink, the secondary one a tonal step. */
export function Button({
  children,
  variant = "primary",
  style,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary";
  style?: CSSProperties;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        height: 84,
        padding: "0 40px",
        borderRadius: radius.control,
        fontSize: 32,
        fontWeight: weight.medium,
        whiteSpace: "nowrap",
        ...(variant === "primary"
          ? { backgroundColor: color.ink, color: color.onInk }
          : { backgroundColor: color.control, color: color.ink }),
        ...style,
      }}
    >
      {children}
    </span>
  );
}

type IconName = "check" | "arrow" | "user" | "cart" | "mail" | "book" | "search" | "calendar";

const paths: Record<IconName, ReactNode> = {
  check: <path d="M20 6 9 17l-5-5" />,
  arrow: <path d="M5 12h14M12 5l7 7-7 7" />,
  user: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </>
  ),
  cart: (
    <>
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </>
  ),
  mail: (
    <>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
    </>
  ),
};

/** Line icons in the same style as the site (lucide strokes, stroke width 1.6). */
export function Icon({
  name,
  size = 24,
  style,
  strokeWidth = 1.6,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0, ...style }}
    >
      {paths[name]}
    </svg>
  );
}
