import { Coast, Wordmark } from "~/Coast";
import type { VideoCopy } from "~/copy";
import type { Theme } from "~/theme";
import { useEnter } from "~/ui";

export function Intro({ t, theme }: { t: VideoCopy; theme: Theme }) {
  const mark = useEnter(0, { distance: 48, durationInFrames: 34 });
  const tagline = useEnter(18, { distance: 24 });
  return (
    <Coast theme={theme}>
      <div style={{ ...mark, position: "absolute", top: 236 }}>
        <Wordmark size={160} />
      </div>
      <div style={{ ...tagline, position: "absolute", top: 462, fontWeight: 600, fontSize: 52 }}>{t.tagline}</div>
    </Coast>
  );
}
