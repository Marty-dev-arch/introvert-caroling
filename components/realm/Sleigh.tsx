/** One reindeer, mid-leap and facing right, in a 60×32 box. Its nose tip is at about (58.6, 9.8). */
const DEER_BODY =
  "M14 18 C14 13 22 12 30 13 C36 13 40 11 43 8 L46 4 C48 3 51 4 53 6 L58 8 C59.5 9 59.5 11 57 11.2 L51 11.5 C48 12 46 14 45.5 17 L47.5 19 L56 16.5 L58 18 L48.5 22 L44 23 L46.5 28.5 L44.5 29.5 L39 24.5 L24 24.5 L15 30 L12.5 29 L18.5 23.2 L8 24.2 L2 26.5 L1.2 24.8 L12 20.6 C12 19.6 13 18.6 14 18Z";
const DEER_ANTLERS =
  "M46.5 4.5 L44.5 -1.5 L41 -3.5 M44.5 -1.5 L45.5 -5.5 M48.5 4 L49.5 -1 L53 -2.5 M49.5 -1 L48.5 -5";
const DEER_TAIL = "M14 16.5 L9.5 13.5 L11.5 17.5Z";

function Deer({
  x,
  y,
  scale = 1,
  back = false,
}: {
  x: number;
  y: number;
  scale?: number;
  back?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={back ? 0.82 : 1}
    >
      <path d={DEER_BODY} />
      <path d={DEER_TAIL} />
      <path
        d={DEER_ANTLERS}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Three pairs, then Rudolph out in front: [x, y, back row?]. */
const TEAM: [number, number, boolean][] = [
  [128, 34, true],
  [120, 44, false],
  [192, 28, true],
  [184, 38, false],
  [256, 22, true],
  [248, 32, false],
];
const RUDOLPH: [number, number] = [318, 20];

/**
 * Santa's sleigh as a night-sky silhouette, with Rudolph's nose glowing red.
 * It crosses the moon from time to time (realm.css).
 */
export function SantaSleigh({ className = "" }: { className?: string }) {
  const nose = { x: RUDOLPH[0] + 58.6, y: RUDOLPH[1] + 9.8 };
  return (
    <svg
      viewBox="0 -12 400 112"
      className={`sleigh ${className}`}
      aria-hidden="true"
    >
      <g className="sleigh-team" fill="currentColor" color="var(--silhouette)">
        {/* reins from Santa's hands along the team */}
        <path
          d="M72 60 C120 62 170 54 210 48 S290 38 362 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        />

        {/* sack, sleigh and runner */}
        <path d="M10 58 C3 45 11 33 22 35 C31 36 34 46 30 58Z" />
        <path d="M18 36 L22 29 L25 36Z" />
        <path d="M6 80 L84 80 C93 80 97 71 92 64 C89 60 84 60 83 65 C82 69 79 71 75 71 L40 71 L35 56 L13 56 C8 56 6 60 6 65Z" />
        <path
          d="M2 89 L86 89 C99 89 104 80 97 75"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M20 89 L22 80 M66 89 L64 80"
          stroke="currentColor"
          strokeWidth="2.6"
        />

        {/* Santa: body, head, hat with its pompom, and the arm holding the reins */}
        <path d="M39 71 C37 58 43 50 51 50 C59 50 63 58 62 71Z" />
        <circle cx="51" cy="44" r="6.5" />
        <path d="M45 42 C46 33 55 30 61 35 L64 39 L58 40.5Z" />
        <circle cx="64.5" cy="40" r="2.6" />
        <path
          d="M57 56 L72 60"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {TEAM.map(([x, y, back]) => (
          <Deer
            key={`${x}-${y}`}
            x={x}
            y={y}
            scale={back ? 0.92 : 1}
            back={back}
          />
        ))}
        <Deer x={RUDOLPH[0]} y={RUDOLPH[1]} />
      </g>

      {/* Rudolph's nose */}
      <circle
        className="rudolph-glow"
        cx={nose.x}
        cy={nose.y}
        r="7"
        fill="#ff3b3b"
        opacity="0.35"
      />
      <circle
        className="rudolph-nose"
        cx={nose.x}
        cy={nose.y}
        r="2.8"
        fill="#ff4d4d"
      />
    </svg>
  );
}

/** A big winter moon for the sleigh to cross. */
export function Moon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={`moon ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="moon-face" cx="0.42" cy="0.38" r="0.65">
          <stop offset="0" stopColor="#fffbea" />
          <stop offset="0.7" stopColor="#f6e6b4" />
          <stop offset="1" stopColor="#e9cf8b" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill="url(#moon-face)" />
      <g fill="#e3c77f" opacity="0.45">
        <circle cx="70" cy="74" r="15" />
        <circle cx="128" cy="112" r="21" />
        <circle cx="92" cy="140" r="10" />
        <circle cx="138" cy="62" r="8" />
      </g>
    </svg>
  );
}
