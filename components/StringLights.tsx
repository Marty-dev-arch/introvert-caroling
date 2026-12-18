const WIDTH = 1200;
const SPAN = 200;
const HOOK_Y = 10;
const SAG_Y = 70;

type Pt = { x: number; y: number };

const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => ({
  x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
  y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
});

const slope = (a: Pt, c: Pt, b: Pt, t: number) => {
  const dx = 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x);
  const dy = 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

const round = (n: number) => Math.round(n * 100) / 100;

const BULB_COLORS = ["var(--lantern)", "var(--bulb)", "var(--accent)"];

const scallops = Array.from({ length: WIDTH / SPAN }, (_, i) => {
  const a = { x: i * SPAN, y: HOOK_Y };
  const b = { x: (i + 1) * SPAN, y: HOOK_Y };
  const c = { x: a.x + SPAN / 2, y: SAG_Y };
  return { a, b, c };
});

const wire = scallops
  .map(({ a, b, c }, i) => `${i ? "" : `M${a.x} ${a.y} `}Q${c.x} ${c.y} ${b.x} ${b.y}`)
  .join(" ");

const bulbs = scallops.flatMap(({ a, b, c }) =>
  [0.22, 0.5, 0.78].map((t) => {
    const p = quad(a, c, b, t);
    return { x: round(p.x), y: round(p.y), angle: round(slope(a, c, b, t)) };
  }),
);

/** A draped string of Christmas lights above the footer. */
export function StringLights({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} 90`}
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className={`block h-auto min-h-20 w-full ${className}`}
    >
      <path d={wire} fill="none" stroke="var(--wire)" strokeWidth="2.5" />
      {bulbs.map((bulb, i) => (
        <g key={i} transform={`translate(${bulb.x} ${bulb.y}) rotate(${bulb.angle})`}>
          <rect x="-4" y="0" width="8" height="6" rx="1.5" fill="var(--wire)" />
          <ellipse
            className="bulb"
            cx="0"
            cy="15"
            rx="6.5"
            ry="10"
            color={BULB_COLORS[i % BULB_COLORS.length]}
            fill="currentColor"
          />
          <ellipse cx="-2" cy="11" rx="1.6" ry="3" fill="#fff" fillOpacity="0.7" />
        </g>
      ))}
    </svg>
  );
}
