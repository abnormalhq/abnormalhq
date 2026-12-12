import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { VideoCopy } from "~/copy";
import { color, font, radius, weight } from "~/theme";
import { Icon, lit, Paper, useEnter, useSpringAt } from "~/ui";

/** The frame the first chapter opens, and how long each one stays open. */
const FIRST = 36;
const EACH = 54;
/** The crossfade between one chapter's picture and the next. */
const FADE = 8;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * The film’s inbox walkthrough: the title, then the four chapters listed at the left, opening one after
 * another, while the inbox on the lit panel at the right shows each one in turn: the split tabs, an invitation, the
 * undo bar and a search.
 */
export function Chapters({ t }: { t: VideoCopy }) {
  const frame = useCurrentFrame();
  const title = useEnter(0, { distance: 32 });
  const list = useEnter(14);
  const panel = useSpringAt(8, 36);
  const active = Math.max(0, Math.min(t.chapters.length - 1, Math.floor((frame - FIRST) / EACH)));
  /** How far a chapter's picture has faded in, 0 to 1: in over FADE frames as the chapter opens, out as the next one does. */
  const shown = (index: number) => {
    const start = FIRST + index * EACH;
    const opening = interpolate(frame, [start, start + FADE], [0, 1], clamp);
    if (index === t.chapters.length - 1) return opening;
    return opening * interpolate(frame, [start + EACH, start + EACH + FADE], [1, 0], clamp);
  };

  return (
    <Paper>
      <div style={{ position: "absolute", left: 120, top: 120, width: 700 }}>
        <h2
          style={{
            ...title,
            margin: 0,
            fontFamily: font.wordmark,
            fontSize: 80,
            fontWeight: 740,
            lineHeight: 1.1,
            letterSpacing: t.htmlLang === "en" ? "-0.03em" : "0",
            textWrap: "balance",
          }}
        >
          {t.chaptersTitle}
        </h2>
        <ol style={{ ...list, margin: "72px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 28 }}>
          {t.chapters.map((chapter, index) => {
            const open = index === active && frame >= FIRST;
            const grow = shown(index);
            return (
              <li
                key={chapter.title}
                style={{
                  paddingLeft: 36,
                  boxShadow: `inset 3px 0 0 ${open ? color.ink : color.surface}`,
                }}
              >
                <div
                  style={{
                    padding: "10px 0",
                    fontSize: 40,
                    fontWeight: weight.medium,
                    lineHeight: 1.3,
                    color: open ? color.ink : `color-mix(in oklab, ${color.ink} 45%, transparent)`,
                  }}
                >
                  {chapter.title}
                </div>
                <div style={{ overflow: "hidden", height: grow * (t.htmlLang === "en" ? 96 : 92), opacity: grow }}>
                  <p style={{ margin: "4px 0 0", fontSize: 30, lineHeight: 1.5, color: color.muted }}>
                    {chapter.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div
        style={{
          ...lit,
          position: "absolute",
          left: 900,
          right: 120,
          top: 120,
          bottom: 120,
          borderRadius: radius.tile,
          overflow: "hidden",
          opacity: panel,
          transform: `translateY(${(1 - panel) * 40}px)`,
        }}
      >
        <Inbox t={t} frame={frame} split={shown(0)} search={shown(3)} />
        <Invite t={t} style={{ opacity: shown(1), transform: `translateY(${(1 - shown(1)) * 16}px)` }} />
        <Undo t={t} style={{ opacity: shown(2), transform: `translateY(${(1 - shown(2)) * 16}px)` }} />
      </div>
    </Paper>
  );
}

/** The inbox the chapters play on: tabs, then the rows. Opening the split moves the tabs to Primary; a search narrows the list to its match. */
function Inbox({ t, frame, split, search }: { t: VideoCopy; frame: number; split: number; search: number }) {
  const m = t.inbox;
  const tab = split > 0.5 ? 1 : 0;
  const typing = [FIRST + 3 * EACH + 4, FIRST + 3 * EACH + 22];
  // Once the query is typed in full, the list holds only what it finds, and the find is highlighted.
  const found = search > 0 && frame >= typing[1]! + 4;
  const rows = m.mails.filter((mail) => (found ? mail.match : tab === 0 || mail.tab === tab));
  const query = m.search.slice(0, Math.round(interpolate(frame, typing, [0, m.search.length], clamp)));
  const dot = [color.success, color.indigo, color.clay];
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 56,
        right: 56,
        bottom: -40,
        padding: "32px 36px",
        borderRadius: radius.card,
        backgroundColor: color.paper,
        boxShadow: color.popoverShadow,
        fontSize: 24,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          height: 60,
          padding: "0 20px",
          borderRadius: radius.control,
          backgroundColor: color.control,
          color: search > 0 ? color.ink : color.muted,
        }}
      >
        <Icon name="search" size={24} style={{ color: color.muted }} />
        {search > 0 ? query : t.htmlLang === "en" ? "Search mail" : "搜索邮件"}
      </div>
      <div
        style={{
          display: "flex",
          gap: 8,
          marginTop: 22,
          padding: 6,
          borderRadius: radius.control,
          backgroundColor: color.control,
        }}
      >
        {m.tabs.map((label, index) => (
          <span
            key={label}
            style={{
              flex: 1,
              textAlign: "center",
              padding: "10px 0",
              borderRadius: radius.chip,
              backgroundColor: index === tab ? color.segment : "transparent",
              boxShadow: index === tab ? "0 1px 2px #14141214" : "none",
              color: index === tab ? color.ink : color.muted,
              fontWeight: index === tab ? weight.medium : weight.regular,
            }}
          >
            {label}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 18, display: "grid", gap: 4 }}>
        {rows.map((mail, index) => {
          const match = found && mail.match;
          return (
            <div
              key={mail.subject}
              style={{
                display: "grid",
                gridTemplateColumns: "14px 1fr auto",
                alignItems: "center",
                columnGap: 18,
                padding: "18px 20px",
                borderRadius: radius.control,
                backgroundColor: match ? color.highlightMuted : index === 0 ? color.selected : "transparent",
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: mail.unread ? color.signal : "transparent",
                }}
              />
              <span style={{ minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                <span style={{ fontWeight: mail.unread ? weight.medium : weight.regular }}>{mail.from}</span>
                <span style={{ color: color.muted }}>
                  {"  "}
                  <span
                    style={{
                      display: "inline-block",
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      marginRight: 10,
                      backgroundColor: dot[mail.tab - 1],
                    }}
                  />
                  {mail.subject}
                </span>
              </span>
              <span style={{ fontSize: 22, color: color.muted, fontVariantNumeric: "tabular-nums" }}>{mail.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A meeting invitation, answered in the message. */
function Invite({ t, style }: { t: VideoCopy; style: CSSProperties }) {
  const i = t.inbox.invite;
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        bottom: 56,
        width: 560,
        padding: 36,
        borderRadius: radius.card,
        backgroundColor: color.popover,
        boxShadow: color.popoverShadow,
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span
          style={{
            display: "grid",
            placeItems: "center",
            width: 56,
            height: 56,
            borderRadius: radius.control,
            backgroundColor: color.indigoSoft,
            color: color.indigo,
          }}
        >
          <Icon name="calendar" size={28} />
        </span>
        <div>
          <div style={{ fontSize: 30, fontWeight: weight.medium }}>{i.title}</div>
          <div style={{ marginTop: 4, fontSize: 24, color: color.muted }}>{i.when}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 28 }}>
        {[i.accept, i.maybe, i.decline].map((label, index) => (
          <span
            key={label}
            style={{
              flex: 1,
              textAlign: "center",
              padding: "14px 0",
              borderRadius: radius.control,
              fontSize: 24,
              fontWeight: weight.medium,
              backgroundColor: index === 0 ? color.ink : color.control,
              color: index === 0 ? color.onInk : color.ink,
            }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The bar that follows a send: take it back, or see when it goes out. */
function Undo({ t, style }: { t: VideoCopy; style: CSSProperties }) {
  const m = t.inbox;
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        bottom: 64,
        display: "flex",
        alignItems: "center",
        gap: 28,
        padding: 12,
        whiteSpace: "nowrap",
        borderRadius: radius.card,
        backgroundColor: color.popover,
        boxShadow: color.popoverShadow,
        fontSize: 26,
        ...style,
      }}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "16px 24px",
          borderRadius: radius.control,
          backgroundColor: color.toast,
          color: color.onToast,
        }}
      >
        {m.sent}
        <span
          style={{
            color: color.highlight,
            fontWeight: weight.medium,
            textDecoration: "underline",
            textUnderlineOffset: 6,
          }}
        >
          {m.undo}
        </span>
      </span>
      <span style={{ paddingRight: 20, color: color.muted, fontVariantNumeric: "tabular-nums" }}>{m.scheduled}</span>
    </div>
  );
}
