/** One wing reflected across the envelope. All the edges land on the same pixel grid. */
function Wing() {
  return (
    <g data-letter-wing="">
      <path d="M1 3h5v1h3v1h3v1h2v2h1v7H9v-1H7v-1H5v-2H4v-1H3V8H2V7H1z" />
      <path fill="#fffdf1" d="M2 4h4v1h3v1h3v1h1v1h1v6H9v-1H7v-1H6v-1h4v-1H6V9H4V8h4V7H5V6H3V5H2z" />
      <path fill="#b6d6f5" d="M11 8h2v6H9v-1H7v-1h4v-1h1V9h-1zM8 8h2v1H8z" />
    </g>
  );
}

export function FlyingLetter({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      data-slot="flying-letter"
      viewBox="0 0 46 22"
      fill="#122943"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <Wing />
      <g transform="translate(46 0) scale(-1 1)">
        <Wing />
      </g>
      <path d="M14 5h18v1h1v13h-1v1H14v-1h-1V6h1z" />
      <path fill="#fff4c8" d="M14 6h18v12H14z" />
      <path fill="#f6b34b" d="M14 18h18v1H14zm1-1h2v-1h2v-1h2v-1h4v1h2v1h2v1h2v1H15z" />
      <path fill="#fffef7" d="M14 6h18v1h-1v1h-2v1h-2v1h-2v1h-4v-1h-2V9h-2V8h-2V7h-1z" />
      <path
        fill="#926637"
        d="M14 7h1v1h2v1h2v1h2v1h-2v-1h-2V9h-2V8h-1zm18 0h-1v1h-2v1h-2v1h-2v1h2v-1h2V9h2V8h1zM14 17h1v-1h2v-1h2v-1h2v1h-2v1h-2v1h-2v1h-1zm18 0h-1v-1h-2v-1h-2v-1h-2v1h2v1h2v1h2v1h1z"
      />
      <path fill="#a72d36" d="M19 10h3v1h2v-1h3v4h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1z" />
      <path fill="#ff544a" d="M20 11h2v1h2v-1h2v2h-1v1h-1v1h-2v-1h-1v-1h-1z" />
      <path fill="#ffb68d" d="M20 11h1v1h-1z" />
    </svg>
  );
}

type Motif = "letter" | "lighthouse" | "coin" | "lock" | "desktop" | "terminal";

