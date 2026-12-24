import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const PRIVATE_DISALLOW = ["/admin/", "/portal/", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "Mediapartners-Google",
        allow: "/",
      },
      {
        userAgent: "Google-adstxt",
        allow: "/",
      },
      {
        userAgent: "Bingbot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "OAI-SearchBot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "ChatGPT-User",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "PerplexityBot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "ClaudeBot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "GPTBot",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
