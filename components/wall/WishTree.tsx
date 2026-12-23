import { Parol } from "@/components/Parol";
import { Horizon } from "@/components/realm/Scenery";
import { Moon, SantaSleigh } from "@/components/realm/Sleigh";
import type { Scene, Wish } from "@/lib/wall";
import { WishBox } from "./WishBox";

const branches = [6, 5, 4, 3, 2];
const places = [...branches].reverse().flatMap((n, row) => Array.from({ length: n }, (_, i) => ({
  x: 200 + (i - (n - 1) / 2) * 58,
  y: 122 + row * 59 - Math.abs(i - (n - 1) / 2) * 7,
})));

function Evergreen() {
  return (
    <svg viewBox="0 0 400 420" className="absolute inset-0 size-full" aria-hidden="true">
      <ellipse cx="200" cy="400" rx="142" ry="9" fill="#090e2b" />
      <path d="M179 331h42l6 67h-54Z" fill="#915337" stroke="#15142d" strokeWidth="4" />
      {branches.map((n, row) => (
        <g key={n} transform={`translate(200 ${373 - row * 59}) scale(${(n * 29 + 19) / 190} 1)`}
          strokeLinejoin="round" strokeLinecap="round">
          <path d="M0 -120 Q-94 -82 -190 -22 L-169 -18 -183 -4 Q-138 6 -115 -5 L-127 6 Q-78 16 -43 7 L-51 18 Q0 28 51 18 L43 7 Q78 16 127 6 L115 -5 Q138 6 183 -4 L169 -18 190 -22 Q94 -82 0 -120Z"
            fill={row % 2 ? "#126461" : "#135153"} stroke="#0b2639" strokeWidth="5" />
          <path d="M0 -119Q-100 -72 -190 -22Q-145 -17 -112 -44L-121 -28Q-60 -50 -30 -75L-49 -50L0 -77L49 -50L30 -75Q60 -50 121 -28L112 -44Q145 -17 190 -22Q100 -72 0 -119Z"
            fill="#a4dbd6" />
          <path d="M0 -120 Q-95 -80 -190 -22 Q-157 -25 -105 -60 L-117 -44 Q-41 -84 0 -102 Q41 -84 117 -44 L105 -60 Q157 -25 190 -22 Q95 -80 0 -120Z" fill="#fff2d6" />
          <path d="M-154 -40 Q-100 -6 -54 -33 Q0 -2 54 -33 Q100 -6 154 -40" fill="none" stroke="#efc477" strokeWidth="2.8" />
          {Array.from({ length: 13 }, (_, i) => (
            <circle key={i} cx={25 * (i - 6)} cy={[-39,-27,-23,-25,-31,-20,-17,-20,-31,-25,-23,-27,-39][i]}
              r={i % 2 ? 3.3 : 4.3} fill={["#ffe094","var(--bulb)","#fff1cf","var(--lantern)"][i % 4]} />
          ))}
          <path d="M-159 -6l31 -5m26 11 42 -6m31 13 28 -3m161 -10 -31 -5m-26 11 -42 -6m-31 13 -28 -3"
            fill="none" stroke="#46ac94" strokeWidth="3.5" />
        </g>
      ))}
    </svg>
  );
}

export function WishTree({ scene, open, selected, fresh }: {
  scene: Scene | null; open: (w: Wish) => void; selected?: string; fresh?: string;
}) {
  return (
    <div className="wish-landscape">
      <Moon />
      <div className="sleigh-flight"><SantaSleigh className="block w-full" /></div>
      <Horizon className="absolute inset-x-0 bottom-0 h-48 w-full" />
      <svg className="wish-village" viewBox="0 0 1440 95" aria-hidden="true">
        {[[168,48,1],[224,59,.75],[325,56,.9],[364,46,1.3],[440,58,.8],[985,57,.85],
          [1037,46,1.25],[1136,57,.95],[1190,50,1.1],[1248,61,.7]].map(([x,y,s],i) =>
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 0L20 -16 40 0V29H0Z" fill="#111637" />
            <path d="M-4 1L20 -18 44 1" fill="none" stroke="#cbc8f3" strokeWidth="4" strokeLinejoin="round" />
            <path d="M6 7h7v9H6zM27 7h7v9h-7z" fill="#ffdc8b" />
            <path d="M20 -12l2 5 5 1-4 3 2 6-5-3-5 3 2-6-4-3 5-1Z" fill={i%2 ? "var(--bulb)" : "#ffd583"} />
          </g>)}
      </svg>
      <div className="wish-pine">
        <Evergreen />
        <Parol className="absolute top-0 left-[37%] w-[26%]" />
        {scene?.ornaments.map((w,i) => (
          <button key={w.id} className="tree-wish" aria-haspopup="dialog"
            aria-label={`Open gift ${i + 1} from ${w.nickname || "Anonymous"}, ${w.category}`}
            data-found={selected === w.id} data-new={fresh === w.id} onClick={() => open(w)}
            style={{ left: places[i].x / 4 + "%", top: places[i].y / 4.2 + "%" }}>
            <WishBox colour={w.ornament} />
            {fresh === w.id && <i className="wish-meteor" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}
