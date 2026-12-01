import { BrandMark } from "~/BrandMark";
import type { VideoCopy } from "~/copy";
import { color, font, weight } from "~/theme";
import { Button, lit, Paper, useEnter } from "~/ui";

/** Closing, on the lit ground as the site's closing line and footer are: the line, the two buttons, then the brand and the address. */
export function Outro({ t }: { t: VideoCopy }) {
  const line1 = useEnter(0, { distance: 32 });
  const line2 = useEnter(8, { distance: 32 });
  const actions = useEnter(26, { distance: 20 });
  const brand = useEnter(44, { distance: 12 });
  return (
    <Paper style={lit}>
      <div style={{ position: "absolute", left: 120, top: 200 }}>
        <h2
          style={{
            margin: 0,
            fontSize: t.htmlLang === "en" ? 144 : 136,
            fontWeight: weight.medium,
            lineHeight: 1.04,
            letterSpacing: t.htmlLang === "en" ? "-0.035em" : "0",
          }}
        >
          <span style={{ display: "block", ...line1 }}>{t.closingLines[0]}</span>
          <span style={{ display: "block", ...line2 }}>{t.closingLines[1]}</span>
        </h2>
        <div style={{ ...actions, display: "flex", gap: 20, marginTop: 72 }}>
          <Button style={{ height: 96, padding: "0 48px", fontSize: 36 }}>{t.buy}</Button>
          <Button variant="secondary" style={{ height: 96, padding: "0 48px", fontSize: 36 }}>
            {t.custom}
          </Button>
        </div>
      </div>
      <div
        style={{
          ...brand,
          position: "absolute",
          left: 120,
          right: 120,
          bottom: 110,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <BrandMark size={64} radius={10} />
          <span style={{ fontFamily: font.wordmark, fontWeight: 600, fontSize: 48, letterSpacing: "-0.02em" }}>
            abnormal<span style={{ color: color.signal }}>.</span>
          </span>
        </div>
        <span style={{ fontSize: 36, color: color.muted }}>abnormalhq.com</span>
      </div>
    </Paper>
  );
}
