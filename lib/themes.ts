/** The same night sky under every ornament, including link previews. */
const night = { paper: "#0f1433", ink: "#f3eee3" } as const;

export const THEMES = [
  { id: "candy", name: "Candy Cane", swatch: "#d7263d", accent: "#1f7a6d", ...night },
  { id: "mint", name: "Mint Frost", swatch: "#1fb5a6", accent: "#4b6fd6", ...night },
  { id: "strawberry", name: "Strawberry Milk", swatch: "#ff5c9d", accent: "#c27a00", ...night },
  { id: "ginger", name: "Gingerbread", swatch: "#a8551a", accent: "#c0392b", ...night },
  { id: "parol", name: "Midnight Parol", swatch: "#ffc94a", accent: "#ff6b8b", ...night },
] as const;

export function getTheme(id: string) {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "candy";

/** localStorage key for the visitor's own theme choice. */
export const THEME_STORAGE_KEY = "carol-theme";

const THEME_IDS: readonly string[] = THEMES.map((t) => t.id);

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && THEME_IDS.includes(value);
}

/** Path of the recipient page, which wears the sender's theme. */
export const CAROL_PATH = "/c";

/**
 * Runs in <head> before first paint so the theme never flashes.
 * - everywhere: the visitor's saved theme
 * - on /c: the theme inside the carol link (not saved)
 * Only known theme ids are applied; anything odd is ignored.
 */
export function serializeInlineScriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export const THEME_INIT_SCRIPT = `(function(){var ids=${serializeInlineScriptJson(THEME_IDS)},t=null;
try{t=localStorage.getItem(${serializeInlineScriptJson(THEME_STORAGE_KEY)})}catch(e){}
try{if(location.pathname===${serializeInlineScriptJson(CAROL_PATH)}){var d=new URLSearchParams(location.search).get("d");
if(d&&d.length<4000){var j=JSON.parse(atob(d.replace(/-/g,"+").replace(/_/g,"/")));if(j&&ids.indexOf(j.t)>-1)t=j.t}}}catch(e){}
if(ids.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)})()`;
