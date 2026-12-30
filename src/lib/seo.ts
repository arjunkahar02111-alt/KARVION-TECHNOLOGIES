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
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const FOUNDER_ID = `${SITE_URL}/about/arjun-kahar/#person`;

export function canonicalUrl(pathStr: string): string {
  const clean = pathStr.startsWith("/") ? pathStr : `/${pathStr}`;
  if (clean === "/") return `${SITE_URL}/`;
  if (/\.[a-z0-9]+$/i.test(clean)) return `${SITE_URL}${clean}`;
  const withTrailing = clean.endsWith("/") ? clean : `${clean}/`;
  return `${SITE_URL}${withTrailing}`;
}

export function buildMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  follow?: boolean;
  omitCanonical?: boolean;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  profile?: { firstName: string; lastName: string; username?: string };
  image?: string;
  imageAlt?: string;
}): Metadata {
  const canonical = canonicalUrl(opts.path);
  const ogImage = opts.image
    ? opts.image.startsWith("http")
      ? opts.image
      : `${SITE_URL}${opts.image.startsWith("/") ? "" : "/"}${opts.image}`
    : `${SITE_URL}/images/karvion-og.png`;
  const ogAlt = (opts.imageAlt || opts.title || "KARVION TECHNOLOGIES").trim();
  const ogType = opts.type || "website";
  const shouldFollow = opts.follow ?? !opts.noindex;
  const shouldOmitCanonical = opts.omitCanonical ?? Boolean(opts.noindex);

  return {
    title: opts.title,
    description: opts.description,
    ...(shouldOmitCanonical
      ? {}
      : {
          alternates: {
            canonical,
          },
        }),
    robots: opts.noindex
      ? {
          index: false,
          follow: shouldFollow,
          ...(shouldFollow ? {} : { nocache: true }),
          googleBot: {
            index: false,
            follow: shouldFollow,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
        },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: canonical,
      siteName: "KARVION TECHNOLOGIES",
      type: ogType,
      locale: "en_US",
      ...(ogType === "article"
        ? {
            ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
            ...(opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
            ...(opts.authors && opts.authors.length > 0 ? { authors: opts.authors } : {}),
          }
        : ogType === "profile" && opts.profile
          ? {
              firstName: opts.profile.firstName,
              lastName: opts.profile.lastName,
              ...(opts.profile.username ? { username: opts.profile.username } : {}),
            }
          : {}),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@ArjunKahar021",
      creator: "@ArjunKahar021",
      title: opts.title,
      description: opts.description,
      images: [{ url: ogImage, alt: ogAlt }],
    },
  };
}

export function founderPersonNode() {
  const founderLinkedIn = (
    FOUNDER_PROFILE.socials.linkedin ||
    process.env.NEXT_PUBLIC_LINKEDIN_FOUNDER_URL ||
    process.env.LINKEDIN_FOUNDER_URL ||
    ""
  ).trim();
  const sameAs = Array.from(
    new Set(
      [
        FOUNDER_PROFILE.socials.portfolio,
        founderLinkedIn,
        FOUNDER_PROFILE.socials.x,
        FOUNDER_PROFILE.socials.instagram,
      ].filter((v) => v && v.startsWith("http"))
    )
  );
  return {
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: FOUNDER_PROFILE.name,
    url: canonicalUrl("/about/arjun-kahar/"),
    mainEntityOfPage: canonicalUrl("/about/arjun-kahar/"),
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}${FOUNDER_PROFILE.photoUrl}`,
      width: 900,
      height: 900,
      caption: `${FOUNDER_PROFILE.name} — ${FOUNDER_PROFILE.role} of KARVION TECHNOLOGIES`,
    },
    jobTitle: FOUNDER_PROFILE.role,
    description: FOUNDER_PROFILE.bio,
    nationality: {
      "@type": "Country",
      name: "India",
    },
    homeLocation: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
    knowsLanguage: ["English", "Hindi"],
    worksFor: {
      "@id": ORGANIZATION_ID,
    },
    affiliation: {
      "@id": ORGANIZATION_ID,
    },
    knowsAbout: FOUNDER_PROFILE.specializations,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function organizationNode() {
  const cfg = getSiteConfig();
  const sameAs = Array.from(
    new Set(
      Object.entries(cfg.socialLinks)
        .filter(([k, v]) => k !== "github" && v && v.startsWith("http"))
        .map(([, v]) => v)
    )
  );
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "KARVION TECHNOLOGIES",
    alternateName: ["Karvion Technologies", "KARVION"],
    url: `${SITE_URL}/`,
    mainEntityOfPage: canonicalUrl("/company-profile/"),
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: `${SITE_URL}/images/karvion-emblem.png`,
      contentUrl: `${SITE_URL}/images/karvion-emblem.png`,
      width: 512,
      height: 512,
      caption: "KARVION TECHNOLOGIES official company logo",
    },
    image: `${SITE_URL}/images/karvion-emblem.png`,
    email: cfg.officialEmail,
    description: cfg.tagline,
    areaServed: [{ "@type": "Country", name: "India" }, "Worldwide"],
    foundingLocation: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
    knowsAbout: [
      "Artificial Intelligence Development",
      "Custom Software Development",
      "Web Application Engineering",
      "Mobile Application Development",
      "REST API Development",
      "Cybersecurity & Authorized Penetration Testing",
      "Game Development",
      "Authorized Reverse Engineering",
      "Managed Linux VPS and Cloud Infrastructure",
      "Digital Engineering Solutions",
    ],
    founder: {
      "@id": FOUNDER_ID,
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

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    ...organizationNode(),
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "KARVION TECHNOLOGIES",
    alternateName: "Karvion Technologies",
    url: `${SITE_URL}/`,
    publisher: { "@id": ORGANIZATION_ID },
    inLanguage: "en-US",
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    ...websiteNode(),
  };
}

export function webPageNode(opts: { name: string; description: string; path: string }) {
  const pageUrl = canonicalUrl(opts.path);
  return {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: opts.name,
    description: opts.description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/karvion-og.png`,
    },
    inLanguage: "en-US",
  };
}

