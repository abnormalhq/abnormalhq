import { interpolate, useCurrentFrame } from "remotion";
import type { VideoCopy } from "~/copy";
import { color, weight } from "~/theme";
import { Paper, useEnter } from "~/ui";

/** The frames over which the statement lights up, first word to last. */
const FROM = 18;
const TO = 100;

/**
 * The site's word-lit privacy statement: the title, then the statement set large in a faint ink that lights word by word
 * (character by character in Chinese, which has no spaces), as it does on the page while it scrolls.
 */
export function Statement({ t }: { t: VideoCopy }) {
  const frame = useCurrentFrame();
  const title = useEnter(0, { distance: 20 });
  // Words are kept whole (sign-up must not break at its hyphen); the spaces between them stay outside, where lines break.
  const units = t.htmlLang === "en" ? t.statement.split(" ") : [...t.statement];
  const gap = t.htmlLang === "en" ? " " : "";
  const lit = interpolate(frame, [FROM, TO], [0, units.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Paper>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ ...title, fontSize: 36, fontWeight: weight.medium, color: color.muted }}>{t.statementTitle}</div>
        <p
          style={{
            margin: "48px 0 0",
            maxWidth: t.htmlLang === "en" ? 1560 : 1500,
            fontSize: t.htmlLang === "en" ? 92 : 88,
            fontWeight: weight.medium,
            lineHeight: 1.22,
            letterSpacing: t.htmlLang === "en" ? "-0.025em" : "0",
            textWrap: "pretty",
          }}
        >
          {units.map((unit, index) => [
            index > 0 && gap,
            <span
              key={index}
              style={{
                whiteSpace: "nowrap",
                color: `color-mix(in oklab, ${color.ink} ${18 + Math.max(0, Math.min(1, lit - index)) * 82}%, transparent)`,
              }}
            >
              {unit}
            </span>,
          ])}
        </p>
      </div>
    </Paper>
  );
}
