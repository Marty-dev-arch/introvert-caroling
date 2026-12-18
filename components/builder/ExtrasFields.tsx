"use client";

import { useId } from "react";
import { INSTRUMENT_NAMES, bandFor } from "@/lib/band";
import { LANGUAGES, STAGE_COPY, type Language } from "@/lib/stage-copy";

/** Instruments on or off: the carolers play along, or sing on their own. */
export function BandSwitch({
  on,
  size,
  onChange,
}: {
  on: boolean;
  size: number;
  onChange: (on: boolean) => void;
}) {
  const id = useId();
  const names = bandFor(Math.max(size, 1)).map((i) => INSTRUMENT_NAMES[i]);
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  return (
    <div className="band-switch">
      <div className="min-w-0">
        <label htmlFor={id} className="block font-extrabold">
          <span aria-hidden="true">🥁 </span>Instruments
        </label>
        <p id={`${id}-hint`} className="text-sm text-ink-soft">
          {on
            ? `Your carolers play the ${list} along with the song.`
            : "Your carolers sing on their own, voices only."}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={`${id}-hint`}
        onClick={() => onChange(!on)}
        className="switch"
      >
        <span aria-hidden="true" className="switch-knob" />
        <span className="sr-only">{on ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

/** The language of the friend's carol page. They can still switch it there. */
export function LanguageChoice({ value, onChange }: { value: Language; onChange: (next: Language) => void }) {
  const id = useId();
  return (
    <fieldset className="grid gap-3">
      <legend className="font-extrabold">Their carol page is in</legend>
      <p className="-mt-1 text-sm text-ink-soft">
        Words on the page, like &ldquo;Tao po!&rdquo; and the buttons. Carols are sung as they are. Your
        friend can switch.
      </p>
      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((lang) => (
          <label key={lang} className="builder-choice">
            <input
              type="radio"
              name={`${id}-lang`}
              value={lang}
              checked={value === lang}
              onChange={() => onChange(lang)}
              className="sr-only"
            />
            {STAGE_COPY[lang].languageName}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
