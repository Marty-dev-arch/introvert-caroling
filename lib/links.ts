/**
 * "Carol back": a carol's finale links to the builder with the names swapped,
 * so the visitor can send one right back. Pure helpers, shared by both ends.
 *
 * Imports use .ts extensions so `node --test` can load this file directly.
 */

/** /create?to=<sender>&from=<recipient>: the visitor carols the sender back. */
export function replyHref(carol: { f: string; to: string }): string {
  const params = new URLSearchParams({ to: carol.f });
  if (carol.to) params.set("from", carol.to);
  return `/create?${params}`;
}

/** The names a "carol back" link brings, capped at `limit` characters. Missing ones stay undefined. */
export function namesFromLink(params: URLSearchParams, limit: number): { to?: string; f?: string } {
  const to = params.get("to");
  const from = params.get("from");
  return {
    ...(to !== null ? { to: to.slice(0, limit) } : {}),
    ...(from !== null ? { f: from.slice(0, limit) } : {}),
  };
}
