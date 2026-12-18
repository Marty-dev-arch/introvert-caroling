import { Character } from "@/components/Character";
import { getCharacter } from "@/lib/characters";

/* A cloud bank is drawn for the left edge in a 560×440 box and mirrored for the right. */
const W = 560;
const H = 440;

type Puff = [cx: number, cy: number, r: number];

/** Back to front. Each tier is a cluster of puffs (drawn as wide ellipses) with one gold outline around the whole cluster. */
const TIERS: { puffs: Puff[]; curls: Puff[]; fill: string; stroke: number }[] =
  [
    {
      puffs: [
        [30, 150, 100],
        [165, 120, 72],
        [262, 150, 56],
        [340, 188, 42],
        [150, 215, 95],
        [40, 300, 150],
      ],
      curls: [
        [262, 150, 56],
        [165, 120, 72],
      ],
      fill: "back",
      stroke: 3,
    },
    {
      puffs: [
        [10, 250, 92],
        [122, 238, 70],
        [218, 262, 58],
        [302, 292, 47],
        [372, 322, 36],
        [120, 340, 110],
        [0, 380, 140],
      ],
      curls: [
        [302, 292, 47],
        [122, 238, 70],
      ],
      fill: "mid",
      stroke: 3.5,
    },
    {
      puffs: [
        [0, 350, 84],
        [100, 342, 64],
        [188, 364, 52],
        [264, 388, 42],
        [330, 410, 32],
        [120, 450, 100],
        [0, 460, 130],
      ],
      curls: [
        [264, 388, 42],
        [188, 364, 52],
      ],
      fill: "front",
      stroke: 4,
    },
  ];

const round = (n: number) => Math.round(n * 10) / 10;

/** An inward curl inside a puff, the classic auspicious-cloud swirl. */
function curlPath([cx, cy, r]: Puff) {
  const R = r * 0.62;
  const x0 = cx - r * 0.08;
  const y0 = cy + r * 0.08;
  const turns = 1.6;
  const steps = 48;
  const start = Math.PI * 0.75; // the tail starts lower left
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const angle = start + t * turns * Math.PI * 2;
    const radius = R * (1 - t * 0.88);
    return `${i ? "L" : "M"}${round(x0 + radius * Math.cos(angle))} ${round(y0 + radius * Math.sin(angle))}`;
  }).join(" ");
}

/** The gold-edged cloud drawing, for the left edge (mirrored for the right). */
export function CloudArt({
  mirrored,
  idPrefix,
}: {
  mirrored: boolean;
  idPrefix: string;
}) {
  const grad = (name: string) => `${idPrefix}-${name}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="cloud-art absolute inset-0 size-full"
      style={mirrored ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={grad("back")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfc9f5" />
          <stop offset="1" stopColor="#7f78bd" />
        </linearGradient>
        <linearGradient id={grad("mid")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eeebff" />
          <stop offset="1" stopColor="#a9a2db" />
        </linearGradient>
        <linearGradient id={grad("front")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6d1f4" />
        </linearGradient>
      </defs>

      {TIERS.map((tier, t) => (
        <g key={t}>
          {/* outline: the same puffs stroked, then covered by their fill so only the outer edge shows */}
          <g
            fill="none"
            stroke="var(--gold)"
            strokeWidth={tier.stroke * 2}
            strokeOpacity={0.55 + t * 0.2}
          >
            {tier.puffs.map(([cx, cy, r], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx={r * 1.22} ry={r * 0.84} />
            ))}
          </g>
          <g fill={`url(#${grad(tier.fill)})`}>
            {tier.puffs.map(([cx, cy, r], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx={r * 1.22} ry={r * 0.84} />
            ))}
          </g>
          <g
            fill="none"
            stroke="var(--gold)"
            strokeWidth={tier.stroke * 0.8}
            strokeLinecap="round"
            strokeOpacity={0.6 + t * 0.15}
          >
            {tier.curls.map((puff, i) => (
              <path key={i} d={curlPath(puff)} />
            ))}
          </g>
        </g>
      ))}
    </svg>
  );
}

/** A caroler riding the cloud: position and width in the 560×440 drawing's units. */
type Rider = { id: string; x: number; y: number; w: number; delay: number };

const RIDERS: Record<"left" | "right", Rider[]> = {
  left: [
    { id: "bunny", x: 128, y: -8, w: 84, delay: 300 },
    { id: "teddybear", x: 70, y: 185, w: 116, delay: 0 },
  ],
  right: [
    { id: "owl", x: 128, y: -6, w: 84, delay: 500 },
    { id: "fox", x: 70, y: 187, w: 116, delay: 200 },
  ],
};

/**
 * A cloud bank on one side of the hero, with two carolers riding it.
 * On load the banks part like curtains; while scrolling they fly off outward (realm.css).
 */
export function CloudBank({ side }: { side: "left" | "right" }) {
  const mirrored = side === "right";
  return (
    <div className={`cloud-bank cloud-bank-${side}`} aria-hidden="true">
      <div className="cloud-drift relative size-full">
        <CloudArt mirrored={mirrored} idPrefix={`cloud-${side}`} />
        {RIDERS[side].map((r) => {
          const character = getCharacter(r.id);
          if (!character) return null;
          const left = mirrored ? W - r.x - r.w : r.x;
          return (
            <div
              key={r.id}
              className="absolute"
              style={{
                left: `${(left / W) * 100}%`,
                top: `${(r.y / H) * 100}%`,
                width: `${(r.w / W) * 100}%`,
              }}
            >
              <Character
                character={character}
                state="idle"
                delay={r.delay}
                className="w-full"
                eager
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
