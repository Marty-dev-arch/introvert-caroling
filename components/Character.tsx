import Image from "next/image";
import { SantaHat } from "@/components/SantaHat";
import type { Character as CharacterData, HatPlacement } from "@/lib/characters";

/** Places the shared Santa hat on a character, in % of the character box. */
function HatOn({ x, y, width, rotate }: HatPlacement) {
  return (
    <SantaHat
      className="pointer-events-none absolute"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${width}%`,
        transform: `translateX(-50%) rotate(${rotate}deg)`,
      }}
    />
  );
}

type Props = {
  character: CharacterData;
  /** "still" moves only on hover/press; "idle" loops gently; "sing" is for the performance. */
  state?: "still" | "idle" | "sing";
  /** Stagger looping animations so a choir doesn't move in lockstep. */
  delay?: number;
  className?: string;
  /** Load right away (visible on first paint). Default is lazy. */
  eager?: boolean;
};

export function Character({ character, state = "still", delay = 0, className = "", eager = false }: Props) {
  return (
    <div
      className={`character relative aspect-square ${className}`}
      data-anim={character.anim}
      data-state={state}
      style={{ "--delay": `${delay}ms` } as React.CSSProperties}
    >
      <div className="character-body relative size-full">
        <Image
          src={character.src}
          alt={`${character.name} caroler`}
          width={256}
          height={256}
          loading={eager ? "eager" : "lazy"}
          // Drawings (SVG) are already tiny and sharp at any size.
          unoptimized={character.src.endsWith(".svg")}
          className="size-full object-contain drop-shadow-[0_10px_12px_rgb(0_0_0/0.15)] select-none"
          draggable={false}
        />
        {"hat" in character && character.hat ? <HatOn {...character.hat} /> : null}
      </div>
      {state === "sing" ? (
        <>
          <span aria-hidden="true" className="sing-note">
            ♪
          </span>
          <span aria-hidden="true" className="sing-note sing-note-2">
            ♫
          </span>
        </>
      ) : null}
    </div>
  );
}
