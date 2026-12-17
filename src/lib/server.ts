import { createHmac, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { minPasswordLength, minSessionKeyLength } from "./adminPolicy";

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
export const error = (code: string, status = 400) => json({ error: code }, status);
export class RequestError extends Error {
  constructor(
    public code: string,
    public status = 400,
  ) {
    super(code);
  }
}
export const failure = (e: unknown) =>
  e instanceof RequestError ? error(e.code, e.status) : error("storage", 500);
export function trusted(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = req.headers.get("host");
    return new URL(origin).host === host || origin === process.env.SITE_URL;
  } catch {
    return false;
  }
}
export async function body(req: NextRequest, max = 800000) {
  if (!req.headers.get("content-type")?.startsWith("application/json")) throw new RequestError("invalid");
  const bytes = await limited(req, max);
  try {
    return JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new RequestError("invalid");
  }
}
export async function limited(req: NextRequest, max: number) {
  if (Number(req.headers.get("content-length")) > max) throw new RequestError("large", 413);
  const reader = req.body?.getReader();
  if (!reader) throw new RequestError("invalid");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new RequestError("large", 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
const counts = new Map<string, { until: number; count: number }>();
export function allowed(req: NextRequest, action: string, max: number) {
  const key = action + (req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local");
  const now = Date.now();
  for (const [k, v] of counts) if (now >= v.until) counts.delete(k);
  const entry = counts.get(key) || { until: now + 600000, count: 0 };
  counts.set(key, entry);
  return ++entry.count <= max;
}

const cookie = "artfm_session";
const seconds = 8 * 3600;
const secret = process.env.ADMIN_SECRET || "";
const password = process.env.ADMIN_PASSWORD || "";
export const configured =
  password.length >= minPasswordLength && secret.length >= minSessionKeyLength && secret !== password;
function same(a: string, b: string) {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}
const sign = (value: string) =>
  createHmac("sha256", secret)
    .update(password + "|" + value)
    .digest("base64url");
export function authenticated(req: NextRequest) {
  const [exp, nonce, sig] = (req.cookies.get(cookie)?.value || "").split(".");
  return !!(configured && nonce && sig && Number(exp) > Date.now() && same(sig, sign(exp + "." + nonce)));
}
export async function session(req: NextRequest, logout: boolean) {
  if (!logout) {
    if (!configured) return error("config", 503);
    if (!allowed(req, "login", 10)) return error("rate", 429);
    const input = await body(req, 2000);
    if (typeof input?.password !== "string" || !same(input.password, password)) return error("password", 401);
  }
  const token = Date.now() + seconds * 1000 + "." + randomBytes(24).toString("hex");
  const res = json({ ok: true });
  res.cookies.set(cookie, logout ? "" : token + "." + sign(token), {
    httpOnly: true,
    secure:
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https" ||
      !!process.env.RAILWAY_ENVIRONMENT_ID,
    path: "/",
    sameSite: "strict",
    maxAge: logout ? 0 : seconds,
  });
  return res;
}
