"use client";

import { useId } from "react";
import type { SceneId } from "@/lib/scenes";

/*
 * What you see behind the open door. The carolers start on the front porch;
 * a magic trick takes them somewhere new. Each scene is one SVG in a 300×360
 * box (the doorway's 5:6), with the floor line at y = 223 so the carolers
 * always stand on the ground. Animated bits use classes from globals.css
 * ("Scenes behind the door").
 */

export { SCENES, SCENE_NAMES, nextScene, type SceneId } from "@/lib/scenes";

/** Makes gradient and filter ids unique to one drawing, so several scenes can share a page. */
type ArtProps = { u: (name: string) => string };

const FLOOR = 223;

/** Same numbers on every render, so server and client agree. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(1225);
const STARS = Array.from({ length: 22 }, () => ({
  x: Math.round(rand() * 300),
  y: Math.round(rand() * 150),
  r: Math.round((0.5 + rand()) * 10) / 10,
  d: Math.round(rand() * 30) / 10,
}));
const SNOW = Array.from({ length: 26 }, () => ({
  x: Math.round(rand() * 300),
  y: Math.round(rand() * 360),
  r: Math.round((0.8 + rand() * 1.6) * 10) / 10,
  d: Math.round(rand() * 60) / 10,
  s: Math.round((5 + rand() * 5) * 10) / 10,
}));
const BULB_COLOURS = ["#ff5a6e", "#ffd36b", "#5fe0a6", "#7cc8ff", "#ff9bd2"];

function Stars({ count = STARS.length, opacity = 1 }: { count?: number; opacity?: number }) {
  return (
    <g fill="#fff" opacity={opacity}>
      {STARS.slice(0, count).map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          className={i % 3 === 0 ? "scene-twinkle" : undefined}
          style={i % 3 === 0 ? { animationDelay: `${s.d}s` } : undefined}
        />
      ))}
    </g>
  );
}

/** Bulbs hanging from a sagging wire between two points. */
function StringLights({ y, sag, count = 11 }: { y: number; sag: number; count?: number }) {
  const at = (t: number) => ({ x: t * 300, y: y + sag * 4 * t * (1 - t) });
  return (
    <g>
      <path d={`M0 ${y} Q150 ${y + sag * 2} 300 ${y}`} stroke="#2a2340" strokeWidth="1.4" fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const p = at((i + 0.5) / count);
        const colour = BULB_COLOURS[i % BULB_COLOURS.length];
        return (
          <g key={i} className="scene-bulb" style={{ animationDelay: `${(i % 4) * 0.35}s` }}>
            <circle cx={p.x} cy={p.y + 6} r="7" fill={colour} opacity="0.25" />
            <ellipse cx={p.x} cy={p.y + 6} rx="2.6" ry="3.8" fill={colour} />
            <rect x={p.x - 1.6} y={p.y + 1} width="3.2" height="2.4" fill="#4a4560" />
          </g>
        );
      })}
    </g>
  );
}

/** A five-point parol star with a ring and tails. */
function Parol({
  x,
  y,
  size,
  colour,
  delay = 0,
}: {
  x: number;
  y: number;
  size: number;
  colour: string;
  delay?: number;
}) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? size : size * 0.45;
    return `${Math.round((x + Math.cos(a) * r) * 10) / 10},${Math.round((y + Math.sin(a) * r) * 10) / 10}`;
  }).join(" ");
  return (
    <g className="scene-swing" style={{ transformOrigin: `${x}px 0px`, animationDelay: `${delay}s` }}>
      <line x1={x} y1="0" x2={x} y2={y - size} stroke="#2a2340" strokeWidth="1" />
      <circle cx={x} cy={y} r={size * 1.6} fill={colour} opacity="0.18" />
      <circle cx={x} cy={y} r={size * 1.05} fill="none" stroke={colour} strokeWidth="1.4" opacity="0.8" />
      <polygon points={points} fill={colour} stroke="#fff6d8" strokeWidth="0.8" />
      <path
        d={`M${x - size * 0.35} ${y + size * 0.8} q-3 ${size * 0.8} 1 ${size * 1.6} M${x + size * 0.35} ${y + size * 0.8} q3 ${size * 0.8} -1 ${size * 1.6}`}
        stroke={colour}
        strokeWidth="1.4"
        fill="none"
      />
    </g>
  );
}

