import type { MetadataRoute } from "next";
import {
  getAllBlogPosts,
  getAllProducts,
  getAllProjects,
  getAllServices,
  getCatalogUpdatedAtMap,
} from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { canonicalUrl } from "@/lib/seo";

export const revalidate = 3600;

const CATALOG_LAST_MODIFIED = new Date("2026-12-24T06:30:00.000Z");

function resolveLastMod(iso?: string): Date {
  if (!iso) return CATALOG_LAST_MODIFIED;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? CATALOG_LAST_MODIFIED : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensurePublicCmsHydrated();
  const staticPaths = [
    "/",
    "/about/",
    "/about/arjun-kahar/",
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
    "/trust-center/",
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

  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();
  const pushUnique = (entry: MetadataRoute.Sitemap[number]) => {
    if (seen.has(entry.url)) return;
    seen.add(entry.url);
    entries.push(entry);
  };

  for (const p of staticPaths) {
    pushUnique({
      url: canonicalUrl(p),
      lastModified: CATALOG_LAST_MODIFIED,
      changeFrequency: p === "/" ? "weekly" : "monthly",
      priority: p === "/" ? 1.0 : p.startsWith("/services") ? 0.9 : 0.7,
    });
  }

  const serviceUpdated = getCatalogUpdatedAtMap("services");
  for (const s of getAllServices()) {
    pushUnique({
      url: canonicalUrl(`/services/${s.slug}/`),
      lastModified: resolveLastMod(serviceUpdated.get(s.slug)),
      changeFrequency: "monthly",
      priority: 0.9,
    });
  }

  const productUpdated = getCatalogUpdatedAtMap("products");
  for (const prod of getAllProducts()) {
    pushUnique({
      url: canonicalUrl(`/products/${prod.slug}/`),
      lastModified: resolveLastMod(productUpdated.get(prod.slug)),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  const projectUpdated = getCatalogUpdatedAtMap("projects");
  for (const proj of getAllProjects()) {
    pushUnique({
      url: canonicalUrl(`/projects/${proj.slug}/`),
      lastModified: resolveLastMod(projectUpdated.get(proj.slug)),
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  const blogUpdated = getCatalogUpdatedAtMap("blog_posts");
  for (const post of getAllBlogPosts()) {
    pushUnique({
      url: canonicalUrl(`/blog/${post.slug}/`),
      lastModified: resolveLastMod(post.updatedAt || blogUpdated.get(post.slug) || post.publishedAt),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
