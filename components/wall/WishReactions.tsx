import { useEffect, useRef, useState } from "react";
import { reactions, type Wish } from "@/lib/wall";

const icons = {
  love: <>
    <path fill="#ff5874" d="M24 43 6 25C-5 11 13-2 24 11 35-2 53 11 42 25Z" />
    <path d="M9 17q0-7 7-7" stroke="#ffefda" strokeWidth="3" />
  </>,
  hugs: <>
    <circle cx="24" cy="22" r="18" fill="#ffd464" />
    <path d="M13 19q4-6 8 0m6 0q4-6 8 0M19 24q5 7 10 0" />
    <path fill="#ffa958" d="M22 42Q6 42 3 29q-1-6 5-3l6 5q-2-8 3-5l8 9 7-9q5-3 3 5l6-5q6-3 4 3-3 13-23 13Z" />
    <path d="m25 35-5 6" />
  </>,
  hope: <>
    <path d="M24 6V2m-9 7-3-4m21 4 3-4" stroke="#ffdc81" strokeWidth="3" />
    <path fill="#ffda9d" d="M24 34 12 44 4 34l9-8 5-12q2-6 6-2 4-4 6 2l5 12 9 8-8 10Z" />
    <path d="M24 12v22" />
    <path fill="#5bcfc1" d="m2 36 9-9 10 11-10 8Zm44 0-9-9-10 11 10 8Z" />
  </>,
  wish: <>
    <path d="M5 36q6-14 21-17" stroke="#79ddd6" strokeWidth="4" />
    <path d="M10 43q4-11 17-17" stroke="#ff829a" strokeWidth="4" />
    <path fill="#ffd460" d="m29 3 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" />
  </>,
};

type Props = {
  counts: Wish["reactions"];
  selected?: string;
  archived: boolean;
  onReact: (key: string) => Promise<boolean>;
};

export function WishReactions({ counts, selected, archived, onReact }: Props) {
  const timer = useRef<number>(undefined);
  const held = useRef(false);
  const [preview, setPreview] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  function release() {
    clearTimeout(timer.current);
    setPreview("");
  }

  return (
    <div className="wall-reactions" role="group" aria-label="Wish reactions">
      {Object.entries(reactions).map(([key, label]) => (
        <button key={key} type="button" aria-label={counts[key] ? label + ", " + counts[key] : label}
          aria-pressed={selected === key} aria-disabled={archived || pending}
          data-preview={preview === key}
          onContextMenu={e => e.preventDefault()}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            held.current = false;
            timer.current = window.setTimeout(() => {
              held.current = true;
              setPreview(key);
            }, 400);
          }}
          onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
          onClick={async e => {
            if (archived || pending || (e.detail && held.current)) return;
            const icon = e.currentTarget.querySelector("svg");
            setPending(true);
            const sent = await onReact(key);
            setPending(false);
            if (sent && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
              icon?.animate([
                { transform: "scale(.86)" },
                { transform: "translateY(-10px) rotate(-12deg) scale(1.24)", offset: .38 },
                { transform: "rotate(5deg)", offset: .78 },
                { transform: "none" },
              ], { duration: 420, easing: "ease-out" });
            }
          }}>
          <svg viewBox="0 0 48 48" width="34" height="34" fill="none" aria-hidden="true"
            stroke="#191630" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4">
            {icons[key as keyof typeof icons]}
          </svg>
          {counts[key] > 0 && <span className="reaction-count">{counts[key]}</span>}
          <span className="reaction-meaning" aria-hidden="true">{label}</span>
        </button>
      ))}
    </div>
  );
}
