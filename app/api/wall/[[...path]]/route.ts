import { createHash, createHmac, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { InputError, parseWall } from "@/lib/wall-input";

const localPort = process.env.NODE_ENV === "development" && !process.env.VERCEL && process.env.WALL_LOCAL_PORT;
const secure = process.env.NODE_ENV === "production";
const cookie = secure ? "__Host-wall" : "wall-dev";
const token = () => randomBytes(32).toString("base64url");
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const reply = (data: unknown, status = 200) => NextResponse.json(data, {
  status, headers: { "Cache-Control": "private, no-store", "Vary": "Cookie" },
});
const offline = () => reply({ error: "The Wish Wall is unavailable. Please try again later." }, 503);

async function verified(action: string, response: unknown, hostname: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || typeof response !== "string" || !response || response.length > 2048) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body: new URLSearchParams({ secret, response }), signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) return false;
  const check = await res.json();
  return check.success === true && check.action === action && check.hostname === hostname;
}

async function handle(req: NextRequest) {
  const host = req.headers.get("host");
  const origin = req.headers.get("origin");
  const write = req.method !== "GET";
  if (write && (!host || origin !== req.nextUrl.protocol + "//" + host ||
    req.headers.get("content-type")?.split(";")[0] !== "application/json"))
    return reply({ error: "Please submit from the Wish Wall." }, 403);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!localPort && (!url?.startsWith("https://") || !key)) return offline();
  try {
    let input: unknown = Object.fromEntries(req.nextUrl.searchParams);
    if (write) {
      if (Number(req.headers.get("content-length")) > 8192) return reply({ error: "Message too long." }, 413);
      const text = await req.text();
      if (text.length > 8192) return reply({ error: "Message too long." }, 413);
      try { input = JSON.parse(text); } catch { throw new InputError("Invalid request."); }
    }
    const path = req.nextUrl.pathname.slice("/api/wall/".length);
    const { op, p, challenge } = parseWall(req.method, path, input);
    if (!localPort && ["post","send","report"].includes(op) &&
      !(await verified(op, challenge, new URL(origin!).hostname)))
      return reply({ error: "Complete the security check and try again." }, 403);

    const recovery = op === "recover" ? token() : undefined;
    if (recovery) p.link = hash(recovery);
    if (op === "redeem") {
      p.link = hash(String(p.token));
      delete p.token;
    }
    const candidate = token();
    const ip = process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for") : null;
    const signal = createHmac("sha256", localPort || key!).update(ip || "local").digest("hex");
    const res = await fetch(localPort ? "http://127.0.0.1:" + localPort : url + "/rest/v1/rpc/wall_api", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(9000),
      headers: { "Content-Type": "application/json", ...(!localPort && { apikey: key! }) },
      body: JSON.stringify({ op, p, signal, candidate: hash(candidate),
        session_key: hash(req.cookies.get(cookie)?.value ?? "") }),
    });
    if (!res.ok) return offline();
    const { session, status, ...data } = await res.json();
    if (data.error) return reply(data, status || 400);
    if (data.next) data.next = Buffer.from(JSON.stringify(data.next)).toString("base64url");
    const response = reply({ ...data, local: !!localPort, recovery });
    if (session) response.cookies.set(cookie, candidate, {
      secure, httpOnly: true, sameSite: "lax", path: "/", maxAge: 90 * 86400,
    });
    return response;
  } catch (err) {
    if (err instanceof InputError) return reply({ error: err.message }, 400);
    return offline();
  }
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
