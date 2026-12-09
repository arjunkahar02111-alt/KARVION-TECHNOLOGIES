import type { MetadataRoute } from "next";
import { getAllBlogPosts, getAllProducts, getAllProjects, getAllServices } from "@/lib/db";
import { canonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPaths = [
    "/",
    "/about/",
    "/company-profile/",
    "/mission-vision/",
    "/services/",
    "/solutions/",
    "/industries/",
    "/products/",
    "/projects/",
    "/case-studies/",
    "/technologies/",
    "/how-we-work/",
    "/why-choose-us/",
    "/pricing/",
    "/consultation/",
    "/blog/",
    "/insights/",
    "/guides/",
    "/knowledge-base/",
    "/docs/",
    "/faq/",
    "/contact/",
    "/support/",
    "/careers/",
    "/partnerships/",
    "/free-tools/",
    "/free-seo-tools/",
    "/resources/",
    "/security-center/",
    "/glossary/",
    "/project-planner/",
    "/project-estimator/",
    "/assistant/",
    "/vps-cloud/",
    "/privacy-policy/",
    "/terms/",
    "/cookie-policy/",
    "/refund-policy/",
    "/service-agreement/",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: canonicalUrl(p),
    lastModified: now,
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority: p === "/" ? 1.0 : p.startsWith("/services") ? 0.9 : 0.7,
  }));

  for (const s of getAllServices()) {
    entries.push({
      url: canonicalUrl(`/services/${s.slug}/`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    });
  }
  for (const prod of getAllProducts()) {
    entries.push({
      url: canonicalUrl(`/products/${prod.slug}/`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  for (const proj of getAllProjects()) {
    entries.push({
      url: canonicalUrl(`/projects/${proj.slug}/`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }
  for (const post of getAllBlogPosts()) {
    entries.push({
      url: canonicalUrl(`/blog/${post.slug}/`),
      lastModified: new Date(post.updatedAt || post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
