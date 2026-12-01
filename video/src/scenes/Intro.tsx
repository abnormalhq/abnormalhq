import { BrandMark } from "~/BrandMark";
import type { VideoCopy } from "~/copy";
import { color, font, weight } from "~/theme";
import { Paper, useEnter, useSpringAt } from "~/ui";

/** Opening: the brand mark and the wordmark settle in once, then the site's line underneath. */
export function Intro({ t }: { t: VideoCopy }) {
  const mark = useSpringAt(0, 30);
  const word = useEnter(10, { distance: 24 });
  const tagline = useEnter(40, { distance: 16 });
  return (
    <Paper>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 56,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <div style={{ transform: `scale(${0.85 + mark * 0.15})`, opacity: mark }}>
            <BrandMark size={140} radius={20} />
          </div>
          <div
            style={{
              ...word,
              fontFamily: font.wordmark,
              fontWeight: 600,
              fontSize: 128,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            abnormal<span style={{ color: color.signal }}>.</span>
          </div>
        </div>
        <div style={{ ...tagline, fontSize: 40, fontWeight: weight.regular, color: color.muted }}>{t.tagline}</div>
      </div>
    </Paper>
  );
}
