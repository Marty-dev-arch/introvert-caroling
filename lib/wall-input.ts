import { getCarol } from "./carols.ts";
import { isCharacterId, MAX_CHOIR } from "./characters.ts";
import { isThemeId } from "./themes.ts";
import { categories, gifts, reactions, reasons } from "./wall.ts";

const routes: Record<string, [string, string]> = {
  "GET ": ["list", "year category seed cursor size"],
  "GET scene": ["scene", "year id"],
  "GET summary": ["summary", "year ids"],
  "GET me": ["me", ""],
  "GET inbox": ["inbox", ""],
  "POST wishes": ["post", "request year body nickname category avatar ornament accepts challenge"],
  "PATCH wishes/:id": ["consent", "accepts"],
  "DELETE wishes/:id": ["remove", ""],
  "PUT wishes/:id/reaction": ["react", "kind"],
  "POST wishes/:id/carols": ["send", "request song choir theme message gift challenge"],
  "PATCH inbox/:id": ["read", ""],
  "DELETE inbox/:id": ["discard", ""],
  "POST reports": ["report", "id type reason challenge"],
  "POST blocks": ["block", "id"],
  "POST recovery": ["recover", ""],
  "POST recovery/redeem": ["redeem", "token"],
};
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
export class InputError extends Error {}

function requireValid(ok: unknown, message = "Check your selections and try again."): asserts ok {
  if (!ok) throw new InputError(message);
}

export function screen(raw: unknown, max: number) {
  requireValid(typeof raw === "string");
  const text = raw.normalize("NFKC").replace(/[\p{Cf}\p{Cc}]/gu, " ").replace(/\s+/g, " ").trim();
  requireValid(text && [...text].length <= max, "Enter a message within the character limit.");
  const lower = text.toLowerCase();
  const compact = lower.replace(/[\s_-]/g, "");
  requireValid(!/@|https?:|www\.|[\p{L}\d]\.[\p{L}]{2,}\b/u.test(lower) && compact.replace(/\D/g, "").length < 7
    && !/\b(?:gcash|maya payments?|paypal|venmo|cashapp|telegram|whatsapp|viber|messenger|instagram|dm me|text me|send (?:cash|money)|padala ng pera|pahingi ng pera|bayaran|donate|donations?)\b/.test(lower)
    && !/gca[s5]h|paypal|cashapp|paymaya/.test(compact),
    "Please leave out links, contact details and payment requests.");
  requireValid(!/\b(?:fuck\w*|shit|bitch|asshole|kys|kill yourself|putang? ina\w*|pakyu|gago|gaga|ulol|tangina\w*|bobo|tarantado|pakshet|mamatay ka)\b/i.test(lower)
    && !/putangina|pakyu|killyourself/.test(compact),
    "Please use kind words. Edit your message and try again.");
  return text;
}

export function parseWall(method: string, path: string, input: unknown) {
  const parts = path.split("/");
  const id = parts[1];
  if (id && uuid.test(id)) parts[1] = ":id";
  const route = routes[method + " " + parts.join("/")];
  requireValid(route && input && typeof input === "object" && !Array.isArray(input));
  const [op, fields] = route;
  const p = { ...input } as Record<string, unknown>;
  requireValid(Object.keys(p).every(key => key && fields.split(" ").includes(key)));
  if (parts[1] === ":id") p.id = id;
  if (["report","block","consent","remove","react","send","read","discard"].includes(op) || p.id !== undefined)
    requireValid(typeof p.id === "string" && uuid.test(p.id));
  if (p.year !== undefined || op === "post") {
    requireValid(/^\d{4}$/.test(String(p.year)));
    p.year = Number(p.year);
  }
  if (p.size !== undefined) requireValid(["6","12"].includes(String(p.size)));
  if (p.ids !== undefined) {
    requireValid(typeof p.ids === "string");
    const ids = p.ids.split(",");
    requireValid(ids.length <= 80 && ids.every(id => uuid.test(id)));
    p.ids = ids;
  }
  if (p.seed !== undefined) requireValid(/^\d{1,10}$/.test(String(p.seed)));
  if (p.cursor !== undefined) {
    requireValid(typeof p.cursor === "string" && p.cursor.length < 240);
    let cursor;
    try { cursor = JSON.parse(Buffer.from(p.cursor, "base64url").toString()); }
    catch { throw new InputError("Refresh the list and try again."); }
    requireValid(cursor && uuid.test(cursor.id) && /^-?\d{1,19}$/.test(cursor.rank)
      && typeof cursor.created === "string" && Number.isFinite(Date.parse(cursor.created)));
    p.cursor = cursor;
  }
  if (op === "post" || p.category !== undefined) requireValid(categories.includes(p.category as string));
  if (op === "post" || op === "send") requireValid(typeof p.request === "string" && uuid.test(p.request));
  if (op === "post" || op === "consent") requireValid(typeof p.accepts === "boolean");
  if (op === "post") {
    requireValid(isCharacterId(p.avatar) && isThemeId(p.ornament));
    p.body = screen(p.body, 200);
    p.nickname = p.nickname ? screen(p.nickname, 24) : null;
  }
  if (op === "send") {
    requireValid(typeof p.song === "string" && getCarol(p.song) && isThemeId(p.theme));
    requireValid(Array.isArray(p.choir) && p.choir.length >= 1 && p.choir.length <= MAX_CHOIR &&
      new Set(p.choir).size === p.choir.length && p.choir.every(isCharacterId), "Choose one to four singers.");
    requireValid(p.gift == null || (typeof p.gift === "string" && Object.hasOwn(gifts, p.gift)));
    p.message = screen(p.message, 150);
  }
  if (op === "react") requireValid(p.kind === null || (typeof p.kind === "string" && Object.hasOwn(reactions, p.kind)));
  if (op === "report") requireValid(["wish","delivery"].includes(p.type as string) && reasons.includes(p.reason as string));
  if (op === "redeem") requireValid(typeof p.token === "string" && /^[a-zA-Z0-9_-]{43}$/.test(p.token));
  const challenge = p.challenge;
  delete p.challenge;
  return { op, p, challenge };
}
