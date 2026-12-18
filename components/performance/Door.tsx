"use client";

import { SceneBackdrop, type SceneId } from "./Scene";

function Wreath() {
  const leaves = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return { x: 50 + Math.cos(a) * 30, y: 50 + Math.sin(a) * 30, r: i % 2 ? 11 : 13 };
  });
  const berries = [20, 95, 160, 230, 300].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: 50 + Math.cos(a) * 31, y: 50 + Math.sin(a) * 31 };
  });
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="door-wreath">
      {leaves.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={i % 3 ? "#2f8f4e" : "#3fae62"} />
      ))}
      {berries.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="4" fill="#e23a4b" />
      ))}
      {/* bow */}
      <path d="M50 78 L34 70 L36 88 Z M50 78 L66 70 L64 88 Z" fill="#e23a4b" />
      <circle cx="50" cy="78" r="5" fill="#b51f33" />
    </svg>
  );
}

type Props = {
  open: boolean;
  onOpen: () => void;
  /** Who is waiting outside, for the button's accessible name. */
  from: string;
  /** The sign on the door. */
  sign?: string;
  /** The door button's accessible name, instead of the English default. */
  label?: string;
  /** Where the carolers are standing. */
  scene?: SceneId;
  /** Goes up by one for each magic trick, to replay the flash. */
  magic?: number;
  children: React.ReactNode;
};

/** An arched front door. The carolers stand outside; tapping opens it. */
export function Door({
  open,
  onOpen,
  from,
  sign = "Tap to open",
  label,
  scene = "porch",
  magic = 0,
  children,
}: Props) {
  return (
    <div className="relative">
      <div className="doorway" data-open={open}>
        <div className="doorway-scene" data-scene={scene}>
          <SceneBackdrop scene={scene} />
          {children}
          {scene === "porch" ? (
            <div aria-hidden="true" className="doormat">
              Maligayang Pasko
            </div>
          ) : null}
          {magic > 0 ? <span key={magic} aria-hidden="true" className="magic-flash" /> : null}
        </div>
        <button
          type="button"
          className="door"
          onClick={onOpen}
          disabled={open}
          tabIndex={open ? -1 : 0}
          aria-label={label ?? `Tap to open the door for ${from} and the carolers`}
        >
          <Wreath />
          <span aria-hidden="true" className="door-panel door-panel-top">
            <span className="door-sign">{sign}</span>
          </span>
          <span aria-hidden="true" className="door-panel door-panel-bottom" />
          <span aria-hidden="true" className="door-knob" />
        </button>
      </div>
      {!open ? (
        <>
          <span aria-hidden="true" className="knock-bubble knock-1">
            Knock!
          </span>
          <span aria-hidden="true" className="knock-bubble knock-2">
            Knock!
          </span>
        </>
      ) : null}
    </div>
  );
}
