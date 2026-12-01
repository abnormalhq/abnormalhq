import { interpolate, useCurrentFrame } from "remotion";
import type { VideoCopy } from "~/copy";
import { color, weight } from "~/theme";
import { Paper, useEnter } from "~/ui";

/** When the first step enters, and the gap before each next one. */
const FIRST = 30;
const EACH = 40;

/** The activation process: the title, then the four steps side by side, each one's number turning ink as it is reached. */
export function Steps({ t }: { t: VideoCopy }) {
  const title = useEnter(0, { distance: 32 });
  return (
    <Paper>
      <h2
        style={{
          ...title,
          position: "absolute",
          left: 120,
          top: 120,
          margin: 0,
          fontSize: 84,
          fontWeight: weight.medium,
          lineHeight: 1.1,
          letterSpacing: t.htmlLang === "en" ? "-0.03em" : "0",
        }}
      >
        {t.stepsTitle}
      </h2>
      <ol
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          bottom: 160,
          margin: 0,
          padding: 0,
          listStyle: "none",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 64,
        }}
      >
        {t.steps.map((step, index) => (
          <Step key={step.title} index={index} title={step.title} description={step.description} />
        ))}
      </ol>
    </Paper>
  );
}

function Step({ index, title, description }: { index: number; title: string; description: string }) {
  const frame = useCurrentFrame();
  const delay = FIRST + index * EACH;
  const enter = useEnter(delay, { distance: 32 });
  const reached = interpolate(frame, [delay + 10, delay + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <li style={enter}>
      <div
        style={{
          fontSize: 200,
          fontWeight: weight.regular,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          color: `color-mix(in oklab, ${color.ink} ${20 + reached * 80}%, transparent)`,
        }}
      >
        {index + 1}
      </div>
      <h3 style={{ margin: "48px 0 0", fontSize: 44, fontWeight: weight.medium, lineHeight: 1.25 }}>{title}</h3>
      <p style={{ margin: "16px 0 0", fontSize: 30, lineHeight: 1.5, color: color.muted, textWrap: "pretty" }}>
        {description}
      </p>
    </li>
  );
}
