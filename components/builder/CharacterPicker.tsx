"use client";

import { Character } from "@/components/Character";
import { CHARACTERS, MAX_CHOIR, type CharacterId } from "@/lib/characters";

type Props = {
  value: CharacterId[];
  /** Receives an updater so quick taps never overwrite each other. */
  onChange: (update: (current: CharacterId[]) => CharacterId[]) => void;
};

/** Adds a singer at the end of the line, or removes them. */
function toggleSinger(current: CharacterId[], id: CharacterId): CharacterId[] {
  if (current.includes(id)) return current.filter((v) => v !== id);
  return current.length < MAX_CHOIR ? [...current, id] : current;
}

export function CharacterPicker({ value, onChange }: Props) {
  const full = value.length >= MAX_CHOIR;

  const toggle = (id: CharacterId) => onChange((current) => toggleSinger(current, id));

  return (
    <div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
        {CHARACTERS.map((c) => {
          const spot = value.indexOf(c.id);
          const selected = spot > -1;
          const blocked = full && !selected;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={selected}
                disabled={blocked}
                onClick={() => toggle(c.id)}
                className={`relative flex w-full flex-col items-center rounded-3xl px-2 pt-3 pb-2 transition ${
                  selected
                    ? "bg-surface ring-3 ring-primary"
                    : "hover:bg-surface"
                } ${blocked ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
              >
                <Character character={c} className="w-16 sm:w-18" eager />
                <span className="mt-1.5 text-sm leading-tight font-extrabold">{c.name}</span>
                {selected ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-primary font-black text-sm text-on-primary"
                  >
                    {spot + 1}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-3 text-sm text-ink-soft">
        {value.length === 0
          ? "Pick at least one caroler."
          : full
            ? "Your choir is full. Tap a singer to swap them out."
            : `${value.length} of ${MAX_CHOIR} picked.`}
      </p>
    </div>
  );
}
