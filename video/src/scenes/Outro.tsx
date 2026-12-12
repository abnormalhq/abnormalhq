import { Coast, Wordmark } from "~/Coast";
import type { VideoCopy } from "~/copy";
import { font, type Theme } from "~/theme";
import { Button, useEnter } from "~/ui";

export function Outro({ t, theme }: { t: VideoCopy; theme: Theme }) {
  const mark = useEnter(0);
  const title = useEnter(6);
  const actions = useEnter(18);
  const address = useEnter(32);
  return (
    <Coast theme={theme}>
      <div style={{ ...mark, position: "absolute", top: 100 }}>
        <Wordmark size={60} />
      </div>
      <h2
        style={{
          ...title,
          position: "absolute",
          top: 218,
          margin: 0,
          fontFamily: font.wordmark,
          fontSize: t.htmlLang === "en" ? 80 : 100,
          fontWeight: 750,
          letterSpacing: "-0.05em",
          lineHeight: 1.2,
        }}
      >
        {t.closingLines.join(t.htmlLang === "en" ? " " : "")}
      </h2>
      <div style={{ ...actions, display: "flex", gap: 24, position: "absolute", top: 415 }}>
        <Button>{t.buy}</Button>
        <Button variant="secondary">{t.custom}</Button>
      </div>
      <div style={{ ...address, position: "absolute", top: 554, fontSize: 40, fontWeight: 650 }}>abnormalhq.com</div>
    </Coast>
  );
}
