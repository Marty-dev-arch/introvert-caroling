"use client";

import { useId, useState } from "react";
import { dateKey, formatOpenDate, isOpenDate, nextOccurrence } from "@/lib/lock";
import { inputClass } from "./MessageForm";

type Props = {
  /** YYYY-MM-DD, or "" to open any time. */
  value: string;
  onChange: (next: string) => void;
};

type Choice = "now" | "eve" | "day" | "pick";

/** When the friend can open the carol: any time, Christmas Eve, Christmas Day, or a date of the sender's choosing. */
export function OpenDateField({ value, onChange }: Props) {
  const id = useId();
  const today = new Date();
  const todayKey = dateKey(today);
  const eve = nextOccurrence(12, 24, today);
  const day = nextOccurrence(12, 25, today);
  const fromValue: Choice = !value ? "now" : value === eve ? "eve" : value === day ? "day" : "pick";
  // Once "Pick a date" is chosen it stays chosen, whatever the date box holds (even empty, or a 24th).
  const [picking, setPicking] = useState(fromValue === "pick");
  const choice: Choice = picking ? "pick" : fromValue;

  const options: { id: Choice; label: string }[] = [
    { id: "now", label: "Any time" },
    { id: "eve", label: "Christmas Eve" },
    { id: "day", label: "Christmas Day" },
    { id: "pick", label: "Pick a date" },
  ];

  function choose(next: Choice) {
    setPicking(next === "pick");
    if (next === "now") onChange("");
    if (next === "eve") onChange(eve);
    if (next === "day") onChange(day);
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="font-extrabold">
        When can they open it? <span className="font-normal text-ink-soft">(optional)</span>
      </legend>
      <p className="-mt-1 text-sm text-ink-soft">
        Make it a surprise: the door stays locked, with a countdown, until the day you pick. 🎁
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.id}
            className="builder-choice"
          >
            <input
              type="radio"
              name={`${id}-open`}
              value={o.id}
              checked={choice === o.id}
              onChange={() => choose(o.id)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>

      {choice === "pick" ? (
        <div>
          <label htmlFor={`${id}-date`} className="mb-1.5 block font-extrabold">
            Opens on
          </label>
          <input
            id={`${id}-date`}
            type="date"
            min={todayKey}
            value={value}
            onChange={(e) => onChange(isOpenDate(e.target.value) ? e.target.value : "")}
            className={`${inputClass} [color-scheme:dark] sm:max-w-64`}
          />
        </div>
      ) : null}

      {value && isOpenDate(value) ? (
        <p className="text-sm text-ink-soft">
          <span aria-hidden="true">🔒 </span>
          Locked until {formatOpenDate(value, "en-PH")}, at midnight where your friend is.
        </p>
      ) : null}
    </fieldset>
  );
}
