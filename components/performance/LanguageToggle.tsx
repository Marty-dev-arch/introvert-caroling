"use client";

import { LANGUAGES, STAGE_COPY, type Language } from "@/lib/stage-copy";

/** English / Tagalog for the carol stage. */
export function LanguageToggle({ value, onChange }: { value: Language; onChange: (next: Language) => void }) {
  return (
    <div role="group" aria-label="Language / Wika" className="lang-toggle">
      {LANGUAGES.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className="lang-option"
        >
          {STAGE_COPY[id].languageName}
        </button>
      ))}
    </div>
  );
}
