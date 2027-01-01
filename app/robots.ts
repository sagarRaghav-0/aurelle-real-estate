import type { MetadataRoute } from "next";
import { absolute, publicSite } from "@/config/seo";

export default function robots(): MetadataRoute.Robots {
  return publicSite
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: absolute("/sitemap.xml") }
    : { rules: { userAgent: "*", disallow: "/" } };
}