function Porch({ u }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={u("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2150" />
          <stop offset="1" stopColor="#2b2360" />
        </linearGradient>
        <linearGradient id={u("floor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3358" />
          <stop offset="1" stopColor="#3b2a48" />
        </linearGradient>
        <radialGradient id={u("glow")} cx="0.5" cy="0.12" r="0.45">
          <stop offset="0" stopColor="#ffe8a0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe8a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height={FLOOR} fill={`url(#${u("sky")})`} />
      <rect y={FLOOR} width="300" height={360 - FLOOR} fill={`url(#${u("floor")})`} />
      <rect width="300" height="360" fill={`url(#${u("glow")})`} />
      <Stars />
      <StringLights y={34} sag={10} count={9} />
      {/* poinsettias on both sides of the step */}
      {[26, 274].map((x) => (
        <g key={x}>
          <path d={`M${x - 14} ${FLOOR + 6} h28 l-4 20 h-20z`} fill="#8c5a33" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx={x}
              cy={FLOOR - 4}
              rx="5"
              ry="12"
              fill="#d7263d"
              transform={`rotate(${deg} ${x} ${FLOOR + 4}) translate(0 -6)`}
            />
          ))}
          <circle cx={x} cy={FLOOR + 2} r="3" fill="#ffd36b" />
        </g>
      ))}
    </>
  );
}

function Party({ u }: ArtProps) {
  const flags = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 0.5) / 9;
    return { x: t * 300, y: 16 + 22 * 4 * t * (1 - t), c: BULB_COLOURS[i % BULB_COLOURS.length] };
  });
  return (
    <>
      <defs>
        <linearGradient id={u("wall")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d2634" />
          <stop offset="1" stopColor="#5c1a28" />
        </linearGradient>
        <pattern id={u("stripes")} width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="9" height="18" fill="#ffffff" opacity="0.04" />
        </pattern>
        <radialGradient id={u("warm")} cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* wall, wainscot and wooden floor */}
      <rect width="300" height={FLOOR} fill={`url(#${u("wall")})`} />
      <rect width="300" height={FLOOR} fill={`url(#${u("stripes")})`} />
      <rect y={FLOOR - 26} width="300" height="26" fill="#4a1420" />
      <rect y={FLOOR - 27} width="300" height="3" fill="#c9a24f" opacity="0.7" />
      <rect y={FLOOR} width="300" height={360 - FLOOR} fill="#7a4a2a" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M0 ${FLOOR + 14 + i * 26} H300`} stroke="#5e381f" strokeWidth="2" />
      ))}
      <rect width="300" height="360" fill={`url(#${u("warm")})`} />

      {/* window with a parol, top right */}
      <rect x="196" y="58" width="74" height="92" rx="4" fill="#1b2150" stroke="#c9a24f" strokeWidth="4" />
      <path d="M233 58 V150 M196 104 H270" stroke="#c9a24f" strokeWidth="2.5" />
      <Stars count={6} opacity={0.6} />
      <Parol x={233} y={96} size={15} colour="#ffd36b" />

      {/* the tree, left */}
      <g>
        <rect x="52" y={FLOOR - 30} width="12" height="22" fill="#6b3f1f" />
        <path d={`M58 54 L98 120 H18Z`} fill="#2f8f4e" />
        <path d={`M58 90 L106 160 H10Z`} fill="#2a8046" />
        <path d={`M58 128 L112 ${FLOOR - 26} H4Z`} fill="#246f3d" />
        <path
          d="M24 112 Q60 128 94 110 M18 150 Q60 170 100 148 M12 186 Q60 206 106 184"
          stroke="#ffd36b"
          strokeWidth="1.6"
          fill="none"
        />
        {[
          [44, 104],
          [74, 112],
          [36, 142],
          [62, 152],
          [88, 140],
          [26, 180],
          [52, 190],
          [80, 186],
          [100, 176],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="4"
            fill={BULB_COLOURS[i % BULB_COLOURS.length]}
            className="scene-bulb"
            style={{ animationDelay: `${(i % 3) * 0.4}s` }}
          />
        ))}
        <polygon
          points="58,38 62,48 73,48 64,54 68,65 58,58 48,65 52,54 43,48 54,48"
          fill="#ffd36b"
          className="scene-twinkle"
        />
      </g>

      {/* presents under the tree */}
      <g>
        <rect x="76" y={FLOOR - 18} width="26" height="22" rx="2" fill="#2f6fd6" />
        <rect x="87" y={FLOOR - 18} width="4" height="22" fill="#ffd36b" />
        <rect x="102" y={FLOOR - 10} width="20" height="14" rx="2" fill="#e23a4b" />
        <rect x="110" y={FLOOR - 10} width="4" height="14" fill="#fff6d8" />
      </g>

      {/* bunting and balloons */}
      <path d="M0 16 Q150 60 300 16" stroke="#fff6d8" strokeWidth="1" fill="none" opacity="0.7" />
      {flags.map((f, i) => (
        <path key={i} d={`M${f.x - 9} ${f.y} h18 l-9 15z`} fill={f.c} />
      ))}
      {[
        [150, 70, "#ff5a6e"],
        [172, 62, "#ffd36b"],
        [160, 92, "#7cc8ff"],
      ].map(([x, y, c], i) => (
        <g key={i} className="scene-float" style={{ animationDelay: `${i * 0.7}s` }}>
          <path
            d={`M${x} ${Number(y) + 13} q-4 18 2 34`}
            stroke="#fff6d8"
            strokeWidth="0.8"
            fill="none"
            opacity="0.7"
          />
          <ellipse cx={x} cy={y} rx="10" ry="12.5" fill={String(c)} />
          <ellipse cx={Number(x) - 3} cy={Number(y) - 4} rx="2.5" ry="4" fill="#fff" opacity="0.45" />
        </g>
      ))}
    </>
  );
}

