import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/env";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteOrigin(), changeFrequency: "monthly", priority: 1 }];
}
