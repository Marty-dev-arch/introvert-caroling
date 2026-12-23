"use client";

import { useId } from "react";
import { LIMITS } from "@/lib/payload";

export type MessageFields = { f: string; to: string; m: string; identity: "open" | "surprise" | "anonymous" };

type Props = {
  value: MessageFields;
  onChange: (patch: Partial<MessageFields>) => void;
};

export const inputClass =
  "w-full rounded-2xl bg-surface px-4 py-3 text-base text-ink ring-1 ring-[color-mix(in_oklab,var(--ink),transparent_80%)] placeholder:text-ink-soft focus:ring-3 focus:ring-primary focus:outline-none";

export function MessageForm({ value, onChange }: Props) {
  const id = useId();
  const messageLength = Array.from(value.m).length;

  return (
    <div className="grid gap-5">
      <fieldset>
        <legend className="font-extrabold">When should they see your name?</legend>
        <div className="mt-1 flex flex-wrap gap-x-5">
          {(["open", "surprise", "anonymous"] as const).map(identity => (
            <label key={identity} className="flex min-h-11 items-center gap-2">
              <input className="size-5 accent-primary" type="radio" name="identity"
                checked={value.identity === identity} onChange={() => onChange({ identity })} />
              {{ open: "Open", surprise: "Surprise", anonymous: "Anonymous" }[identity]}
            </label>
          ))}
        </div>
        <p className="text-sm text-ink-soft">
          {value.identity === "anonymous" ? "Both names and pamasko details stay out of the link. Leave identifying details out of your note too."
            : value.identity === "surprise" ? "Your name appears after the song. Anyone who decodes the link can still see it."
            : "Your name appears at the door and in link previews."}
        </p>
      </fieldset>
      {value.identity !== "anonymous" && <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-to`} className="mb-1.5 block font-extrabold">
            To
          </label>
          <input
            id={`${id}-to`}
            className={inputClass}
            value={value.to}
            maxLength={LIMITS.name}
            placeholder="Lola Nena"
            autoComplete="off"
            onChange={(e) => onChange({ to: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor={`${id}-from`} className="mb-1.5 block font-extrabold">
            From
          </label>
          <input
            id={`${id}-from`}
            className={inputClass}
            value={value.f}
            maxLength={LIMITS.name}
            placeholder="Your name"
            autoComplete="given-name"
            required
            onChange={(e) => onChange({ f: e.target.value })}
          />
        </div>
      </div>}

      <div>
        <label htmlFor={`${id}-msg`} className="mb-1.5 block font-extrabold">
          Message
        </label>
        <textarea
          id={`${id}-msg`}
          className={`${inputClass} min-h-28 resize-y`}
          value={value.m}
          maxLength={LIMITS.message * 2}
          rows={4}
          placeholder="Maligayang Pasko! Thank you for a wonderful year. 🎄"
          aria-describedby={`${id}-msg-count`}
          onChange={(e) => onChange({ m: e.target.value })}
        />
        <p
          id={`${id}-msg-count`}
          className={`mt-1 text-right text-sm tabular-nums ${messageLength > LIMITS.message ? "font-bold text-ink" : "text-ink-soft"}`}
        >
          {messageLength}/{LIMITS.message}
        </p>
      </div>
    </div>
  );
}
