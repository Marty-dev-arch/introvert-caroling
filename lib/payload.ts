/**
 * A carol lives entirely in its link: /c?d=<base64url JSON>. No database.
 *
 * Everything decoded from a URL is untrusted. `normalizeCarol` is the single
 * gate: unknown ids fall back to defaults, text is trimmed and capped, and the
 * pamasko link must be a plain https URL, and a pamasko QR must be a valid
 * QR Ph code.
 *
 * Imports use .ts extensions so `node --test` can load this file directly.
 */
import { CAROLS, DEFAULT_CAROL } from "./carols.ts";
import { DEFAULT_CHOIR, MAX_CHOIR, isCharacterId, type CharacterId } from "./characters.ts";
import { isOpenDate } from "./lock.ts";
import { DEFAULT_SCENE, isSceneId, type SceneId } from "./scenes.ts";
import { DEFAULT_THEME, isThemeId, type ThemeId } from "./themes.ts";

export const PAYLOAD_VERSION = 1;

export const LIMITS = {
  name: 30,
  message: 200,
  link: 300,
  /** Longest QR Ph text we keep (EMVCo caps a payment QR at 512 characters). */
  qr: 512,
  /** Longest `d` param we will try to decode. */
  encoded: 4000,
} as const;

export type CarolPayload = {
  v: typeof PAYLOAD_VERSION;
  /** theme */
  t: ThemeId;
  /** choir, 1–4 character ids in stage order */
  ch: CharacterId[];
  /** song id */
  s: string;
  /** Missing on existing and open links. */
  identity?: "surprise" | "anonymous";
  /** from */
  f: string;
  /** to */
  to: string;
  /** message */
  m: string;
  /** optional starting scene behind the door; left out for the front porch */
  sc?: SceneId;
  /** optional "open on" date, YYYY-MM-DD: the door stays locked until the visitor's local midnight (lib/lock.ts) */
  od?: string;
  /** optional language of the carol page; left out for English. The visitor can still switch. */
  lg?: "tl";
  /** set to 1 when the carolers sing without their instruments; left out when they play along */
  nb?: 1;
  /** optional pamasko link (https only). Not used when a wallet number is set. */
  p?: string;
  /** optional pamasko wallet: which app… */
  w?: WalletKind;
  /** …and the Philippine mobile number for it, normalised to 09XXXXXXXXX… */
  n?: string;
  /** …and/or the text of the sender's own QR Ph code (see cleanQrPh). A wallet needs n, q or both. */
  q?: string;
};

/* ------------------------------------------------------------------ */
/* Pamasko by GCash / Maya number                                      */
/* ------------------------------------------------------------------ */

export const WALLETS = { gcash: "GCash", maya: "Maya" } as const;
export type WalletKind = keyof typeof WALLETS;

export function isWalletKind(value: unknown): value is WalletKind {
  return value === "gcash" || value === "maya";
}

/**
 * Philippine mobile number → "09XXXXXXXXX", or undefined.
 * Accepts 0917 123 4567, 0917-123-4567, +63 917 123 4567, 639171234567, 9171234567.
 */
export function cleanMobile(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 30) return undefined;
  let digits = value.replace(/[\s\-().]/g, "");
  if (/^\+639\d{9}$/.test(digits)) digits = "0" + digits.slice(3);
  else if (/^639\d{9}$/.test(digits)) digits = "0" + digits.slice(2);
  else if (/^9\d{9}$/.test(digits)) digits = "0" + digits;
  return /^09\d{9}$/.test(digits) ? digits : undefined;
}

/** "09171234567" → "0917 123 4567" */
export function formatMobile(number: string): string {
  return `${number.slice(0, 4)} ${number.slice(4, 7)} ${number.slice(7)}`;
}

/* ------------------------------------------------------------------ */
/* Pamasko by QR Ph code                                               */
/* ------------------------------------------------------------------ */
/*
 * GCash, Maya and Philippine banks share one QR standard, QR Ph (EMVCo
 * merchant-presented format). Its text is a list of fields, each a 2-digit id,
 * a 2-digit length and the value, ending in field 63: a CRC-16 checksum of
 * everything before it. We can't make one of these from a mobile number (the
 * account details inside come from the app), so the sender uploads their own and
 * we keep its text exactly as it is.
 */

/** CRC-16/CCITT-FALSE as 4 uppercase hex digits, the checksum QR Ph uses. */
export function crc16(text: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** Top-level fields in order, or undefined when the text isn't well-formed. */
function readFields(text: string): [id: string, value: string][] | undefined {
  const fields: [string, string][] = [];
  let i = 0;
  while (i < text.length) {
    const head = text.slice(i, i + 4);
    if (!/^\d{4}$/.test(head)) return undefined;
    const length = Number(head.slice(2));
    const value = text.slice(i + 4, i + 4 + length);
    if (value.length !== length) return undefined;
    fields.push([head.slice(0, 2), value]);
    i += 4 + length;
  }
  return fields;
}

const CONTROL_CHARS = /[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/;

/**
 * Returns the text of a valid Philippine payment QR (QR Ph), or undefined.
 * Checks the format, the PH country code and the checksum, so a mistyped or
 * edited code is dropped instead of shown to someone who might pay it.
 */
export function cleanQrPh(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text || text.length > LIMITS.qr || CONTROL_CHARS.test(text)) return undefined;
  const fields = readFields(text);
  if (!fields || fields.length < 3) return undefined;
  const [first] = fields;
  const last = fields[fields.length - 1];
  if (first[0] !== "00" || first[1] !== "01") return undefined; // payload format indicator
  if (last[0] !== "63" || last[1].length !== 4) return undefined; // checksum comes last
  if (crc16(text.slice(0, -4)) !== last[1].toUpperCase()) return undefined;
  if (!fields.some(([id, v]) => id === "58" && v === "PH")) return undefined;
  return text;
}

/** The account name a QR Ph code carries (field 59), cleaned for display. "" when absent. */
export function qrPhName(text: string): string {
  const name = readFields(text)?.find(([id]) => id === "59")?.[1];
  return cleanName(name ?? "");
}

/* ------------------------------------------------------------------ */
/* Text cleaning                                                       */
/* ------------------------------------------------------------------ */

// Control characters and bidi overrides (used to spoof text direction).
const UNSAFE_CHARS = /[\u0000-\u0009\u000B-\u001F\u007F‎‏‪-‮⁦-⁩]/g;

/** Caps by characters (code points), so emoji are never cut in half. */
function cap(text: string, max: number): string {
  const chars = Array.from(text);
  return chars.length > max ? chars.slice(0, max).join("") : text;
}

export function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  return cap(value.replace(UNSAFE_CHARS, "").replace(/\s+/g, " ").trim(), LIMITS.name).trim();
}

