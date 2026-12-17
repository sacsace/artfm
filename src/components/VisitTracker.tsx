"use client";

import { useEffect, useRef } from "react";
import type { Source } from "@/lib/traffic";

// Only send a category. Never send search terms, campaign names or referring URLs.
function entrySource(): Source {
  const query = new URLSearchParams(location.search);
  const medium = query.get("utm_medium")?.toLowerCase();
  if (
    query.has("gclid") ||
    query.has("msclkid") ||
    /^(cpc|ppc|paid|display|paid_social|cpm)$/.test(medium ?? "")
  )
    return "ads";
  if (medium === "email") return "email";
  if (medium === "social") return "social";
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const site =
    query.get("utm_source")?.toLowerCase() || (referrer?.origin !== location.origin && referrer?.hostname);
  if (!site) return "direct";
  if (/(^|\.)google($|\.)/.test(site)) return "google";
  if (/(^|\.)naver($|\.)/.test(site)) return "naver";
  if (/(^|\.)(bing|daum|duckduckgo|yahoo|baidu|ecosia)($|\.)/.test(site) || medium === "organic")
    return "search";
  if (
    /(^|\.)(linkedin|lnkd\.in|facebook|fb|instagram|youtube|youtu\.be|twitter|x|t\.co|kakao|whatsapp|threads)($|\.)/.test(
      site,
    )
  )
    return "social";
  return "referral";
}

export function VisitTracker() {
  const counted = useRef(false);
  useEffect(() => {
    function count() {
      if (document.visibilityState !== "visible" || counted.current) return;
      counted.current = true;
      void fetch("/api/visits", {
        method: "POST",
        keepalive: true,
        referrerPolicy: "origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: entrySource() }),
      }).catch(() => {
        // A failed metrics request must not interrupt the page.
      });
    }
    count();
    document.addEventListener("visibilitychange", count);
    return () => document.removeEventListener("visibilitychange", count);
  }, []);
  return null;
}