function Plaza({ u }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={u("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e1640" />
          <stop offset="1" stopColor="#35215e" />
        </linearGradient>
        <radialGradient id={u("glow")} cx="0.5" cy="0.55" r="0.4">
          <stop offset="0" stopColor="#ffbf66" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffbf66" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height={FLOOR} fill={`url(#${u("sky")})`} />
      <Stars />
      <path d="M248 40 a16 16 0 1 0 12 26 a13 13 0 1 1 -12 -26z" fill="#fff1c9" />
      <rect width="300" height="360" fill={`url(#${u("glow")})`} />

      {/* the church */}
      <g fill="#1a1438">
        <rect x="104" y="112" width="92" height={FLOOR - 112} />
        <path d="M96 116 L150 74 L204 116Z" />
        <rect x="186" y="62" width="30" height={FLOOR - 62} />
        <path d="M182 64 L201 36 L220 64Z" />
      </g>
      <path d="M150 80 V96 M143 87 H157" stroke="#ffd36b" strokeWidth="2.5" />
      <path d="M201 40 V52 M196 45 H206" stroke="#ffd36b" strokeWidth="2" />
      <g fill="#ffbf66">
        <path d={`M136 ${FLOOR} V176 a14 14 0 0 1 28 0 V${FLOOR}Z`} className="scene-glow" />
        <rect x="114" y="134" width="12" height="18" rx="6" />
        <rect x="174" y="134" width="12" height="18" rx="6" opacity="0.9" />
        <rect x="195" y="80" width="12" height="16" rx="6" opacity="0.85" />
        <circle cx="150" cy="126" r="8" />
      </g>

      {/* plaza stones */}
      <rect y={FLOOR} width="300" height={360 - FLOOR} fill="#3a2f4a" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M0 ${FLOOR + 12 + i * 26} H300`} stroke="#2c2340" strokeWidth="1.5" />
      ))}

      {/* parols hanging over the plaza */}
      <Parol x={34} y={58} size={14} colour="#ff5a6e" delay={0} />
      <Parol x={80} y={34} size={11} colour="#5fe0a6" delay={0.6} />
      <Parol x={266} y={118} size={13} colour="#ffd36b" delay={1.1} />
      <Parol x={240} y={150} size={9} colour="#ff9bd2" delay={0.3} />
      <StringLights y={FLOOR - 70} sag={6} count={12} />
    </>
  );
}

function Aurora({ u }: ArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={u("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#051528" />
          <stop offset="1" stopColor="#173a63" />
        </linearGradient>
        <linearGradient id={u("snow")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4ff" />
          <stop offset="1" stopColor="#c8d6f2" />
        </linearGradient>
        <filter id={u("blur")} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width="300" height="360" fill={`url(#${u("sky")})`} />
      <Stars />
      <g filter={`url(#${u("blur")})`} className="scene-aurora">
        <path
          d="M-20 70 C40 30 90 100 150 60 S250 40 320 80"
          stroke="#4dffb0"
          strokeWidth="18"
          fill="none"
          opacity="0.55"
        />
        <path
          d="M-20 100 C60 70 110 130 180 90 S270 80 320 110"
          stroke="#7a7bff"
          strokeWidth="14"
          fill="none"
          opacity="0.45"
        />
        <path
          d="M-20 50 C50 20 120 70 190 40 S280 30 320 50"
          stroke="#5fe0e0"
          strokeWidth="10"
          fill="none"
          opacity="0.4"
        />
      </g>
      {/* snowy hills and pines */}
      <path
        d={`M0 ${FLOOR - 30} Q70 ${FLOOR - 64} 150 ${FLOOR - 34} T300 ${FLOOR - 40} V${FLOOR} H0Z`}
        fill="#b9c9ea"
      />
      {[
        [30, FLOOR - 40, 44],
        [62, FLOOR - 50, 56],
        [238, FLOOR - 44, 50],
        [272, FLOOR - 36, 40],
      ].map(([x, y, h], i) => (
        <g key={i}>
          <path d={`M${x} ${y - h} L${x + h * 0.36} ${y} H${x - h * 0.36}Z`} fill="#1f4f4a" />
          <path
            d={`M${x} ${y - h} L${x + h * 0.16} ${y - h * 0.55} L${x} ${y - h * 0.62} L${x - h * 0.16} ${y - h * 0.55}Z`}
            fill="#f4f8ff"
          />
        </g>
      ))}
      <rect y={FLOOR} width="300" height={360 - FLOOR} fill={`url(#${u("snow")})`} />
      <g fill="#fff" className="scene-snow">
        {SNOW.map((f, i) => (
          <circle
            key={i}
            cx={f.x}
            cy={f.y - 360}
            r={f.r}
            style={{ animationDelay: `-${f.d}s`, animationDuration: `${f.s}s` }}
          />
        ))}
      </g>
    </>
  );
}

function Disco({ u }: ArtProps) {
  const tiles = Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 6 }, (_, col) => ({ row, col })),
  ).flat();
  const tileColours = ["#ff4fa3", "#4fd8ff", "#ffd34f", "#8b5bff", "#5fe0a6"];
  return (
    <>
      <defs>
        <linearGradient id={u("bg")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14082a" />
          <stop offset="1" stopColor="#2e0f4a" />
        </linearGradient>
        <radialGradient id={u("ball")} cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#b8c0d8" />
          <stop offset="1" stopColor="#5a607a" />
        </radialGradient>
      </defs>
      <rect width="300" height="360" fill={`url(#${u("bg")})`} />

      {/* sweeping spotlights */}
      {[
        ["#ff4fa3", 70, 0],
        ["#4fd8ff", 150, 1.2],
        ["#ffd34f", 230, 2.4],
      ].map(([c, x, d]) => (
        <path
          key={String(c)}
          d={`M${x} 0 L${Number(x) - 50} ${FLOOR + 40} H${Number(x) + 50}Z`}
          fill={String(c)}
          opacity="0.16"
          className="scene-beam"
          style={{ transformOrigin: `${x}px 0px`, animationDelay: `-${d}s` }}
        />
      ))}

      {/* mirror ball */}
      <line x1="150" y1="0" x2="150" y2="26" stroke="#8a86a8" strokeWidth="1.2" />
      <g className="scene-ball">
        <circle cx="150" cy="46" r="21" fill={`url(#${u("ball")})`} />
        <path
          d="M129 46 H171 M132 36 H168 M132 56 H168 M150 25 V67 M139 27 Q133 46 139 65 M161 27 Q167 46 161 65"
          stroke="#4a4f66"
          strokeWidth="0.8"
          fill="none"
        />
      </g>
      <g fill="#fff" className="scene-twinkle">
        <path d="M118 40 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
        <path d="M184 60 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" />
      </g>
      <Stars count={10} opacity={0.5} />

      {/* light-up dance floor */}
      <rect y={FLOOR} width="300" height={360 - FLOOR} fill="#1a0a2c" />
      {tiles.map(({ row, col }, i) => (
        <rect
          key={i}
          x={col * 50 + 2}
          y={FLOOR + 2 + row * 34}
          width="46"
          height="30"
          rx="3"
          fill={tileColours[(row * 2 + col) % tileColours.length]}
          className="scene-tile"
          style={{ animationDelay: `${((row + col) % 4) * 0.25}s` }}
        />
      ))}

      <StringLights y={12} sag={8} count={10} />
    </>
  );
}

const ART: Record<SceneId, (props: ArtProps) => React.ReactElement> = {
  porch: Porch,
  party: Party,
  plaza: Plaza,
  aurora: Aurora,
  disco: Disco,
};

/** The full backdrop for a scene, filling the doorway. */
export function SceneBackdrop({ scene, className = "" }: { scene: SceneId; className?: string }) {
  const Art = ART[scene];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (name: string) => `sc-${uid}-${name}`;
  return (
    <svg
      key={scene}
      viewBox="0 0 300 360"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`scene-backdrop absolute inset-0 size-full ${className}`}
    >
      <Art u={u} />
    </svg>
  );
}
