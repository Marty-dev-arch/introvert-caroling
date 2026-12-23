import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";

export type Call = { op: string; p: Record<string, unknown>; session_key: string; candidate: string; signal: string };

export async function localWall() {
  const db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(await readFile(new URL("../supabase/migrations/wish_wall.sql", import.meta.url), "utf8"));
  async function call({ op, p, session_key, candidate, signal }: Call) {
    const { rows } = await db.query<{ data: Record<string, unknown> }>(
      "select public.wall_api($1,$2,$3,$4,$5) data", [op, JSON.stringify(p), session_key, candidate, signal]
    );
    return rows[0].data;
  }
  return { db, call };
}