export function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/\r\n?/g, "\n")
    .replace(UNSAFE_CHARS, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cap(text, LIMITS.message).trim();
}

/**
 * Returns a safe https URL, or undefined. Rejects other protocols
 * (javascript:, data:, http:), embedded credentials and bare hostnames.
 */
export function cleanPamaskoLink(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  if (!raw || raw.length > LIMITS.link) return undefined;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:") return undefined;
  if (url.username || url.password) return undefined;
  if (!url.hostname.includes(".")) return undefined;
  return url.href.length > LIMITS.link ? undefined : url.href;
}

/* ------------------------------------------------------------------ */
/* Normalizing                                                         */
/* ------------------------------------------------------------------ */

const CAROL_IDS = new Set(CAROLS.map((c) => c.id));

export function cleanChoir(value: unknown): CharacterId[] {
  const ids = Array.isArray(value) ? value.filter(isCharacterId) : [];
  const unique = [...new Set(ids)].slice(0, MAX_CHOIR);
  return unique.length ? unique : [...DEFAULT_CHOIR];
}

/** Turns anything (decoded JSON, a saved draft) into a valid carol. */
export function normalizeCarol(input: unknown): CarolPayload {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const payload: CarolPayload = {
    v: PAYLOAD_VERSION,
    t: isThemeId(raw.t) ? raw.t : DEFAULT_THEME,
    ch: cleanChoir(raw.ch),
    s: typeof raw.s === "string" && CAROL_IDS.has(raw.s) ? raw.s : DEFAULT_CAROL,
    f: cleanName(raw.f),
    to: cleanName(raw.to),
    m: cleanMessage(raw.m),
  };
  if (raw.identity === "surprise" || raw.identity === "anonymous") payload.identity = raw.identity;
  // Links made before scenes existed (or with an unknown one) start on the porch.
  if (isSceneId(raw.sc) && raw.sc !== DEFAULT_SCENE) payload.sc = raw.sc;
  if (isOpenDate(raw.od)) payload.od = raw.od;
  if (raw.lg === "tl") payload.lg = "tl";
  if (raw.nb === 1 || raw.nb === true) payload.nb = 1;
  if (payload.identity === "anonymous") return { ...payload, f: "", to: "" };
  // One pamasko method per carol: a wallet (number and/or QR) wins over a link.
  const number = cleanMobile(raw.n);
  const qr = cleanQrPh(raw.q);
  if (isWalletKind(raw.w) && (number || qr)) {
    payload.w = raw.w;
    if (number) payload.n = number;
    if (qr) payload.q = qr;
  } else {
    const link = cleanPamaskoLink(raw.p);
    if (link) payload.p = link;
  }
  return payload;
}

/* ------------------------------------------------------------------ */
/* Encoding                                                            */
/* ------------------------------------------------------------------ */

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string): string {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) throw new Error("not base64url");
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function doorName(carol: CarolPayload, language: string = carol.lg ?? "en") {
  return carol.identity ? (language === "tl" ? "Isang kaibigan" : "Someone") : carol.f;
}

export function encodeCarol(payload: CarolPayload): string {
  const clean = normalizeCarol(payload);
  // Leave out empty optional fields to keep links short.
  const compact: Partial<CarolPayload> = { v: clean.v, t: clean.t, ch: clean.ch, s: clean.s };
  if (clean.identity) compact.identity = clean.identity;
  if (clean.identity !== "anonymous") compact.f = clean.f;
  if (clean.to) compact.to = clean.to;
  if (clean.m) compact.m = clean.m;
  if (clean.sc) compact.sc = clean.sc;
  if (clean.od) compact.od = clean.od;
  if (clean.lg) compact.lg = clean.lg;
  if (clean.nb) compact.nb = clean.nb;
  if (clean.p) compact.p = clean.p;
  if (clean.w) {
    compact.w = clean.w;
    if (clean.n) compact.n = clean.n;
    if (clean.q) compact.q = clean.q;
  }
  return toBase64Url(JSON.stringify(compact));
}

/**
 * Returns the carol, or null when the link is missing, mangled, from an
 * unknown future version, or lacks a required sender name.
 */
export function decodeCarol(encoded: string | null | undefined): CarolPayload | null {
  if (!encoded || encoded.length > LIMITS.encoded) return null;
  let data: unknown;
  try {
    data = JSON.parse(fromBase64Url(encoded));
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null || (data as { v?: unknown }).v !== PAYLOAD_VERSION) {
    return null;
  }
  const carol = normalizeCarol(data);
  return carol.f || carol.identity === "anonymous" ? carol : null;
}

export function carolPath(payload: CarolPayload): string {
  return `/c?d=${encodeCarol(payload)}`;
}
