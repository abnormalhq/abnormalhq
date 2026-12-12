import { interpolate, useCurrentFrame } from "remotion";
import type { VideoCopy } from "~/copy";
import { color, font, weight } from "~/theme";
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
          fontFamily: font.wordmark,
          fontSize: 100,
          fontWeight: 740,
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
          fontFamily: font.wordmark,
          fontSize: 132,
          width: 198,
          height: 198,
          borderRadius: 40,
          display: "grid",
          placeItems: "center",
          backgroundColor: color.highlight,
          border: "5px solid #0f233d",
          boxShadow: "0 8px #0f233d",
          fontWeight: 740,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          color: `color-mix(in oklab, ${color.onHighlight} ${20 + reached * 80}%, transparent)`,
        }}
      >
        {index + 1}
      </div>
      <h3
        style={{
          margin: "48px 0 0",
          fontFamily: font.wordmark,
          fontSize: 38,
          fontWeight: weight.medium,
          lineHeight: 1.25,
        }}
      >
        {title}
      </h3>
      <p style={{ margin: "16px 0 0", fontSize: 30, lineHeight: 1.5, color: color.muted, textWrap: "pretty" }}>
        {description}
      </p>
    </li>
  );
}
