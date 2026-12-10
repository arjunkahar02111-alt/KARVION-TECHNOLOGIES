import type { Metadata } from "next";
import { FOUNDER_PROFILE } from "@/data/company";
import {
  getAllBlogPosts,
  getAllProducts,
  getAllProjects,
  getAllServices,
  getKeywords,
  getSiteConfig,
  saveAuditRun,
} from "@/lib/db";

export const SITE_URL = "https://www.karviontechnologies.in";

export function canonicalUrl(pathStr: string): string {
  const clean = pathStr.startsWith("/") ? pathStr : `/${pathStr}`;
  const withTrailing = clean === "/" ? "/" : clean.endsWith("/") ? clean : `${clean}/`;
  return `${SITE_URL}${withTrailing}`;
}

export function buildMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const canonical = canonicalUrl(opts.path);
  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical,
    },
    robots: opts.noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
        },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: canonical,
      siteName: "Karvion Technologies",
      type: "website",
      locale: "en_US",
      images: [
        {
          url: `${SITE_URL}/images/karvion-og.png`,
          width: 1200,
          height: 630,
          alt: "Karvion Technologies — Software, AI, APIs, Bots, VPS & Cybersecurity",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
      images: [`${SITE_URL}/images/karvion-og.png`],
    },
  };
}

export function organizationJsonLd() {
  const cfg = getSiteConfig();
  const sameAs = Object.values(cfg.socialLinks).filter((v) => v && v.startsWith("http"));
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: cfg.companyName,
    legalName: "Karvion Technologies Pvt Ltd",
    url: SITE_URL,
    logo: `${SITE_URL}/images/karvion-og.png`,
    email: cfg.officialEmail,
    description: cfg.tagline,
    areaServed: "Worldwide",
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
    knowsAbout: [
      "Custom Software Development",
      "Web Application Engineering",
      "REST API Development",
      "Telegram and Discord Bot Development",
      "Managed Linux VPS and Cloud Infrastructure",
      "Authorized Cybersecurity Auditing",
      "Artificial Intelligence and Machine Learning",
    ],
    founder: {
      "@type": "Person",
      name: FOUNDER_PROFILE.name,
      url: FOUNDER_PROFILE.website,
      jobTitle: FOUNDER_PROFILE.role,
      sameAs: [
        FOUNDER_PROFILE.socials.portfolio,
        FOUNDER_PROFILE.socials.github,
        FOUNDER_PROFILE.socials.x,
        FOUNDER_PROFILE.socials.instagram,
      ].filter((v) => v && v.startsWith("http")),
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: cfg.officialEmail,
      url: canonicalUrl("/contact/"),
      availableLanguage: ["English", "Hindi"],
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Karvion Technologies",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/faq/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function serviceJsonLd(opts: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: opts.name,
    provider: {
      "@type": "Organization",
      name: "Karvion Technologies",
      url: SITE_URL,
    },
    areaServed: ["India", "United States", "United Kingdom", "Canada", "Australia", "Worldwide"],
    description: opts.description,
    url: canonicalUrl(opts.path),
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: FOUNDER_PROFILE.name,
    url: FOUNDER_PROFILE.website,
    jobTitle: FOUNDER_PROFILE.role,
    worksFor: {
      "@type": "Organization",
      name: "Karvion Technologies",
      url: SITE_URL,
    },
    sameAs: [
      FOUNDER_PROFILE.socials.portfolio,
      FOUNDER_PROFILE.socials.github,
      FOUNDER_PROFILE.socials.x,
      FOUNDER_PROFILE.socials.instagram,
    ].filter((v) => v && v.startsWith("http")),
  };
}

