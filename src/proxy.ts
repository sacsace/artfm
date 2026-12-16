import { NextRequest, NextResponse } from "next/server";
import { indexable } from "./lib/storage";

export function proxy(req: NextRequest) {
  const res = NextResponse.next();
  if (!indexable() || /^\/(admin|api|uploads)(\/|$)/.test(req.nextUrl.pathname))
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
export const config = { matcher: ["/((?!_next/).*)"] };
