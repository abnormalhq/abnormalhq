import { interpolate, useCurrentFrame } from "remotion";
import type { VideoCopy } from "~/copy";
import { color, radius, weight } from "~/theme";
import { Button, Icon, lit, useEnter, useSpringAt, Paper } from "~/ui";

const DOMAIN = "@abnormalhq.com";
/** When the name starts to type, how many frames each letter takes, and how long after the last one the answer shows. */
const TYPE_FROM = 56;
const PER_LETTER = 5;
const ANSWER_AFTER = 14;

/**
 * The site's hero: the title, its lead, the two buttons and the trial line at the left, and on the lit panel at the right
 * the address check, where a name is typed and comes back available. The poster is taken from this scene (frame 220 of
 * the film), by which time the answer shows.
 */
export function Headline({ t }: { t: VideoCopy }) {
  const frame = useCurrentFrame();
  const line1 = useEnter(0, { distance: 32 });
  const line2 = useEnter(8, { distance: 32 });
  const lead = useEnter(22);
  const actions = useEnter(32);
  const fact = useEnter(40);
  const panel = useSpringAt(16, 36);
  const card = useEnter(30, { distance: 36 });

  const typed = Math.max(0, Math.min(t.check.name.length, Math.floor((frame - TYPE_FROM) / PER_LETTER) + 1));
  const answerAt = TYPE_FROM + t.check.name.length * PER_LETTER + ANSWER_AFTER;
  const answer = interpolate(frame, [answerAt, answerAt + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const caret = frame < answerAt && Math.floor(frame / 15) % 2 === 0;
  const email = `${t.check.name}${DOMAIN}`;
  const [before, after] = t.check.available.split("{email}");

  return (
    <Paper>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 0,
          bottom: 0,
          width: 860,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: 112,
            fontWeight: weight.medium,
            lineHeight: 1.04,
            letterSpacing: t.htmlLang === "en" ? "-0.035em" : "0",
          }}
        >
          <span style={{ display: "block", ...line1 }}>{t.titleLines[0]}</span>
          <span style={{ display: "block", ...line2 }}>{t.titleLines[1]}</span>
        </h1>
        <p
          style={{ ...lead, margin: "48px 0 0", fontSize: 36, lineHeight: 1.5, color: color.muted, textWrap: "pretty" }}
        >
          {t.description}
        </p>
        <div style={{ ...actions, display: "flex", gap: 20, marginTop: 56 }}>
          <Button>{t.buy}</Button>
          <Button variant="secondary">{t.explore}</Button>
        </div>
        <p style={{ ...fact, margin: "36px 0 0", fontSize: 30, color: color.muted }}>{t.fact}</p>
      </div>

      <div
        style={{
          ...lit,
          position: "absolute",
          left: 1060,
          right: 120,
          top: 120,
          bottom: 120,
          borderRadius: radius.tile,
          opacity: panel,
          transform: `translateY(${(1 - panel) * 40}px)`,
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          style={{
            ...card,
            width: 620,
            padding: 44,
            borderRadius: radius.card,
            backgroundColor: color.popover,
            boxShadow: color.popoverShadow,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: weight.medium }}>{t.check.title}</div>
          <div style={{ marginTop: 12, fontSize: 26, lineHeight: 1.45, color: color.muted }}>{t.check.hint}</div>
          <div
            style={{
              marginTop: 36,
              display: "flex",
              alignItems: "center",
              height: 84,
              padding: "0 10px 0 28px",
              borderRadius: radius.control,
              backgroundColor: color.control,
              fontSize: 30,
            }}
          >
            <span style={{ flex: 1, display: "flex", alignItems: "center" }}>
              {typed > 0 ? (
                t.check.name.slice(0, typed)
              ) : (
                <span style={{ color: color.muted }}>{t.check.placeholder}</span>
              )}
              <span
                style={{ width: 2, height: 36, marginLeft: 2, backgroundColor: caret ? color.ink : "transparent" }}
              />
            </span>
            <span
              style={{
                padding: "12px 18px",
                borderRadius: radius.chip,
                backgroundColor: color.surface,
                color: color.muted,
                fontSize: 26,
              }}
            >
              {DOMAIN}
            </span>
          </div>
          <div
            style={{
              marginTop: 28,
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 26,
              color: color.success,
              opacity: answer,
              transform: `translateY(${(1 - answer) * 8}px)`,
            }}
          >
            <Icon name="check" size={30} strokeWidth={2.2} />
            <span>
              {before}
              <span style={{ fontWeight: weight.medium }}>{email}</span>
              {after}
            </span>
          </div>
        </div>
      </div>
    </Paper>
  );
}
