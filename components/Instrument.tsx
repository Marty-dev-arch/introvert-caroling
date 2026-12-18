import type { Instrument as InstrumentKind } from "@/lib/band";

/** A tambourine: wooden ring, skin, silver jingles and a red ribbon. */
function Tambourine() {
  const jingles = [0, 60, 120, 180, 240, 300].map((deg) => {
    const a = (deg * Math.PI) / 180;
    // Rounded so the server and the browser print the same numbers.
    const round = (n: number) => Math.round(n * 100) / 100;
    return { x: round(20 + Math.cos(a) * 14.5), y: round(20 + Math.sin(a) * 14.5), deg };
  });
  return (
    <>
      <path
        d="M31 30 C36 34 35 39 38 40"
        stroke="#e23a4b"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="14.5" fill="#f6e7c8" stroke="#b8763b" strokeWidth="4" />
      <circle cx="20" cy="20" r="9" fill="none" stroke="#e8d3a8" strokeWidth="1" />
      {jingles.map((j) => (
        <rect
          key={j.deg}
          x={Math.round((j.x - 2.6) * 100) / 100}
          y={Math.round((j.y - 1.6) * 100) / 100}
          width="5.2"
          height="3.2"
          rx="1.4"
          fill="#e9edf5"
          stroke="#8b93a7"
          strokeWidth="0.7"
          transform={`rotate(${j.deg + 90} ${j.x} ${j.y})`}
        />
      ))}
    </>
  );
}

/** A tin-can drum (lata), striped, with a stick. */
function Drum() {
  return (
    <>
      <path d="M8 14 V31 A12 4.5 0 0 0 32 31 V14Z" fill="#d7263d" />
      <path d="M8 19 H32 M8 25 H32" stroke="#fff3d2" strokeWidth="2.2" />
      <path d="M8 14 V31 A12 4.5 0 0 0 32 31 V14" fill="none" stroke="#8c1222" strokeWidth="1.2" />
      <ellipse cx="20" cy="14" rx="12" ry="4.5" fill="#f2e3c4" stroke="#c9a24f" strokeWidth="2" />
      <path d="M26 2 L19 13" stroke="#8a5a2b" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="19" cy="13" r="2" fill="#f6d36b" />
    </>
  );
}

/** A pair of maracas, crossed. */
function Maracas() {
  return (
    <>
      <path d="M13 22 L6 37" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" />
      <path d="M27 22 L34 37" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="15" cy="14" rx="8" ry="10" fill="#2fae6a" transform="rotate(-24 15 14)" />
      <ellipse cx="25" cy="14" rx="8" ry="10" fill="#f39a2b" transform="rotate(24 25 14)" />
      <g fill="#fff6d8">
        <circle cx="13" cy="11" r="1.4" />
        <circle cx="17" cy="16" r="1.4" />
        <circle cx="27" cy="11" r="1.4" />
        <circle cx="23" cy="16" r="1.4" />
      </g>
      <path d="M10 8 Q12 5 15 5" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.4" fill="none" />
      <path d="M25 5 Q28 5 30 8" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.4" fill="none" />
    </>
  );
}

/** Two jingle bells on a red bow with holly. */
function Bells() {
  return (
    <>
      <path d="M20 4 L11 15 M20 4 L29 15" stroke="#c0392b" strokeWidth="2" />
      <circle cx="11" cy="23" r="9" fill="#f2c14e" stroke="#b8862b" strokeWidth="1.2" />
      <circle cx="29" cy="23" r="9" fill="#f2c14e" stroke="#b8862b" strokeWidth="1.2" />
      <path d="M5 24 H17 M23 24 H35" stroke="#b8862b" strokeWidth="1.2" />
      <circle cx="11" cy="28" r="1.8" fill="#7a5512" />
      <circle cx="29" cy="28" r="1.8" fill="#7a5512" />
      <circle cx="8" cy="19" r="2" fill="#fff6d8" opacity="0.8" />
      <circle cx="26" cy="19" r="2" fill="#fff6d8" opacity="0.8" />
      <path d="M20 5 L13 1 L13 8Z M20 5 L27 1 L27 8Z" fill="#e23a4b" />
      <circle cx="20" cy="5" r="2.4" fill="#b51f33" />
      <path d="M14 9 Q17 7 20 10 Q23 7 26 9" fill="#2f8f4e" />
    </>
  );
}

const ART: Record<InstrumentKind, () => React.ReactElement> = {
  tambourine: Tambourine,
  drum: Drum,
  maracas: Maracas,
  bells: Bells,
};

/** The instrument a caroler holds. It moves to the beat while they sing (see .instrument in globals.css). */
export function Instrument({ kind, className = "" }: { kind: InstrumentKind; className?: string }) {
  const Art = ART[kind];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={`instrument ${className}`} data-kind={kind}>
      <Art />
    </svg>
  );
}
