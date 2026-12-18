"use client";

import { THEMES, type ThemeId } from "@/lib/themes";

type Props = {
  value: ThemeId;
  onChange: (next: ThemeId) => void;
};

/** Theme cards. The selected colour travels with the carol link. */
export function ThemePicker({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">Theme colour</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {THEMES.map((t) => (
          <label
            key={t.id}
            className="group cursor-pointer rounded-3xl p-2 transition hover:bg-surface has-checked:bg-surface has-checked:ring-3 has-checked:ring-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
          >
            <input
              type="radio"
              name="builder-theme"
              value={t.id}
              checked={value === t.id}
              onChange={() => onChange(t.id)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="relative block h-16 overflow-hidden rounded-2xl ring-1 ring-black/10"
              style={{ background: t.paper }}
            >
              <span
                className="absolute -right-3 -bottom-5 size-16 rounded-full transition-transform group-hover:scale-110"
                style={{ background: t.swatch }}
              />
              <span
                className="absolute top-3 left-3 size-4 rounded-full"
                style={{ background: t.swatch, opacity: 0.55 }}
              />
            </span>
            <span className="mt-2 block text-center text-sm font-extrabold">{t.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