export function breadcrumbNode(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    ...breadcrumbNode(items),
  };
}

export function pageGraphJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  breadcrumbs?: Array<{ name: string; path: string }>;
}) {
  const basePage = webPageNode({ name: opts.name, description: opts.description, path: opts.path });
  const pageNode =
    opts.path === "/about/arjun-kahar/"
      ? {
          ...basePage,
          about: { "@id": FOUNDER_ID },
          mainEntity: { "@id": FOUNDER_ID },
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: `${SITE_URL}${FOUNDER_PROFILE.photoUrl}`,
          },
        }
      : opts.path === "/company-profile/" || opts.path === "/"
        ? {
            ...basePage,
            about: { "@id": ORGANIZATION_ID },
            mainEntity: { "@id": ORGANIZATION_ID },
          }
        : basePage;
  const graph: Array<Record<string, unknown>> = [
    organizationNode(),
    founderPersonNode(),
    websiteNode(),
    pageNode,
  ];
  if (opts.breadcrumbs && opts.breadcrumbs.length > 0) {
    graph.push(breadcrumbNode(opts.breadcrumbs));
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function serviceJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  category?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    serviceType: opts.name,
    ...(opts.category ? { category: opts.category } : {}),
    provider: {
      "@id": ORGANIZATION_ID,
    },
    areaServed: ["India", "United States", "United Kingdom", "Canada", "Australia", "Worldwide"],
    description: opts.description,
    url: canonicalUrl(opts.path),
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    ...founderPersonNode(),
  };
}

export function techArticleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  imageUrl?: string;
  datePublished?: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: opts.title,
    description: opts.description,
    inLanguage: "en-US",
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    image: opts.imageUrl
      ? opts.imageUrl.startsWith("http")
        ? opts.imageUrl
        : `${SITE_URL}${opts.imageUrl.startsWith("/") ? "" : "/"}${opts.imageUrl}`
      : `${SITE_URL}/images/karvion-og.png`,
    author: {
      "@id": ORGANIZATION_ID,
    },
    publisher: {
      "@id": ORGANIZATION_ID,
    },
    isPartOf: {
      "@id": WEBSITE_ID,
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

  // 1. Duplicate SEO titles and descriptions across services/products/blog
  const seenTitles = new Map<string, string>();
  const seenDescriptions = new Map<string, string>();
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
    const cleanDesc = (desc || "").trim();
    if (!cleanDesc || cleanDesc.length < 50) {
      issues.push({
        severity: "Medium",
        affectedUrl: url,
        issueType: "Short Meta Description",
        description: "Meta description is under 50 characters.",
        recommendation: "Expand meta description to 120-158 characters summarizing value and CTA.",
      });
    } else if (seenDescriptions.has(cleanDesc.toLowerCase())) {
      issues.push({
        severity: "High",
        affectedUrl: url,
        issueType: "Duplicate Meta Description",
        description: `Description matches ${seenDescriptions.get(cleanDesc.toLowerCase())}.`,
        recommendation: "Write a unique 120-158 character summary tailored to this route.",
      });
    } else {
      seenDescriptions.set(cleanDesc.toLowerCase(), url);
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
