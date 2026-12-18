/** Same numbers on every render, so the sky never shifts between server and client. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(2025);

const STARS = Array.from({ length: 80 }, (_, i) => ({
  x: Math.round(rand() * 1440),
  y: Math.round(rand() * 620),
  r: Math.round((0.5 + rand() * 1.3) * 10) / 10,
  twinkle: i % 7 === 0,
  delay: Math.round(rand() * 40) / 10,
}));

const MOTES = Array.from({ length: 14 }, (_, i) => ({
  left: Math.round(8 + rand() * 84),
  size: Math.round(3 + rand() * 4),
  duration: Math.round(9 + rand() * 8),
  delay: Math.round(rand() * 120) / 10,
  color: ["var(--gold-light)", "var(--frost)", "var(--gold)", "var(--ember)"][
    i % 4
  ],
}));

/** Stars across the night sky; a few twinkle. */
export function Starfield({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 620"
      preserveAspectRatio="xMidYMin slice"
      className={className}
      aria-hidden="true"
    >
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#fff"
          opacity={s.twinkle ? undefined : 0.35 + (s.r / 1.8) * 0.4}
          className={s.twinkle ? "star-twinkle" : undefined}
          style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
        />
      ))}
    </svg>
  );
}

/** Specks of light drifting up through the hero. */
export function Motes() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="mote"
          style={{
            left: `${m.left}%`,
            width: m.size,
            height: m.size,
            color: m.color,
            animationDuration: `${m.duration}s`,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

const PINES = [40, 78, 112, 168, 1238, 1282, 1318, 1372, 1410];
const LIGHTS: [number, number][] = [
  [486, 196],
  [503, 199],
  [520, 194],
  [884, 176],
  [902, 172],
  [1052, 168],
  [262, 199],
];

/** Snowy peaks, a ridge with village lights and pines. The short page headers fit the full skyline. */
export function Horizon({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 260"
      preserveAspectRatio={compact ? "none" : "xMidYMax slice"}
      className={className}
      aria-hidden="true"
    >
      <g className="horizon-far">
        <path
          d="M0 200 L120 120 L190 160 L300 70 L380 140 L470 100 L560 170 L680 60 L790 150 L880 110 L980 180 L1100 80 L1200 150 L1300 100 L1440 170 V260 H0Z"
          fill="#3b3a7c"
          fillOpacity="0.85"
        />
        <g fill="#d9dcff" fillOpacity="0.75">
          <path d="M300 70 L271 94 L283 90 L293 98 L303 91 L315 97 L327 94Z" />
          <path d="M680 60 L652 86 L664 82 L674 90 L686 83 L699 89 L712 86Z" />
          <path d="M1100 80 L1071 104 L1083 100 L1093 108 L1104 101 L1118 107 L1134 104Z" />
          <path d="M120 120 L105 130 L114 129 L121 134 L130 128 L135 130Z" />
          <path d="M1300 100 L1285 110 L1294 109 L1301 114 L1310 108 L1316 110Z" />
        </g>
      </g>
      <path
        d="M0 228 C160 180 260 200 380 172 S620 212 760 182 S1000 152 1140 190 S1360 172 1440 198 V260 H0Z"
        fill="#211f55"
      />
      <g fill="#ffd27a" className="village-lights">
        {LIGHTS.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="5" height="6" rx="1" />
        ))}
      </g>
      <path
        d="M0 250 C240 224 480 246 720 236 S1200 226 1440 248 V260 H0Z"
        fill="var(--night)"
      />
      <g fill="var(--night)">
        {PINES.map((x, i) => {
          const h = 34 + (i % 3) * 12;
          const base = 246;
          return (
            <path
              key={x}
              d={`M${x} ${base - h} L${x + h * 0.32} ${base - h * 0.45} H${x + h * 0.2} L${x + h * 0.42} ${base} H${x - h * 0.42} L${x - h * 0.2} ${base - h * 0.45} H${x - h * 0.32}Z`}
            />
          );
        })}
      </g>
    </svg>
  );
}

/** Section divider, also used in the live preview and on stage. */
export function Flourish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 16" className={`flourish ${className}`} aria-hidden="true">
      <path d="M0 8H102M138 8H240" stroke="currentColor" strokeWidth="2" />
      <path d="M120 0l3 5 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1Z" fill="var(--primary)" />
    </svg>
  );
}
