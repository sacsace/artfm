import type { NextRequest } from "next/server";
import { z } from "zod";
import { addVisit } from "@/lib/storage";
import { sources } from "@/lib/traffic";
import { allowed, authenticated, body, error, failure, json, trusted } from "@/lib/server";

const view = z.object({ source: z.enum(sources) }).strict();
const cookie = "artfm_visit";

export async function POST(req: NextRequest) {
  if (!trusted(req)) return error("origin", 403);
  const agent = req.headers.get("user-agent") ?? "";
  if (authenticated(req) || /bot\b|spider|crawler|preview|slurp/i.test(agent))
    return new Response(null, { status: 204 });
  if (!allowed(req, "visits", 300)) return error("rate", 429);
  try {
    const parsed = view.safeParse(await body(req, 256));
    if (!parsed.success) return error("invalid");
    await addVisit({
      ...parsed.data,
      start: req.cookies.get(cookie)?.value !== "1",
    });
    // A single shared flag expires after 30 minutes of inactivity. No visitor ID.
    const response = json({ ok: true });
    response.cookies.set(cookie, "1", {
      path: "/api/visits",
      httpOnly: true,
      maxAge: 1800,
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https",
    });
    return response;
  } catch (err) {
    return failure(err);
  }
}
