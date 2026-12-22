import type { ReactNode } from "react";

/*
 * Line drawings of the documentation's home, in the theme's own colors: outlines in the strong border color, the one thing a drawing is
 * about in the brand's yellow. Decoration: the words beside them say the same.
 */
const line = "fill-none stroke-border-strong";
const lit = "fill-highlight stroke-highlight-foreground dark:stroke-highlight";

/** Three envelopes, one address picked out: a mailbox per role. */
function MailArt() {
  return (
    <>
      <g className={line}>
        <rect x="58" y="34" width="104" height="70" rx="8" />
        <path d="m62 40 48 34 48-34" />
        <rect x="158" y="76" width="104" height="70" rx="8" className="fill-background" />
        <path d="m162 82 48 34 48-34" />
        <path d="M58 128h72M58 140h44" strokeDasharray="3 4" />
      </g>
      <rect x="228" y="62" width="28" height="28" rx="7" className={lit} />
      <path d="m236 76 4.5 4.5 8-9" className="fill-none stroke-highlight-foreground" strokeWidth="1.75" />
    </>
  );
}

/** Two browser windows that share nothing, the front one in use. */
function BrowserArt() {
  return (
    <>
      <g className={line}>
        <rect x="52" y="28" width="140" height="92" rx="9" strokeDasharray="4 4" />
        <path d="M52 48h140" strokeDasharray="4 4" />
        <rect x="124" y="60" width="144" height="94" rx="9" className="fill-background" />
        <path d="M124 80h144M168 98h82M168 110h60M168 122h70" />
        <circle cx="136" cy="70" r="2.5" />
        <circle cx="145" cy="70" r="2.5" />
        <circle cx="154" cy="70" r="2.5" />
      </g>
      <circle cx="146" cy="104" r="10" className={lit} />
    </>
  );
}

/** An agent in the middle of a ring of things to reach, one of them opened to it. */
function AgentArt() {
  return (
    <>
      <g className={line}>
        <circle cx="160" cy="90" r="62" strokeDasharray="4 5" />
        <path d="M160 68V28M182 90h40M160 112v40M138 90H98" />
        <rect x="138" y="68" width="44" height="44" rx="10" className="fill-background" />
        <path d="m152 84 6 6-6 6M162 97h9" strokeWidth="1.75" />
        <circle cx="160" cy="28" r="9" className="fill-background" />
        <circle cx="160" cy="152" r="9" className="fill-background" />
        <circle cx="98" cy="90" r="9" className="fill-background" />
      </g>
      <circle cx="222" cy="90" r="9" className={lit} />
    </>
  );
}

const drawings = { mail: MailArt, browser: BrowserArt, agent: AgentArt } as const;

export function DocsCardArt({ art }: { art: keyof typeof drawings }) {
  const Drawing = drawings[art];
  return (
    <Canvas viewBox="0 0 320 180" className="block w-full">
      <Drawing />
    </Canvas>
  );
}

/** The band behind the title: windows, letters and a phone in outline, fading out towards the words. */
export function DocsHeroArt() {
  return (
    <Canvas
      viewBox="0 0 960 200"
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-x-0 top-0 h-52 w-full [mask-image:linear-gradient(to_bottom,black_25%,transparent_95%)]"
    >
      <g className="fill-none stroke-border">
        <path d="M0 40h960M0 120h960M120 0v200M360 0v200M600 0v200M840 0v200" strokeDasharray="2 6" />
        <rect x="42" y="24" width="150" height="104" rx="10" />
        <path d="M42 46h150M92 46v82M106 64h70M106 78h52M106 92h62" />
        <rect x="236" y="60" width="96" height="64" rx="8" />
        <path d="m240 66 44 31 44-31" />
        <rect x="378" y="18" width="204" height="130" rx="12" />
        <path d="M378 42h204M446 42v106" />
        <circle cx="514" cy="94" r="30" strokeDasharray="4 5" />
        <rect x="628" y="30" width="62" height="112" rx="12" />
        <path d="M650 38h18M640 58h38M640 72h26M640 86h32" />
        <rect x="736" y="52" width="180" height="82" rx="10" />
        <path d="m752 76 9 8-9 8M770 94h28" />
      </g>
    </Canvas>
  );
}

function Canvas({
  children,
  ...props
}: {
  children: ReactNode;
  viewBox: string;
  preserveAspectRatio?: string;
  className: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}
