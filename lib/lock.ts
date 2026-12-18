/**
 * "Open on Christmas Eve": a carol can stay locked until a date the sender
 * picks. The date travels in the link as `od` ("YYYY-MM-DD") and is read in
 * the visitor's own time zone: the door opens at their local midnight.
 *
 * Imports use .ts extensions so `node --test` can load this file directly.
 */

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A real calendar date written as YYYY-MM-DD, in a sensible range. */
export function isOpenDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = DATE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 2020 || y > 2100) return false;
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

/** A local date as YYYY-MM-DD. */
export function dateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local midnight at the start of `od`. */
export function opensAt(od: string): Date {
  const [y, m, d] = od.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Milliseconds until the carol opens; 0 once it is open. */
export function msUntilOpen(od: string, now: Date): number {
  return Math.max(0, opensAt(od).getTime() - now.getTime());
}

/** Splits a duration for the countdown tiles. */
export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** The next `month`/`day` (1-based) on or after `today`, as YYYY-MM-DD. */
export function nextOccurrence(month: number, day: number, today: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const thisYear = `${today.getFullYear()}-${pad(month)}-${pad(day)}`;
  return thisYear >= dateKey(today) ? thisYear : `${today.getFullYear() + 1}-${pad(month)}-${pad(day)}`;
}

/** "Wednesday, December 24" in the given locale, without time-zone surprises. */
export function formatOpenDate(od: string, locale: string, { weekday = true } = {}): string {
  const [y, m, d] = od.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    weekday: weekday ? "long" : undefined,
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
