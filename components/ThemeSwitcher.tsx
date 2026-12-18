"use client";

import { useLayoutEffect } from "react";
import { CAROL_PATH, THEMES, THEME_STORAGE_KEY, isThemeId } from "@/lib/themes";
import { useTheme } from "@/lib/use-theme";

/** A row of Christmas ornaments, one per theme. Native radios give arrow-key support. */
export function ThemeSwitcher() {
  const [theme, setTheme] = useTheme();

  // React's dev-mode remount resets <html> attributes; re-apply the saved theme.
  // Not on a carol page: that wears the sender's theme (see CarolView).
  useLayoutEffect(() => {
    if (window.location.pathname === CAROL_PATH) return;
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemeId(saved)) document.documentElement.dataset.theme = saved;
    } catch {}
  }, []);

  return (
    <fieldset className="flex items-center">
      <legend className="sr-only">Theme colour</legend>
      {THEMES.map((t) => (
        <label
          key={t.id}
          title={t.name}
          className="ornament"
          style={{ "--swatch": t.swatch } as React.CSSProperties}
        >
          <input
            type="radio"
            name="theme"
            value={t.id}
            checked={theme === t.id}
            onChange={() => setTheme(t.id)}
            className="sr-only"
          />
          <span aria-hidden="true" className="ornament-ball" />
          <span className="sr-only">{t.name}</span>
        </label>
      ))}
    </fieldset>
  );
}