/** Tiny prints on the same seascape. The sky, ink and paper are part of the drawing in both themes. */
function Print({ motif }: { motif: Motif }) {
  switch (motif) {
    case "lighthouse":
      return (
        <>
          <path fill="#345768" d="M9 43v-4h5v-3h5v-2h4v-2h15v2h6v2h4v5h5v2z" />
          <path fill="#84b743" d="M14 38v-2h5v-2h4v-2h15v2h6v2h4v2h-6v-1H28v-1h-6v2z" />
          <path d="M22 35v-8h1v-8h-2v-3h3v-5h-1V9h2V7h3V5h4v2h3v2h2v2h-1v5h3v3h-2v8h1v8z" />
          <path fill="#fffdec" d="M24 33v-6h1v-8h10v8h1v6z" />
          <path fill="#bed1df" d="M32 33V19h3v8h1v6z" />
          <path fill="#f44c3a" d="M25 27v-5h10v5zM26 10V9h2V8h4v1h2v1z" />
          <path fill="#ffda4b" d="M26 12h8v4h-8z" />
          <path d="M29 35v-5h2v5zm0-23h1v4h-1z" />
        </>
      );
    case "lock":
      return (
        <>
          <path d="M18 37v-2h-2V18h5v-7h2V9h2V7h10v2h2v2h2v7h5v17h-2v2zM26 18h8v-6h-8z" fillRule="evenodd" />
          <path fill="#fffdec" d="M23 18v-6h2v-2h2V9h6v1h2v2h2v6h-2v-6h-2v-1h-6v1h-2v6z" />
          <path fill="#ffdc40" d="M18 20h24v13h-2v2H20v-2h-2z" />
          <path fill="#f1992f" d="M18 30h2v2h19V20h3v13h-2v2H20v-2h-2z" />
          <path fill="#fff8b4" d="M19 21h16v1H20v4h-1z" />
          <path d="M29 31v-3h-2v-4h2v-1h2v1h2v4h-2v3z" />
        </>
      );
    case "desktop":
    case "terminal":
      return (
        <>
          <path d="M16 37V9h2V7h24v2h2v28h-2v2H18v-2z" />
          <path fill="#fffdec" d="M18 9h24v26H18z" />
          <path fill="#b6c8d3" d="M18 34h22V9h2v28H18z" />
          <path d="M20 11h20v16H20zm13 19h6v1h-6z" />
          <path fill="#f04b36" d="M21 30h2v2h-2z" />
          {motif === "terminal" ? (
            <path fill="#ffdc40" d="M24 15h2v2h2v1h1v2h-1v1h-2v2h-2v-2h2v-1h1v-2h-1v-1h-2zm6 6h6v2h-6z" />
          ) : (
            <>
              <path fill="#81ccf7" d="M22 13h16v12H22z" />
              <path d="M25 16h2v3h-2zm8 0h2v3h-2zm-7 4h1v1h6v-1h1v2h-2v1h-4v-1h-2z" />
            </>
          )}
        </>
      );
    case "letter":
    case "coin":
      return (
        <>
          <path d="M13 12h34v23H13z" />
          <path fill="#fffdef" d="M15 14h30v19H15z" />
          <path fill="#b6d4e8" d="M15 33v-2h3v-2h3v-2h3v-2h12v2h3v2h3v2h3v2z" />
          <path d="M15 15h3v2h3v2h3v2h3v2h6v-2h3v-2h3v-2h3v-2h3v2h-3v2h-3v2h-3v2h-3v2h-6v-2h-3v-2h-3v-2h-3v-2h-3z" />
          {motif === "coin" ? (
            <g transform="translate(41 30)">
              <path d="M-10-5h2v-3h3v-2H5v2h3v3h2V5H8v3H5v2H-5V8h-3V5h-2z" />
              <path fill="#f49031" d="M-8-5h2v-1h1v-2H5v2h1v1h2V5H6v1H5v2H-5V6h-1V5h-2z" />
              <path fill="#ffdf47" d="M-8-5h2v-1h1v-2H5v2h1V2H4v2H2v2H-6V5h-2z" />
              <path fill="#ba5626" d="M-2-5h3v10h-3z" />
              <path fill="#fff8b4" d="M-6-4h2v2h-2z" />
            </g>
          ) : (
            <path fill="#f04b36" d="M26 24v-2h3v1h2v-1h3v4h-2v2h-4v-2h-2z" />
          )}
        </>
      );
  }
}

/** A postage stamp with the nine-square mark in its cancellation. The viewBox includes the ink on its left. */
export function PostageStamp({ motif, className }: { motif: Motif; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      data-slot="postage-stamp"
      data-postage={motif}
      viewBox="-27 -6 93 61"
      fill="#153354"
    >
      <g transform="rotate(7 30 24)">
        <rect width="60" height="48" fill="#fffef7" stroke="#fffef7" strokeWidth="3" strokeDasharray="1.6 1.4" />
        <path fill="#6ac2fd" d="M3 3h54v42H3z" />
        <path fill="#a8e2fe" d="M3 19h54v14H3z" />
        <path fill="#fffef7" d="M3 19v-4h3v-4h3V9h5v2h2v4h3v2h3v2zm37 5v-3h4v-3h5v-3h5v3h3v6z" />
        <path fill="#298ddd" d="M3 31h54v14H3z" />
        <path fill="#1661b5" d="M3 40h6v-1h8v1h6v2h12v-1h14v-2h8v6H3z" />
        <path fill="#e2feff" d="M3 31h54v1H3zm5 4h6v1H8zm36 2h9v1h-9zm-11 4h7v1h-7zM9 42h6v1H9z" />
        <Print motif={motif} />
      </g>
      <g transform="rotate(-9 3 35)" fill="none" stroke="currentColor" opacity=".65">
        <circle cx="3" cy="35" r="10.5" />
        <circle cx="3" cy="35" r="8.8" strokeWidth=".4" />
        <path strokeWidth=".85" d="M-26 31q4-3 9 0t9 0M-26 35q4-3 9 0t9 0M-26 39q4-3 9 0t9 0" />
        <path
          fill="currentColor"
          stroke="none"
          d="M-2 31h3v3h-3zm4 0h3v3H2zm5-1h3v3H7zm-9 5h3v3h-3zm4 0h3v3H2zm4 0h3v3H6zm-8 4h3v3h-3zm4 0h3v3H2zm4 0h3v3H6z"
          transform="translate(.6 6.4) scale(.8)"
        />
      </g>
    </svg>
  );
}
