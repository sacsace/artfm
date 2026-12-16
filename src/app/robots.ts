import type { MetadataRoute } from "next";
import { indexable } from "@/lib/storage";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: indexable() ? ["/admin", "/api/"] : "/" } };
}