export function techArticleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  imageUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: opts.title,
    description: opts.description,
    image: opts.imageUrl
      ? opts.imageUrl.startsWith("http")
        ? opts.imageUrl
        : `${SITE_URL}${opts.imageUrl.startsWith("/") ? "" : "/"}${opts.imageUrl}`
      : `${SITE_URL}/images/karvion-og.png`,
    author: {
      "@type": "Organization",
      name: "Karvion Technologies",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "Karvion Technologies",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/karvion-emblem.png`,
      },
    },
    mainEntityOfPage: canonicalUrl(opts.path),
  };
}

export function runAutomatedSeoAudit() {
  const services = getAllServices(true);
  const products = getAllProducts(true);
  const posts = getAllBlogPosts(true);
  const projects = getAllProjects(true);
  const keywords = getKeywords();
  const cfg = getSiteConfig();

  const issues: Array<{
    severity: "Critical" | "High" | "Medium" | "Low";
    affectedUrl: string;
    issueType: string;
    description: string;
    recommendation: string;
  }> = [];

  // 1. Duplicate SEO titles across services/products/blog
  const seenTitles = new Map<string, string>();
  const checkTitle = (url: string, title: string, desc: string) => {
    if (!title || title.trim().length < 15) {
      issues.push({
        severity: "High",
        affectedUrl: url,
        issueType: "Missing or Short SEO Title",
        description: `SEO title '${title}' is too short or missing.`,
        recommendation: "Write a descriptive 45-65 character unique title matching primary search intent.",
      });
    } else if (seenTitles.has(title.toLowerCase())) {
      issues.push({
        severity: "Critical",
        affectedUrl: url,
        issueType: "Duplicate SEO Title",
        description: `Title matches ${seenTitles.get(title.toLowerCase())}.`,
        recommendation: "Give each indexable page a distinct title targeting its own keyword cluster.",
      });
    } else {
      seenTitles.set(title.toLowerCase(), url);
    }
    if (!desc || desc.trim().length < 50) {
      issues.push({
        severity: "Medium",
        affectedUrl: url,
        issueType: "Short Meta Description",
        description: "Meta description is under 50 characters.",
        recommendation: "Expand meta description to 120-158 characters summarizing value and CTA.",
      });
    }
  };

  for (const s of services) {
    if (s.isPublished !== false) checkTitle(`/services/${s.slug}/`, s.seoTitle, s.seoDescription);
  }
  for (const p of products) {
    if (p.isPublished) checkTitle(`/products/${p.slug}/`, p.seoTitle, p.seoDescription);
  }
  for (const b of posts) {
    if (b.status === "Published") checkTitle(`/blog/${b.slug}/`, b.seoTitle, b.seoDescription);
  }
  for (const pr of projects) {
    if (pr.isPublished && !pr.imageUrl) {
      issues.push({
        severity: "Low",
        affectedUrl: `/projects/${pr.slug}/`,
        issueType: "Missing Project Visual",
        description: "Project entry does not define a preview diagram/screenshot.",
        recommendation: "Attach a verified diagram or screenshot with descriptive alt text.",
      });
    }
  }

  // 2. Keyword cannibalization check
  const kwTargets = new Map<string, string>();
  for (const k of keywords) {
    const norm = k.keyword.trim().toLowerCase();
    if (kwTargets.has(norm) && kwTargets.get(norm) !== k.targetUrl) {
      issues.push({
        severity: "High",
        affectedUrl: k.targetUrl,
        issueType: "Keyword Cannibalization",
        description: `Primary keyword '${k.keyword}' is also mapped to ${kwTargets.get(norm)}.`,
        recommendation: "Consolidate target URLs so each keyword cluster maps to one canonical destination.",
      });
    } else {
      kwTargets.set(norm, k.targetUrl);
    }
  }

  // 3. External Search Console / Bing readiness check
  if (!cfg.googleVerification) {
    issues.push({
      severity: "Medium",
      affectedUrl: "/",
      issueType: "Search Console Verification Pending",
      description: "Google Search Console verification token is not configured in Business Settings or environment.",
      recommendation: "Add your Google Search Console verification token in Vercel Environment Variables or Admin Config.",
    });
  }
  if (!cfg.bingVerification && !cfg.googleVerification) {
    issues.push({
      severity: "Low",
      affectedUrl: "/",
      issueType: "Bing Webmaster Verification Pending",
      description: "Neither Google Search Console nor Bing Webmaster verification token is configured yet.",
      recommendation: "Verify via Google Search Console import + sitemap.xml or add a Bing msvalidate.01 token.",
    });
  }
  if (!cfg.yandexVerification) {
    issues.push({
      severity: "Low",
      affectedUrl: "/",
      issueType: "Yandex Webmaster Verification Pending",
      description: "Yandex Webmaster verification token is not configured in Business Settings or environment.",
      recommendation: "Add your Yandex verification token in Admin Config or YANDEX_SITE_VERIFICATION env variable.",
    });
  }

  return saveAuditRun(issues);
}
