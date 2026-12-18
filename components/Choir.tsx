import { Character } from "@/components/Character";
import { Instrument } from "@/components/Instrument";
import { instrumentAt } from "@/lib/band";
import { getCharacter } from "@/lib/characters";

type Props = {
  ids: readonly string[];
  state?: "still" | "idle" | "sing";
  /** Length of one beat; singers bounce once per beat. */
  beatSeconds?: number;
  className?: string;
  /** Width class for each singer. */
  size?: string;
  floor?: boolean;
  /** Load the singers right away (they're visible on first paint). */
  eager?: boolean;
  /** Give each caroler their instrument (lib/band.ts). */
  band?: boolean;
};

/**
 * The carolers standing side by side on a little stage. Each stands in a
 * `.singer` box, so dance moves (on the box) and their own idle move (on the
 * character) can play at the same time.
 */
export function Choir({
  ids,
  state = "idle",
  beatSeconds,
  className = "",
  size = "w-1/4 max-w-28",
  floor = true,
  eager = false,
  band = false,
}: Props) {
  const singers = ids.map(getCharacter).filter((c) => c !== undefined);
  return (
    <div
      className={`relative ${className}`}
      style={beatSeconds ? ({ "--beat": `${beatSeconds}s` } as React.CSSProperties) : undefined}
    >
      <div className="relative z-10 flex items-end justify-center gap-1 sm:gap-2">
        {singers.map((c, i) => (
          <div key={c.id} className={`singer relative ${size}`} data-state={state}>
            <Character
              character={c}
              state={state}
              delay={state === "sing" ? 0 : i * 230}
              className="w-full"
              eager={eager}
            />
            {band ? (
              <Instrument kind={instrumentAt(i)} className="absolute right-[-8%] bottom-[2%] w-[46%]" />
            ) : null}
          </div>
        ))}
      </div>
      {floor ? (
        <div
          aria-hidden="true"
          className="mx-auto -mt-3 h-5 w-4/5 rounded-[50%] bg-[color-mix(in_oklab,var(--primary),transparent_78%)]"
        />
      ) : null}
    </div>
  );
}
